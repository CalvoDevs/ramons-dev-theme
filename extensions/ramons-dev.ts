import { randomUUID } from 'node:crypto';
import { readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getAgentDir, SettingsManager, type ExtensionAPI, type ExtensionContext } from '@earendil-works/pi-coding-agent';
import { Key, matchesKey, wrapTextWithAnsi } from '@earendil-works/pi-tui';
import { createBackground } from './background.ts';
import { framesActive, startFrames } from './message-frames/control.ts';

const command = 'ramons-dev';
const themeName = 'Ramons-Dev';
const framesCommand = 'message-frames';
const components = [
  { id: 'colors', label: 'Colores', description: 'Paleta de Ramons-Dev para Pi.' },
  { id: 'frames', label: 'Marcos', description: 'Bordes en mensajes y herramientas.' },
  { id: 'background', label: 'Fondo ciruela', description: '#1A1218 mientras Pi esté abierto.' },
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
      || new Set(value.selected).size !== value.selected.length
      || !value.selected.every((id: unknown) => components.some((component) => component.id === id))
      || (previous !== undefined && previous !== null && (typeof previous !== 'string' || previous.length > 500
        || /[\x00-\x1f\x7f]/.test(previous)))) return;
    return { version: 1, selected: value.selected, previousTheme: previous };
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

function checklist(ctx: ExtensionContext, initial: Component[]) {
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
          ['Tema completo', 'Marca o desmarca todos los componentes.', all ? 'x' : selected.size ? '-' : ' '],
          ...components.map(({ id, label, description }) => [label, description, selected.has(id) ? 'x' : ' ']),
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
  let frames: ReturnType<typeof startFrames> | undefined;
  let firstPrompt: ReturnType<typeof setImmediate> | undefined;
  let open = false;
  let stopped = false;
  let attempted = false;
  let registeredFramesCommand = false;
  let restoredSetting: string | undefined;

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
    if (registeredFramesCommand || pi.getCommands().some(({ name, source }) => source === 'extension'
      && (name === framesCommand || name.startsWith(`${framesCommand}:`)))) return;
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
    const path = join(getAgentDir(), 'ramons-dev-components.json');
    const previous = readSelection(path);
    open = true;
    try {
      const selected = await checklist(ctx, previous?.selected ?? []);
      if (stopped || (selected === undefined && previous)) return;
      const state: Selection = { version: 1, selected: selected ?? [], previousTheme: previous?.previousTheme };
      const withColors = selected?.includes('colors');
      const newColors = withColors && !previous?.selected.includes('colors');
      const currentTheme = pi.getSettings().theme;
      const settings = (newColors || state.previousTheme !== undefined)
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
          ctx.ui.notify('Colores no aplicados. Quita el tema del proyecto o inicia Pi sin --use-theme; después vuelve a marcar Colores en /ramons-dev.', 'warning');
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
            ctx.ui.notify(`No se pudo activar ${themeName}: ${result.error}. Ejecuta /reload y vuelve a marcar Colores.`, 'error');
            state.selected = state.selected.filter((id) => id !== 'colors');
            state.previousTheme = undefined;
            saveSelection(path, state);
          }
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
            ctx.ui.notify('Tema automático guardado. Sal con /quit y vuelve a abrir Pi para aplicarlo.', 'info');
          } else if (original !== themeName) {
            const result = ctx.ui.setTheme(original);
            if (!result.success) ctx.ui.notify(`No se pudo restaurar ${original}: ${result.error}. Elige un tema en /settings > Theme.`, 'warning');
          }
        }
        state.previousTheme = undefined;
        saveSelection(path, state);
      }
      setFrames(selected.includes('frames'), ctx);
      if (!selected.includes('frames') && framesActive()) {
        ctx.ui.notify('Marcos de Ramons-Dev desactivados. Otra copia sigue activa; usa /message-frames off para apagarla.', 'warning');
      }
      if (selected.includes('background')) void background.start(ctx);
      else background.stop();
    } catch (error) {
      ctx.ui.notify(`No se pudo guardar la selección de Ramons-Dev: ${String(error)}`, 'error');
    } finally {
      open = false;
    }
  }

  pi.registerCommand(command, { description: 'Elegir los componentes de Ramons-Dev', handler: (_args, ctx) => show(ctx) });
  pi.on('session_start', (event, ctx) => {
    if (ctx.mode !== 'tui') return;
    stopped = false;
    registerFramesCommand();
    const state = readSelection(join(getAgentDir(), 'ramons-dev-components.json'));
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
  pi.on('session_shutdown', () => {
    stopped = true;
    if (firstPrompt) clearImmediate(firstPrompt);
    firstPrompt = undefined;
    background.stop();
    frames?.restore();
    frames = undefined;
  });
}
