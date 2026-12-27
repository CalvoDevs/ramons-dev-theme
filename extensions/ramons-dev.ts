import { randomUUID } from 'node:crypto';
import { readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAgentDir, SettingsManager, type ExtensionAPI, type ExtensionContext } from '@earendil-works/pi-coding-agent';
import { Key, matchesKey, wrapTextWithAnsi } from '@earendil-works/pi-tui';
import { backgroundBlocked, createBackground } from './background.ts';
import { createCopyCommands } from './copy-commands/index.ts';
import { framesActive, startFrames } from './message-frames/control.ts';
import { createModelPicker } from './model-picker/index.ts';

const command = 'ramons-dev';
const themeName = 'Ramons-Dev';
const framesCommand = 'message-frames';
const skillPath = fileURLToPath(new URL('../skills/personalizar-ramons-dev/', import.meta.url));
const selectionPath = () => join(getAgentDir(), 'ramons-dev-components.json');
const components = [
  { id: 'colors', label: 'Colores', description: 'Paleta de Ramons-Dev para Pi.' },
  { id: 'frames', label: 'Marcos', description: 'Bordes en mensajes y herramientas.' },
  { id: 'background', label: 'Fondo ciruela', description: '#1A1218 mientras Pi esté abierto.' },
  { id: 'copy-commands', label: 'Copiar comandos', description: 'Copiá bloques sin ejecutarlos.' },
  { id: 'model-picker', label: 'Selector de modelos (F9)', description: 'Elegí modelo y esfuerzo.' },
  { id: 'customization-skill', label: 'Skill para personalizar el tema', description: 'Guía para editar tu fork.' },
] as const;
type Component = (typeof components)[number]['id'];
type Selection = { version: 1; selected: Component[]; previousTheme?: string | null };

function readSelection(path: string): Selection | undefined {
  try {
    const text = readFileSync(path, 'utf8');
    if (text.length > 4096) return;
    const value = JSON.parse(text);
    const previous = value?.previousTheme;
    if (value?.version !== 1 || !Array.isArray(value.selected)
      || !value.selected.every((id: unknown) => typeof id === 'string')
      || (previous !== undefined && previous !== null && (typeof previous !== 'string' || previous.length > 500
        || /[\x00-\x1f\x7f]/.test(previous)))) return;
    const known = value.selected.filter((id: unknown) => components.some((entry) => entry.id === id));
    if (new Set(known).size !== known.length) return;
    return { version: 1, selected: known, previousTheme: previous };
  } catch {
    // Missing/invalid state has the same safe behavior: change nothing before the menu.
  }
}

function saveSelection(path: string, state: Selection) {
  const temporary = `${path}.${randomUUID()}.tmp`;
  writeFileSync(temporary, JSON.stringify(state) + '\n', { flag: 'wx', mode: 0o600 });
  try {
    renameSync(temporary, path);
  } catch (error) {
    unlinkSync(temporary);
    throw error;
  }
}

function withoutRamons(setting: string | undefined) {
  const names = setting?.split('/').map((name) => name.trim());
  return names?.includes(themeName) ? names.find((name) => name && name !== themeName) ?? 'system' : undefined;
}

function checklist(ctx: ExtensionContext, initial: Component[], fallback: string | undefined, standaloneCopy: boolean, standalonePicker: boolean) {
  return ctx.ui.custom<Component[] | undefined>((tui, theme, keys, done) => {
    const selected = new Set(initial);
    let cursor = 0;
    let cache: { width: number; lines: string[] } | undefined;
    const invalidate = () => { cache = undefined; };
    return {
      capturesViewportInput: true,
      invalidate,
      render(width) {
        if (cache?.width === width) return cache.lines;
        if (width < 1) return [];
        const all = selected.size === components.length;
        const rows = [
          ['Tema completo', 'Marcá o desmarcá todo.', all ? 'x' : selected.size ? '-' : ' '],
          ...components.map(({ id, label, description }) => [label,
            id === 'colors' && fallback ? `Si desmarcás Colores, Pi usa ${fallback}.`
              : id === 'background' && backgroundBlocked() ? 'No se aplica en tmux, screen ni herdr.'
              : (id === 'copy-commands' && standaloneCopy) || (id === 'model-picker' && standalonePicker)
                ? 'La copia independiente ya está activa.' : description,
            selected.has(id) ? 'x' : ' ']),
        ];
        const lines: string[] = [];
        const add = (color: 'accent' | 'text' | 'muted', line: string) => {
          lines.push(...wrapTextWithAnsi(line, width).map((row) => theme.fg(color, row)));
        };
        add('accent', 'Ramons-Dev · Componentes');
        rows.forEach(([label, description, mark], index) => {
          add(index === cursor ? 'accent' : 'text', `${index === cursor ? '>' : ' '} [${mark}] ${label}`);
          add('muted', `    ${description}`);
        });
        add('muted', '↑/↓ mover · Espacio marcar');
        add('muted', 'Enter guardar · Esc cerrar');
        cache = { width, lines };
        return lines;
      },
      handleInput(data) {
        const size = components.length + 1;
        if (keys.matches(data, 'tui.select.up')) cursor = (cursor + size - 1) % size;
        else if (keys.matches(data, 'tui.select.down')) cursor = (cursor + 1) % size;
        else if (keys.matches(data, 'tui.select.confirm')) {
          done(components.map(({ id }) => id).filter((id) => selected.has(id)));
          return;
        } else if (keys.matches(data, 'tui.select.cancel') || matchesKey(data, Key.ctrl('c'))) {
          done(undefined);
          return;
        } else if (matchesKey(data, Key.space)) {
          if (cursor === 0) {
            if (selected.size === components.length) selected.clear();
            else for (const { id } of components) selected.add(id);
          } else {
            const { id } = components[cursor - 1];
            if (!selected.delete(id)) selected.add(id);
          }
        } else return;
        invalidate();
        tui.requestRender();
      },
    };
  }, { blocked: { kind: 'question', message: 'Componentes de Ramons-Dev' } });
}

export default function ramonsDev(pi: ExtensionAPI) {
  const background = createBackground();
  const copy = createCopyCommands(pi);
  const picker = createModelPicker(pi);
  let frames: ReturnType<typeof startFrames> | undefined;
  let firstPrompt: ReturnType<typeof setImmediate> | undefined;
  let open = false;
  let stopped = false;
  let attempted = false;
  let registeredFramesCommand = false;
  let restoredSetting: string | undefined;
  let standaloneCopy = false;
  let standalonePicker = false;
  let pickerRegistered = false;

  function hasCommand(name: string) {
    return pi.getCommands().some((command) => command.source === 'extension'
      && (command.name === name || command.name.startsWith(`${name}:`)));
  }

  function setFrames(enabled: boolean, ctx: ExtensionContext) {
    try {
      if (enabled) frames ??= startFrames(ctx);
      else {
        frames?.restore();
        frames = undefined;
      }
    } catch (error) {
      ctx.ui.notify(`Message frames disabled: ${String(error)}`, 'error');
    }
  }

  function registerFramesCommand() {
    if (registeredFramesCommand || hasCommand(framesCommand)) return;
    registeredFramesCommand = true;
    pi.registerCommand(framesCommand, {
      description: 'Message frames: on | off | status (presentation only; reload uses /ramons-dev selection)',
      handler: async (args, ctx) => {
        if (ctx.mode !== 'tui') return;
        const action = args.trim() || 'status';
        if (!['on', 'off', 'status'].includes(action)) {
          ctx.ui.notify('Usage: /message-frames on|off|status', 'error');
          return;
        }
        if (action !== 'status') setFrames(action === 'on', ctx);
        ctx.ui.notify(`Message frames: ${framesActive() ? 'on' : 'off'}`, 'info');
      },
    });
  }

  async function show(ctx: ExtensionContext) {
    if (ctx.mode !== 'tui' || open || stopped) return;
    const path = selectionPath();
    const previous = readSelection(path);
    const initialTheme = pi.getSettings().theme;
    const alreadyRamons = withoutRamons(initialTheme);
    const initial: Component[] = previous?.selected ?? (alreadyRamons ? ['colors'] : []);
    const fallback = previous?.previousTheme === undefined && initial.includes('colors') ? alreadyRamons : undefined;
    open = true;
    try {
      const selected = await checklist(ctx, initial, fallback, standaloneCopy, standalonePicker);
      if (stopped || (selected === undefined && previous)) return;
      const state: Selection = { version: 1, selected: selected ?? initial, previousTheme: previous?.previousTheme };
      const withColors = selected?.includes('colors');
      const currentTheme = pi.getSettings().theme;
      const newColors = withColors && !initial.includes('colors') && !withoutRamons(currentTheme);
      const removeExistingColors = selected !== undefined && !withColors && fallback !== undefined && currentTheme === initialTheme;
      const settings = (newColors || removeExistingColors || state.previousTheme !== undefined)
        ? SettingsManager.create(ctx.cwd, getAgentDir(), { projectTrusted: ctx.isProjectTrusted() })
        : undefined;
      const editableTheme = settings?.getProjectSettings().theme === undefined;
      // Pi can have a CLI/project override, or still hold the old name after a pair was saved to disk.
      const savedTheme = settings?.getGlobalSettings().theme;
      const canEdit = editableTheme && (savedTheme === currentTheme || (restoredSetting !== undefined && savedTheme === restoredSetting && currentTheme === themeName));
      if (newColors && canEdit) state.previousTheme = savedTheme ?? null;
      // Save the choice before side effects. If this fails, the user's setup stays as it was.
      saveSelection(path, state);
      if (selected === undefined) return;
      if (newColors) {
        if (!canEdit) {
          ctx.ui.notify('Colores no aplicados. Quitá el tema del proyecto o iniciá Pi sin --use-theme; después volvé a marcar Colores en /ramons-dev.', 'warning');
          state.selected = state.selected.filter((id) => id !== 'colors');
          saveSelection(path, state);
        } else {
          const liveSettingsStale = restoredSetting !== undefined && currentTheme === themeName;
          const result = ctx.ui.setTheme(themeName);
          if (result.success) {
            // Pi skips its settings write when its in-memory setting is already Ramons-Dev.
            if (liveSettingsStale) {
              settings!.setTheme(themeName);
              await settings!.flush();
              const error = settings!.drainErrors()[0];
              if (error) throw error.error;
            }
            restoredSetting = undefined;
          } else {
            ctx.ui.notify(`No se pudo activar ${themeName}: ${result.error}. Ejecutá /reload y volvé a marcar Colores.`, 'error');
            state.selected = state.selected.filter((id) => id !== 'colors');
            state.previousTheme = undefined;
            saveSelection(path, state);
          }
        }
      } else if (removeExistingColors) {
        if (!canEdit) {
          ctx.ui.notify('El tema del proyecto o --use-theme sigue activo. Quitá esa opción para cambiar Colores desde /ramons-dev.', 'warning');
          state.selected.unshift('colors');
          saveSelection(path, state);
        } else {
          const result = ctx.ui.setTheme(fallback);
          if (!result.success) ctx.ui.notify(`No se pudo activar ${fallback}: ${result.error}. Elegí un tema en /settings > Theme.`, 'warning');
        }
      } else if (!withColors && state.previousTheme !== undefined) {
        if (canEdit && savedTheme === themeName && currentTheme === themeName && ctx.ui.theme.name === themeName) {
          const original = state.previousTheme ?? 'system';
          if (original.includes('/')) {
            // The UI only accepts one theme name. The settings writer preserves the pair verbatim.
            settings!.setTheme(original);
            await settings!.flush();
            const error = settings!.drainErrors()[0];
            if (error) throw error.error;
            restoredSetting = original;
            ctx.ui.notify('Tema automático guardado. Salí con /quit y volvé a abrir Pi para aplicarlo.', 'info');
          } else if (original !== themeName) {
            const result = ctx.ui.setTheme(original);
            if (!result.success) ctx.ui.notify(`No se pudo restaurar ${original}: ${result.error}. Elegí un tema en /settings > Theme.`, 'warning');
          }
        }
        state.previousTheme = undefined;
        saveSelection(path, state);
      }
      setFrames(selected.includes('frames'), ctx);
      if (!selected.includes('frames') && framesActive()) {
        ctx.ui.notify('Marcos de Ramons-Dev desactivados. Otra copia sigue activa; usá /message-frames off para apagarla.', 'warning');
      }
      if (selected.includes('background')) {
        const justChosen = !initial.includes('background');
        if (justChosen && backgroundBlocked()) {
          ctx.ui.notify('Fondo ciruela guardado. Se aplica al abrir Pi fuera de tmux, screen y herdr.', 'info');
        } else {
          void background.start(ctx, justChosen);
        }
      } else background.stop();
      if (!standaloneCopy) copy.setEnabled(selected.includes('copy-commands'), ctx);
      if (pickerRegistered) picker.setEnabled(selected.includes('model-picker'), ctx);
      if (standaloneCopy && initial.includes('copy-commands') && !selected.includes('copy-commands')) {
        ctx.ui.notify('La copia independiente de Copiar comandos sigue activa. Desactivala en pi config si querés quitarla.', 'info');
      }
      if (standalonePicker && initial.includes('model-picker') && !selected.includes('model-picker')) {
        ctx.ui.notify('La copia independiente del selector de modelos sigue activa. Desactivala en pi config si querés quitarla.', 'info');
      }
      if ((!standalonePicker && selected.includes('model-picker') && !pickerRegistered)
        || selected.includes('customization-skill') !== Boolean(previous?.selected.includes('customization-skill'))) {
        if ('reload' in ctx && typeof ctx.reload === 'function' && ctx.isIdle()) return await ctx.reload();
        ctx.ui.notify('Selección guardada. Cuando Pi esté libre, ejecutá /reload para aplicar los cambios.', 'info');
      }
    } catch (error) {
      ctx.ui.notify(`No se pudo guardar la selección de Ramons-Dev: ${String(error)}`, 'error');
    } finally {
      open = false;
    }
  }

  pi.registerCommand(command, { description: 'Elegí los componentes de Ramons-Dev', handler: (_args, ctx) => show(ctx) });
  pi.on('resources_discover', () => readSelection(selectionPath())?.selected.includes('customization-skill')
    ? { skillPaths: [skillPath] } : undefined);
  pi.on('session_start', (event, ctx) => {
    if (ctx.mode !== 'tui') return;
    stopped = false;
    registerFramesCommand();
    const state = readSelection(selectionPath());
    // The standalone copies are already registered before this hook. Leave both their
    // widget key and F9 alone; Pi would otherwise show a shortcut conflict.
    standaloneCopy = hasCommand('copiar-comando');
    standalonePicker = hasCommand('model-picker');
    if (!standaloneCopy) copy.setEnabled(state?.selected.includes('copy-commands') ?? false, ctx);
    if (!standalonePicker && state?.selected.includes('model-picker')) {
      pickerRegistered = true;
      picker.setEnabled(true, ctx);
    }
    setFrames(state?.selected.includes('frames') ?? false, ctx);
    if (state?.selected.includes('background')) void background.start(ctx);
    if (event.reason === 'startup' && !state && !attempted) {
      attempted = true;
      // Pi awaits session_start. Defer the dialog until its startup hooks have returned.
      firstPrompt = setImmediate(() => {
        firstPrompt = undefined;
        void show(ctx);
      });
    }
  });
  pi.on('session_shutdown', (_event, ctx) => {
    stopped = true;
    if (ctx?.mode === 'tui') {
      copy.setEnabled(false, ctx);
      picker.setEnabled(false, ctx);
    }
    if (firstPrompt) clearImmediate(firstPrompt);
    firstPrompt = undefined;
    background.stop();
    frames?.restore();
    frames = undefined;
  });
}
