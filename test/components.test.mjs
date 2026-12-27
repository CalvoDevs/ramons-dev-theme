import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = process.env.PI_CODING_AGENT_PACKAGE_DIR;
const command = 'ramons-dev';
const stateFile = 'ramons-dev-components.json';
const entries = [
  '  [ ] Tema completo', '  [ ] Colores', '  [ ] Marcos', '  [ ] Fondo ciruela',
  '  [ ] Copiar comandos', '  [ ] Selector de modelos (F9)', '  [ ] Skill para personalizar el tema',
];
const down = '\x1b[B';
const up = '\x1b[A';
const enter = '\r';
const escape = '\x1b';
const plain = (s) => s.replace(/\x1b\[[0-9;:]*m/g, '').replace(/\x1b\][^\x07]*\x07/g, '');
const advance = () => new Promise((resolve) => setImmediate(resolve));
const entry = fileURLToPath(new URL('../extensions/ramons-dev.ts', import.meta.url));

function directTerminal(t) {
  const names = ['TERM', 'TMUX', 'HERDR_PANE_ID', 'HERDR_ENV', 'STY'];
  const original = names.map((name) => process.env[name]);
  for (const name of names) delete process.env[name];
  process.env.TERM = 'xterm-256color';
  t.after(() => names.forEach((name, i) => {
    if (original[i] === undefined) delete process.env[name];
    else process.env[name] = original[i];
  }));
}

async function withTty(enabled, action) {
  if (!enabled) return action();
  const streams = [process.stdin, process.stdout];
  const descriptors = streams.map((stream) => Object.getOwnPropertyDescriptor(stream, 'isTTY'));
  for (const stream of streams) Object.defineProperty(stream, 'isTTY', { value: true, configurable: true });
  try {
    return await action();
  } finally {
    streams.forEach((stream, i) => {
      if (descriptors[i]) Object.defineProperty(stream, 'isTTY', descriptors[i]);
      else delete stream.isTTY;
    });
  }
}

if (!root) {
  test('Ramons-Dev components', { skip: 'Set PI_CODING_AGENT_PACKAGE_DIR to the installed Pi npm package directory' }, () => {});
} else {
  const pi = await import(pathToFileURL(join(root, 'dist/index.js')));
  const { loadExtensions } = await import(pathToFileURL(join(root, 'dist/core/extensions/loader.js')));
  const { ExtensionRunner } = await import(pathToFileURL(join(root, 'dist/core/extensions/runner.js')));
  const { visibleWidth, matchesKey, Key } = await import(createRequire(join(root, 'package.json')).resolve('@earendil-works/pi-tui'));
  const theme = { fg: (color, s) => `\x1b[${{ text: 37, accent: 35, muted: 36 }[color] ?? 33}m${s}\x1b[0m` };

  function profile(t, initialTheme) {
    const dir = mkdtempSync(join(tmpdir(), 'ramons-dev-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const previous = process.env.PI_CODING_AGENT_DIR;
    process.env.PI_CODING_AGENT_DIR = dir;
    t.after(() => {
      if (previous === undefined) delete process.env.PI_CODING_AGENT_DIR;
      else process.env.PI_CODING_AGENT_DIR = previous;
    });
    writeFileSync(join(dir, 'settings.json'), JSON.stringify({ theme: initialTheme, quietStartup: true }));
    assert.equal(pi.getAgentDir(), dir);
    return dir;
  }

  async function runtime(dir, { mode = 'tui', initialTheme = 'dark', extra = [], colors = { background: { r: 32, g: 51, b: 101 } }, tty = false } = {}) {
    const loaded = await loadExtensions([entry, ...extra], dir);
    const extension = loaded.extensions.find((ext) => ext.path === entry);
    assert.ok(extension?.commands.has(command), 'Pi registers /ramons-dev');
    assert.deepEqual(loaded.errors, []);
    const commands = () => ExtensionRunner.prototype.resolveRegisteredCommands.call({ extensions: loaded.extensions });
    // Pi binds these callbacks before emitting session_start.
    loaded.runtime.getCommands = () => commands().map(({ invocationName }) => ({ name: invocationName, source: 'extension' }));
    loaded.runtime.getSettings = () => JSON.parse(readFileSync(join(dir, 'settings.json'), 'utf8'));
    pi.initTheme(initialTheme);
    let menu;
    const notices = [], writes = [], queries = [], widgets = new Map();
    let reloads = 0;
    const tui = {
      terminal: { write: (s) => writes.push(s) },
      requestRender() {},
      queryTerminalColors: async (opts) => {
        queries.push(opts);
        return typeof colors === 'function' ? colors(writes) : colors;
      },
    };
    const ctx = {
      cwd: dir, mode, hasUI: mode === 'tui' || mode === 'rpc', isIdle: () => true, isProjectTrusted: () => false,
      sessionManager: { getBranch: () => [] },
      modelRegistry: { getAvailable: () => [], find() {}, getError() {}, refresh: async () => ({ errors: new Map() }) },
      scopedModels: [],
      reload: async () => { reloads++; },
      ui: {
        notify: (...args) => notices.push(args),
        theme: { name: initialTheme },
        getTheme: (name) => ({ name }),
        setTheme(name) {
          ctx.ui.theme = { name };
          const settings = loaded.runtime.getSettings();
          writeFileSync(join(dir, 'settings.json'), JSON.stringify({ ...settings, theme: name }));
          return { success: true };
        },
        setWidget(key, factory) {
          if (factory) widgets.set(key, factory(tui, theme));
          else widgets.delete(key);
        },
        custom(factory) {
          assert.equal(menu, undefined, 'Only one menu is open');
          return new Promise((resolve) => {
            menu = factory(tui, theme, {
              matches: (input, action) => matchesKey(input, {
                'tui.select.up': Key.up, 'tui.select.down': Key.down,
                'tui.select.confirm': Key.enter, 'tui.select.cancel': Key.escape,
              }[action]),
            }, (result) => { menu = undefined; resolve(result); });
          });
        },
      },
    };
    loaded.runtime.getThinkingLevel = () => 'off';
    return {
      ctx, notices, writes, queries, commands, widgets,
      get reloads() { return reloads; },
      shortcuts: () => loaded.extensions.flatMap((ext) => [...ext.shortcuts.keys()]),
      async resources() {
        const results = await Promise.all((extension.handlers.get('resources_discover') ?? [])
          .map((handler) => handler({ reason: 'startup' }, ctx)));
        return results.flatMap((result) => result?.skillPaths ?? []);
      },
      emit(type, reason) {
        return withTty(tty, async () => {
          const event = typeof reason === 'object' ? { type, ...reason } : { type, reason };
          for (const ext of loaded.extensions) for (const handler of ext.handlers.get(type) ?? []) await handler(event, ctx);
          await advance();
        });
      },
      get menu() { return menu; },
      async open() {
        const done = extension.commands.get(command).handler('', ctx);
        await advance();
        assert.ok(menu);
        return { done };
      },
    };
  }

  const keys = (run, ...inputs) => inputs.forEach((key) => run.menu.handleInput(key));
  const lines = (run, width = 70) => run.menu.render(width).map(plain);
  const frameCount = () => new pi.UserMessageComponent('test').render(36).map(plain).filter((s) => s.startsWith('╭')).length;
  const show = async (run) => { await run.emit('session_start', 'startup'); assert.ok(run.menu); };
  const selectedLines = (run) => lines(run).filter((line) => /\[[ x-]\]/.test(line));
  const slots = (run) => selectedLines(run).map((line) => line.replace(/^> /, '  '));

  test('startup returns before the menu is answered; checklist toggles all and items at narrow widths', async (t) => {
    const dir = profile(t, 'dark');
    const run = await runtime(dir);
    t.after(() => run.emit('session_shutdown', 'quit'));
    await show(run);
    assert.equal(frameCount(), 0);
    assert.equal(run.ctx.ui.theme.name, 'dark');
    assert.deepEqual(slots(run), entries);
    assert.match(lines(run).join('\n'), /↑\/↓ Movete.*Espacio Marcá/s);
    assert.match(lines(run).join('\n'), /Enter Guardá.*Esc Cerrá/s);
    assert.ok(run.menu.render(22).every((row) => visibleWidth(row) <= 22));
    assert.ok(run.menu.render(22).some((row) => row !== plain(row)));
    keys(run, ' ');
    assert.deepEqual(slots(run), entries.map((line) => line.replace('[ ]', '[x]')));
    keys(run, ' ');
    assert.deepEqual(slots(run), entries);
    keys(run, up, ' ');
    assert.match(selectedLines(run)[0], /\[-\]/);
    assert.match(selectedLines(run)[6], /\[x\] Skill para personalizar el tema/);
    keys(run, escape);
    await advance();
    assert.equal(frameCount(), 0);
    assert.deepEqual(run.writes, []);
    assert.deepEqual(run.notices, []);
  });

  test('answer persists per profile, survives reload and restart, and Escape on reopen discards edits', async (t) => {
    const dir = profile(t, 'dark');
    const first = await runtime(dir);
    t.after(() => first.emit('session_shutdown', 'quit'));
    await show(first);
    keys(first, down, down, ' ', enter);
    await advance();
    assert.equal(frameCount(), 1, JSON.stringify(first.notices));
    await first.emit('session_shutdown', 'reload');
    assert.equal(frameCount(), 0);
    const second = await runtime(dir);
    t.after(() => second.emit('session_shutdown', 'quit'));
    await second.emit('session_start', 'reload');
    assert.equal(second.menu, undefined);
    assert.equal(frameCount(), 1);
    const { done } = await second.open();
    assert.match(selectedLines(second)[2], /\[x\] Marcos/);
    keys(second, down, down, ' ', escape);
    await done;
    assert.equal(frameCount(), 1);
    await second.emit('session_shutdown', 'quit');
    const third = await runtime(dir);
    t.after(() => third.emit('session_shutdown', 'quit'));
    await third.emit('session_start', 'startup');
    assert.equal(third.menu, undefined);
    assert.equal(frameCount(), 1);
    const reopened = await third.open();
    keys(third, down, down, ' ', enter);
    await reopened.done;
    assert.equal(frameCount(), 0);
    assert.deepEqual(third.notices, []);
    const other = profile(t, 'light');
    const fourth = await runtime(other);
    await show(fourth);
    assert.deepEqual(slots(fourth), entries);
    keys(fourth, escape);
    await advance();
  });

  test('missing or corrupt state leaves a 1.1.0 theme untouched; dismissal is remembered', async (t) => {
    const dir = profile(t, 'Ramons-Dev');
    const state = join(dir, stateFile);
    for (const malformed of ['{', '{"version":1,"selected":[12]}', '{"version":1,"selected":["frames","frames"]}']) {
      writeFileSync(state, malformed);
      const run = await runtime(dir, { initialTheme: 'Ramons-Dev' });
      await show(run);
      assert.equal(run.ctx.ui.theme.name, 'Ramons-Dev');
      assert.equal(frameCount(), 0);
      assert.deepEqual(slots(run), entries.map((line, index) => line.replace('[ ]', index === 0 ? '[-]' : index === 1 ? '[x]' : '[ ]')));
      keys(run, escape);
      await advance();
      assert.deepEqual(run.notices, []);
      await run.emit('session_shutdown', 'quit');
    }
    const restart = await runtime(dir, { initialTheme: 'Ramons-Dev' });
    await restart.emit('session_start', 'startup');
    assert.equal(restart.menu, undefined);
    assert.equal(restart.ctx.ui.theme.name, 'Ramons-Dev');
    assert.equal(frameCount(), 0);
    assert.deepEqual(restart.writes, []);
  });

  test('no UI or component effects in print, JSON or RPC, or when starting a replacement', async (t) => {
    const dir = profile(t, 'light');
    for (const mode of ['print', 'json', 'rpc']) {
      const run = await runtime(dir, { mode, tty: true });
      await run.emit('session_start', 'startup');
      assert.equal(run.menu, undefined, mode);
      assert.equal(frameCount(), 0, mode);
      assert.deepEqual(run.writes, [], mode);
      assert.deepEqual(run.notices, [], mode);
    }
    for (const reason of ['reload', 'new', 'resume', 'fork']) {
      const run = await runtime(dir);
      await run.emit('session_start', reason);
      assert.equal(run.menu, undefined, reason);
    }
    const first = await runtime(dir);
    await show(first);
    keys(first, escape);
    await advance();
  });

  test('colors apply immediately and restore the prior theme; a later manual choice wins', async (t) => {
    const dir = profile(t, 'light');
    const run = await runtime(dir, { initialTheme: 'light' });
    await show(run);
    keys(run, down, ' ', enter);
    await advance();
    assert.equal(run.ctx.ui.theme.name, 'Ramons-Dev');
    let reopened = await run.open();
    keys(run, down, ' ', enter);
    await reopened.done;
    assert.equal(run.ctx.ui.theme.name, 'light');
    reopened = await run.open();
    keys(run, down, ' ', enter);
    await reopened.done;
    run.ctx.ui.setTheme('dark');
    reopened = await run.open();
    keys(run, down, ' ', enter);
    await reopened.done;
    assert.equal(run.ctx.ui.theme.name, 'dark');
    assert.deepEqual(run.notices, []);
  });

  test('an automatic theme pair is restored without flattening it to the active theme', async (t) => {
    const dir = profile(t, 'light/dark');
    const run = await runtime(dir);
    await show(run);
    keys(run, down, ' ', enter);
    await advance();
    assert.equal(run.ctx.ui.theme.name, 'Ramons-Dev');
    const reopened = await run.open();
    keys(run, down, ' ', enter);
    await reopened.done;
    assert.deepEqual(JSON.parse(readFileSync(join(dir, 'settings.json'), 'utf8')), { theme: 'light/dark', quietStartup: true });
    assert.deepEqual(run.notices, [['Tema automático guardado. Salí con /quit y volvé a abrir Pi para aplicarlo.', 'info']]);
  });

  test('plum uses the reported background for undo and cleans up on unselect, reload and exit', async (t) => {
    const dir = profile(t, 'dark');
    const colors = (writes) => ({ background: writes.at(-1) === '\x1b]11;#1A1218\x07' ? { r: 26, g: 18, b: 24 } : { r: 32, g: 51, b: 101 } });
    directTerminal(t);
    const run = await runtime(dir, { tty: true, colors });
    const set = '\x1b]11;#1A1218\x07';
    const original = '\x1b]11;#203365\x07';
    await run.emit('session_start', 'startup');
    await withTty(true, async () => {
      keys(run, down, down, down, ' ', enter);
      await advance();
      assert.deepEqual(run.writes, [set], JSON.stringify(run.notices));
      assert.equal(run.queries.length, 2, 'sample the prior color and verify the write');
      const reopened = await run.open();
      keys(run, down, down, down, ' ', enter);
      await reopened.done;
      assert.deepEqual(run.writes, [set, original]);
      const again = await run.open();
      keys(run, down, down, down, ' ', enter);
      await again.done;
    });
    await run.emit('session_shutdown', 'reload');
    assert.deepEqual(run.writes, [set, original, set, original]);
    const next = await runtime(dir, { tty: true, colors });
    await next.emit('session_start', 'reload');
    await next.emit('session_shutdown', 'quit');
    assert.deepEqual(next.writes, [set, original]);
    assert.deepEqual(next.notices, []);
  });

  test('plum does not write without a terminal or in an unverified multiplexer', async (t) => {
    const dir = profile(t, 'dark');
    const unavailable = 'Para usar Fondo ciruela, abrí Pi directamente en una terminal compatible, sin tmux, screen ni herdr.';
    directTerminal(t);
    const run = await runtime(dir);
    await show(run);
    keys(run, down, down, down, ' ', enter);
    await advance();
    assert.deepEqual(run.writes, []);
    assert.deepEqual(run.queries, []);
    assert.deepEqual(run.notices, [[unavailable, 'warning']]);
    for (const name of ['TMUX', 'HERDR_PANE_ID', 'STY']) {
      const before = process.env[name];
      process.env[name] = 'isolated-test';
      try {
        const next = await runtime(dir, { tty: true });
        await next.emit('session_start', 'startup');
        assert.deepEqual(next.writes, [], name);
        assert.deepEqual(next.queries, [], name);
        assert.deepEqual(next.notices, [], name);
        await next.emit('session_start', 'reload');
        assert.deepEqual(next.notices, [], name);
        const reopened = await next.open();
        assert.match(lines(next).join('\n'), /No se aplica en tmux, screen ni herdr\./);
        keys(next, enter);
        await reopened.done;
        assert.deepEqual(next.notices, [], name);
      } finally {
        if (before === undefined) delete process.env[name];
        else process.env[name] = before;
      }
    }
    const noReply = await runtime(dir, { tty: true, colors: {} });
    await noReply.emit('session_start', 'startup');
    assert.deepEqual(noReply.writes, []);
    assert.equal(noReply.queries.length, 1);
    assert.deepEqual(noReply.notices, []);
    const unchanged = await runtime(dir, { tty: true });
    await unchanged.emit('session_start', 'startup');
    assert.deepEqual(unchanged.writes, ['\x1b]11;#1A1218\x07','\x1b]11;#203365\x07']);
    assert.equal(unchanged.queries.length, 2);
    assert.deepEqual(unchanged.notices, []);
  });

  test('an existing Ramons-Dev setting or pair starts checked; unchecking uses the stated fallback', async (t) => {
    const dir = profile(t, 'Ramons-Dev');
    const config = join(dir, 'settings.json');
    const state = join(dir, stateFile);
    for (const [setting, fallback, active] of [['Ramons-Dev', 'system', 'Ramons-Dev'], ['light/Ramons-Dev', 'light', 'light'], ['Ramons-Dev/dark', 'dark', 'dark']]) {
      writeFileSync(config, JSON.stringify({ theme: setting }));
      writeFileSync(state, '{');
      const run = await runtime(dir, { initialTheme: active });
      await show(run);
      assert.match(selectedLines(run)[1], /\[x\] Colores/);
      assert.match(lines(run).join('\n'), new RegExp(`Si desmarcás Colores, Pi usa ${fallback}\\.`));
      keys(run, down, ' ', enter);
      await advance();
      assert.equal(run.ctx.ui.theme.name, fallback);
      assert.deepEqual(run.notices, []);
      assert.equal(JSON.parse(readFileSync(config, 'utf8')).theme, fallback);
    }
  });

  test('known components survive unknown saved ids; skill appears only when selected and requests reload', async (t) => {
    const dir = profile(t, 'dark');
    writeFileSync(join(dir, stateFile), JSON.stringify({ version: 1, selected: ['from-the-future', 'frames', 'from-the-future'] }));
    const run = await runtime(dir);
    t.after(() => run.emit('session_shutdown', 'quit'));
    await run.emit('session_start', 'startup');
    assert.equal(run.menu, undefined);
    assert.equal(frameCount(), 1);
    assert.deepEqual(await run.resources(), []);
    const opened = await run.open();
    keys(run, up, ' ', enter);
    await opened.done;
    assert.equal(run.reloads, 1);
    const discovered = await run.resources();
    assert.equal(discovered.length, 1);
    const { skills, diagnostics } = pi.loadSkillsFromDir({ dir: discovered[0], source: 'test' });
    assert.deepEqual(diagnostics, []);
    assert.deepEqual(skills.map(({ name }) => name), ['personalizar-ramons-dev']);
    const again = await run.open();
    keys(run, up, ' ', enter);
    await again.done;
    assert.equal(run.reloads, 2);
    assert.deepEqual(await run.resources(), []);
  });

  test('copy and model picker are available only after selection and become inert when unchecked', async (t) => {
    const dir = profile(t, 'dark');
    const run = await runtime(dir);
    await show(run);
    const names = () => run.commands().map(({ name }) => name);
    const message = { role: 'assistant', content: [{ type: 'text', text: '```sh\necho hola\n```' }] };
    assert.ok(!names().includes('copiar-comando') && !names().includes('model-picker'));
    assert.deepEqual(run.shortcuts(), []);
    await run.emit('message_end', { message });
    assert.equal(run.widgets.size, 0);
    keys(run, down, down, down, down, ' ', down, ' ', enter);
    await advance();
    assert.ok(names().includes('copiar-comando'));
    assert.ok(!names().includes('model-picker'));
    assert.equal(run.reloads, 1, 'Pi binds new registered shortcuts on reload');
    await run.emit('session_shutdown', 'reload');
    assert.equal(run.widgets.size, 0);
    const resumed = await runtime(dir);
    await resumed.emit('session_start', 'reload');
    assert.ok(resumed.commands().some(({ name }) => name === 'model-picker'));
    await resumed.emit('message_end', { message });
    assert.deepEqual([...resumed.widgets.keys()], ['copy-commands']);
    assert.match(plain(resumed.widgets.get('copy-commands').render(70)[0]), /⧉ echo hola/);
    assert.deepEqual(resumed.shortcuts(), ['f9']);
    const opened = await resumed.open();
    keys(resumed, down, down, down, down, ' ', down, ' ', enter);
    await opened.done;
    await resumed.emit('message_end', { message });
    assert.equal(resumed.widgets.size, 0);
    for (const name of ['copiar-comando', 'model-picker']) await resumed.commands().find((c) => c.name === name).handler('', resumed.ctx);
    assert.equal(resumed.menu, undefined);
    assert.deepEqual(resumed.notices, [
      ['Copiar comandos está desactivado. Marcá la opción en /ramons-dev.', 'info'],
      ['El selector de modelos está desactivado. Marcá la opción en /ramons-dev.', 'info'],
    ]);
  });

  test('with the independent copy, one /message-frames remains and unselect reports the outstanding lease', async (t) => {
    const dir = profile(t, 'dark');
    const fixture = fileURLToPath(new URL('./fixtures/local-message-frames.ts', import.meta.url));
    const run = await runtime(dir, { extra: [fixture] });
    t.after(() => run.emit('session_shutdown', 'quit'));
    await show(run);
    assert.equal(frameCount(), 1, JSON.stringify(run.notices));
    assert.deepEqual(run.commands().filter((c) => c.name === 'message-frames').map((c) => c.invocationName), ['message-frames']);
    keys(run, down, down, ' ', enter);
    await advance();
    assert.equal(frameCount(), 1);
    const reopened = await run.open();
    keys(run, down, down, ' ', enter);
    await reopened.done;
    assert.equal(frameCount(), 1);
    assert.deepEqual(run.notices, [['Marcos de Ramons-Dev desactivados. Otra copia sigue activa; usá /message-frames off para apagarla.', 'warning']]);
    await run.commands().find((c) => c.name === 'message-frames').handler('off', run.ctx);
    assert.equal(frameCount(), 0);
    assert.deepEqual(run.notices.at(-1), ['Message frames: off', 'info']);
  });
}
