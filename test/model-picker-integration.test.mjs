import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createPicker, install } from '../extensions/model-picker/core.mjs';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = process.env.PI_CODING_AGENT_PACKAGE_DIR;
if (!root) {
  test('Model picker integration', { skip: 'Set PI_CODING_AGENT_PACKAGE_DIR to the installed Pi npm package directory' }, () => {});
} else {
const require = createRequire(root + '/package.json');
const pi = await import(root + '/dist/index.js');
// pi-ai exposes import-only package conditions and is a dependency of this Pi package.
const ai = await import(root + '/node_modules/@earendil-works/pi-ai/dist/index.js');
const tui = await import(require.resolve('@earendil-works/pi-tui'));
const deps = { ...pi, ...ai, truncateToWidth: tui.truncateToWidth, visibleWidth: tui.visibleWidth };
const models = [
  { id: 'reasoner', name: 'Reasoner', provider: 'fixture', reasoning: true },
  { id: 'plain', name: 'Plain', provider: 'fixture', reasoning: false },
];

const colors = new Set();
function fixture(done, overrides = {}) {
  let refreshSignal;
  const runtime = {
    getAvailableSnapshot: () => models,
    getModel: (provider, id) => models.find(m => m.provider === provider && m.id === id),
    getError: () => undefined,
    refresh: async ({ signal }) => { refreshSignal = signal; return { errors: new Map(), aborted: false }; },
  };
  const picker = createPicker({ tui: { requestRender() {} }, theme: { fg: (color, text) => { colors.add(color); return text; } },
    model: models[0], runtime, scopedModels: [], currentLevel: 'medium',
    defaultRef: { provider: 'fixture', id: 'reasoner' }, done, ...overrides }, deps);
  return { picker, signal: () => refreshSignal };
}
const rendered = picker => picker.render(60).join('\n');

test('installed Pi wrapper: list, effort, back, final result, disposal and focus', async () => {
  pi.initTheme('dark');
  const results = [];
  const { picker, signal } = fixture(value => results.push(value));
  picker.focused = true;
  assert.equal(picker.focused, true);
  assert.equal(picker.capturesViewportInput, true);
  assert.match(rendered(picker), /reasoner/);
  assert.match(rendered(picker), /plain/);
  assert.match(rendered(picker), /default/);
  assert.ok(picker.render(44).every(line => tui.visibleWidth(line) <= 44));
  picker.handleInput('\r');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(signal().aborted, true, 'leaving model selector releases its asynchronous refresh waiter');
  assert.match(rendered(picker), /Thinking Level/);
  assert.match(rendered(picker), /Esfuerzo · reasoner/);
  assert.deepEqual(results, []);
  picker.invalidate();
  picker.handleInput('\r');
  assert.deepEqual(results, [{ model: models[0], level: 'medium' }]);
  picker.dispose();
  await Promise.resolve();
});

test('installed Pi wrapper: model Escape cancels; non-reasoning clamps to off', async () => {
  pi.initTheme('dark');
  const cancelled = [];
  const first = fixture(value => cancelled.push(value));
  first.picker.handleInput('\x1b');
  assert.deepEqual(cancelled, [undefined]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(first.signal().aborted, true);
  first.picker.dispose();
  const selected = [];
  const second = fixture(value => selected.push(value), { model: models[1], currentLevel: 'high' });
  second.picker.handleInput('\r');
  assert.match(rendered(second.picker), /Thinking Level/);
  second.picker.handleInput('\r');
  assert.deepEqual(selected, [{ model: models[1], level: 'off' }]);
  second.picker.dispose();
});

test('host helper capabilities include mapped xhigh/max, omit null and clamp upward then downward', () => {
  assert.deepEqual(ai.getSupportedThinkingLevels(models[1]), ['off']);
  assert.deepEqual(ai.getSupportedThinkingLevels(models[0]), ['off', 'minimal', 'low', 'medium', 'high']);
  const model = { ...models[0], thinkingLevelMap: { medium: null, xhigh: 'xhigh', max: 'max' } };
  assert.deepEqual(ai.getSupportedThinkingLevels(model), ['off', 'minimal', 'low', 'high', 'xhigh', 'max']);
  assert.equal(ai.clampThinkingLevel(model, 'medium'), 'high');
  assert.equal(ai.clampThinkingLevel(models[0], 'max'), 'high');
});

test('installed Pi loader registers F9 and /model-picker for a saved selection', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'ramons-picker-'));
  const original = process.env.PI_CODING_AGENT_DIR;
  process.env.PI_CODING_AGENT_DIR = dir;
  t.after(() => {
    if (original === undefined) delete process.env.PI_CODING_AGENT_DIR;
    else process.env.PI_CODING_AGENT_DIR = original;
    rmSync(dir, { recursive: true, force: true });
  });
  writeFileSync(join(dir, 'ramons-dev-components.json'), '{"version":1,"selected":["model-picker"]}');
  const { loadExtensions } = await import(root + '/dist/core/extensions/loader.js');
  const loaded = await loadExtensions([fileURLToPath(new URL('../extensions/ramons-dev.ts', import.meta.url))], dir);
  assert.deepEqual(loaded.errors, []);
  loaded.runtime.getCommands = () => [];
  await loaded.extensions[0].handlers.get('session_start')[0]({reason:'startup'}, {mode:'tui'});
  assert.ok(loaded.extensions[0].commands.has('model-picker'));
  assert.ok(loaded.extensions[0].shortcuts.has('f9'));
});

test('real selectors use only public model registry methods when opened with F9', async () => {
  pi.initTheme('dark');
  let f9, picker;
  const selected = [];
  const host = {
    registerCommand() {}, registerShortcut: (_name, options) => { f9 = options.handler; },
    getSettings: () => ({}), getThinkingLevel: () => 'medium',
    setModel: async (model) => { selected.push(model.id); return true; },
    setThinkingLevel: (level) => selected.push(level),
  };
  const ctx = { mode: 'tui', hasUI: true, model: models[0], scopedModels: [],
    modelRegistry: { getAvailable: () => models, find: () => undefined, getError: () => undefined,
      refresh: async () => ({ errors: new Map(), aborted: false }) },
    ui: { notify() {}, custom: (factory) => new Promise((done) => {
      picker = factory({ requestRender() {} }, { fg: (_role, text) => text }, {}, done);
    }) },
  };
  install(host, deps).setEnabled(true, ctx);
  const pending = f9(ctx);
  assert.match(rendered(picker), /reasoner/);
  picker.handleInput('\r');
  picker.handleInput('\r');
  await pending;
  assert.deepEqual(selected, ['reasoner', 'medium']);
});

test('frame: rounded theme border on all sides, title, close button, exact width', () => {
  pi.initTheme('dark');
  colors.clear();
  const { picker } = fixture(() => {});
  for (const width of [44, 60]) {
    const lines = picker.render(width).map(line => line.replace(/\x1b\[[0-9;:]*m/g, ''));
    assert.ok(lines.every(line => tui.visibleWidth(line) === width), `width ${width}`);
    assert.match(lines[0], /^╭─ .*Modelo.* ✕ ─╮$/);
    assert.match(lines.at(-1), /^╰─ Esc cerrar ─+╯$/);
    assert.ok(lines.slice(1, -1).every(line => line.startsWith('│ ') && line.endsWith(' │')));
  }
  assert.ok(colors.has('borderAccent'));
  picker.dispose();
});

test('close: clicking ✕ or Escape on the effort step closes without a result', async () => {
  pi.initTheme('dark');
  const closed = [];
  const { picker } = fixture(value => closed.push(value));
  const width = 60; const height = picker.render(width).length;
  const x = picker.render(width)[0].replace(/\x1b\[[0-9;:]*m/g, '').indexOf('✕');
  const event = type => ({ type, button: 'left', x, y: 0, screenX: x, screenY: 0, width, height, shift: false, alt: false, ctrl: false });
  assert.ok(picker.handleMouse(event('press'))?.handled);
  assert.deepEqual(closed, []);
  assert.ok(picker.handleMouse(event('click'))?.handled);
  assert.deepEqual(closed, [undefined]);
  picker.dispose();
  const second = fixture(value => closed.push(value));
  second.picker.handleInput('\r');
  assert.match(rendered(second.picker), /Thinking Level/);
  second.picker.handleInput('\x1b');
  assert.deepEqual(closed, [undefined, undefined]);
  second.picker.dispose();
  await new Promise(resolve => setImmediate(resolve));
});
}
