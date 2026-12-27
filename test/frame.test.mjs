import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const root = process.env.PI_CODING_AGENT_PACKAGE_DIR;
if (!root) {
 test('Message frames', { skip: 'Set PI_CODING_AGENT_PACKAGE_DIR to the installed Pi npm package directory' }, () => {});
} else {
const require = createRequire(root + '/package.json');
const tui = await import(require.resolve('@earendil-works/pi-tui'));
const { frameLines, installFrames } = await import('../extensions/message-frames/frame.mjs');
const plain = s => s.replace(/\x1b\[[0-9;:]*m/g, '').replace(/\x1b\][^\x07]*\x07/g, '');

test('rounded role frames: full geometry, ANSI, Unicode, empty and narrow rows', () => {
 for (const width of [0, 1, 2, 3, 4, 12, 60]) {
  for (const body of [[], [''], ['\x1b[31m界 é 👩‍💻\x1b[0m', '', 'tail'], ['a\nb']]) {
   const lines = frameLines(body, width, 'User', [90,170,230], tui);
   if (!width) { assert.deepEqual(lines, []); continue; }
   for (const line of lines) { assert.equal(tui.visibleWidth(line), width); assert.ok(line.endsWith('\x1b[0m')); assert.match(line, /\x1b\[48;2;/); }
   if (width >= 2) { assert.ok(plain(lines[0]).startsWith('╭')); assert.ok(plain(lines[0]).endsWith('╮')); assert.ok(plain(lines.at(-1)).startsWith('╰')); assert.ok(plain(lines.at(-1)).endsWith('╯')); }
   assert.deepEqual(lines, frameLines(body, width, 'User', [90,170,230], tui));
  }
 }
 const colored = frameLines(['\x1b[38;2;40;49;100mRGB\x1b[0m'],30,'User',[90,170,230],tui);
 assert.match(colored[1], /\x1b\[38;2;40;49;100mRGB/);
 const rows = frameLines(['\x1b[31mred\x1b[0m tail', ''], 30, 'Assistant', [90,170,230], tui);
 assert.match(rows[0], /Assistant/); assert.match(rows[1], /\x1b\[31mred/);
 assert.match(rows[1], /\x1b\[0m\x1b\[48;2;/);
 assert.match(rows[2], /\x1b\[48;2;/); assert.equal(plain(rows[2]), '│' + ' '.repeat(28) + '│');
 assert.notEqual(rows[1].match(/48;2;[^m]+/)[0], rows[2].match(/48;2;[^m]+/)[0]);
});

test('wrapper delegates, restores, handles reload and removes existing chrome only', () => {
 class Message { render(w) { return ['\x1b[32mhello\x1b[0m', '', 'x'.repeat(w)]; } update() { return 42; } }
 const original = Message.prototype.render, update = Message.prototype.update;
 const instance = new Message();
 const targets = [[Message, () => 'Tool: read', [90,170,230]]];
 const a = installFrames(targets, tui); const b = installFrames(targets, tui);
 assert.equal(Message.prototype.update, update); assert.equal(instance.update(), 42);
 const rows = instance.render(30); assert.equal(rows.length, 5); assert.match(plain(rows[0]), /Tool: read/);
 assert.deepEqual(rows.slice(1,-1).map(s => plain(s).slice(1,-1).trimEnd()), original.call(instance,28).map(s => plain(s).trimEnd()));
 a.restore(); assert.notEqual(Message.prototype.render, original);
 b.restore(); assert.equal(Message.prototype.render, original);
 const c = installFrames(targets,tui); c.restore(); c.restore(); assert.equal(Message.prototype.render,original);
 const chrome = frameLines(['╭─ old ──╮','│ body   │','╰────────╯'], 16, 'Subagent', [90,170,230], tui);
 assert.equal(chrome.map(plain).join('').split('╭').length - 1,1);
 assert.match(chrome.map(plain).join(''), /old/); assert.match(chrome.map(plain).join(''), /body/);
 assert.throws(() => installFrames([[class {}, ()=>'Bad', []]], tui), /Unsupported/);
});

test('unchanged native rows reuse only the latest frame of each component', () => {
 class Message {
  rows = ['hello', 'world'];
  title = 'User';
  fresh = false;
  render() { return this.fresh ? this.rows.slice() : this.rows; }
 }
 let truncations = 0;
 const measured = {...tui, truncateToWidth(...args) { truncations++; return tui.truncateToWidth(...args); }};
 const control = installFrames([[Message, m => m.title, [90,170,230]]], measured);
 try {
  const a = new Message(), b = new Message();
  const first = a.render(30), other = b.render(30), composed = truncations;
  assert.ok(composed > 0);
  assert.notStrictEqual(first, other);
  assert.strictEqual(a.render(30), first);
  a.fresh = true;
  assert.strictEqual(a.render(30), first, 'fresh but equal native array');
  assert.strictEqual(b.render(30), other);
  assert.equal(truncations, composed, 'no frame composition on a hit');
 } finally { control.restore(); }
});

test('body, width, title and in-place edits each replace the previous frame', () => {
 class Message {
  rows = ['initial'];
  title = 'User';
  render() { return this.rows; }
 }
 const control = installFrames([[Message, m => m.title, [90,170,230]]], tui);
 try {
  const m = new Message();
  const first = m.render(30);
  m.rows = ['another'];
  const changed = m.render(30);
  assert.notStrictEqual(changed, first);
  assert.match(plain(changed[1]), /another/);
  m.rows[0] = 'mutated';
  const mutated = m.render(30);
  assert.notStrictEqual(mutated, changed);
  assert.match(plain(mutated[1]), /mutated/);
  m.title = 'Custom';
  const retitled = m.render(30);
  assert.notStrictEqual(retitled, mutated);
  assert.match(plain(retitled[0]), /Custom/);
  const resized = m.render(25);
  assert.notStrictEqual(resized, retitled);
  assert.ok(resized.every(line => tui.visibleWidth(line) === 25));
  const returned = m.render(30);
  assert.notStrictEqual(returned, retitled, 'only the latest width is kept');
  assert.deepEqual(returned, retitled);
 } finally { control.restore(); }
});

test('terminal image payloads skip text processing and keep their native rows and zones', () => {
 const payload = 'A'.repeat(16_384);
 const kitty = tui.encodeKitty(payload, { columns: 6, rows: 3, moveCursor: false });
 const iterm2 = '\x1b[2A' + tui.encodeITerm2(payload, { width: 6 });
 const zone = '\x1b]133;A\x07';
 const guarded = {...tui};
 for (const method of ['visibleWidth','truncateToWidth','sliceByColumn']) {
  guarded[method] = (s, ...args) => {
   assert.ok(!s.includes(payload.slice(0, 4096)), `${method} must not inspect an image payload`);
   return tui[method](s, ...args);
  };
 }
 for (const [native, anchor] of [[[zone + kitty, '', ''],1], [['', '', iterm2],3]]) {
  const lines = frameLines([...native, 'after', ''], 22, 'Image', [90,170,230], guarded);
  assert.equal(lines.length, 7);
  assert.match(plain(lines[0]), /^╭ Image /);
  assert.equal(lines[0].startsWith(zone), anchor === 1);
  for (const y of [1,2,3]) assert.equal(lines[y], y === anchor ? ' ' + (anchor === 1 ? kitty : iterm2) : '');
  assert.match(plain(lines[4]), /^│after +│$/);
  assert.match(plain(lines[5]), /^│ +│$/, 'an unrelated blank row still gets its rails');
  assert.equal(plain(lines[6]), '╰' + '─'.repeat(20) + '╯');
 }
});

test('outline slicing removes both original rails, including indented Unicode rows', () => {
 const rows=frameLines(['  ╭─ old ─╮','  │ 界 é  │','  ╰───────╯'],20,'Custom',[90,170,230],tui).map(plain);
 assert.equal(rows[2].split('│').length-1,2);
 assert.equal(rows[2].slice(1,-1).trim(),'界 é');
});
}
