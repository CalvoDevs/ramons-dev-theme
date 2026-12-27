import { after, test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { installFrames } from '../extensions/message-frames/frame.mjs';
const root = process.env.PI_CODING_AGENT_PACKAGE_DIR;
if (!root) {
 test('Message frames', { skip: 'Set PI_CODING_AGENT_PACKAGE_DIR to the installed Pi npm package directory' }, () => {});
} else {
const require = createRequire(root+'/package.json');
const pi = await import(root+'/dist/index.js');
const tui = await import(require.resolve('@earendil-works/pi-tui'));
const { loadExtensions } = await import(root+'/dist/core/extensions/loader.js');

const profile = mkdtempSync(join(tmpdir(), 'ramons-dev-frames-'));
process.env.PI_CODING_AGENT_DIR = profile;
after(() => rmSync(profile, { recursive: true, force: true }));

// Use the package's legacy frame command without reading the real Pi profile.
async function loadPackagedFrames() {
 const loaded = await loadExtensions([new URL('../extensions/ramons-dev.ts',import.meta.url).pathname], process.cwd());
 loaded.runtime.getCommands = () => [];
 return loaded;
}
const enableFrames = async (ext, ctx) => ext.commands.get('message-frames').handler('on',ctx);
const plain = s => s.replace(/\x1b\[[0-9;:]*m/g,'').replace(/\x1b\][^\x07]*\x07/g,'');

test('installed Pi classes: isolated public render, streaming, restore, shared prototypes', async () => {
 // initTheme reads bundled theme assets only; no settings, sessions or providers.
 pi.initTheme('dark');
 const assistant = new pi.AssistantMessageComponent({role:'assistant',content:[{type:'thinking',thinking:'consider 界'},{type:'text',text:'answer é'}],stopReason:'stop'});
 const tool = new pi.ToolExecutionComponent('read','isolated',{path:'fixture'}, {showImages:false},undefined,{requestRender(){}},'/tmp');
 tool.updateResult({content:[{type:'text',text:'line one\n\nline two'}],details:{},isError:false});
 const bash = new pi.BashExecutionComponent('isolated display only',{requestRender(){}});
 bash.appendOutput('hello\nworld'); bash.setComplete(0,false);
 const cases = [[new pi.UserMessageComponent('hello 界\n\nworld'),'User'],[assistant,'Assistant'],[tool,'Tool: read'],[bash,'Bash'],[new pi.CustomMessageComponent({customType:'subagent-result',content:'done',display:true}),'Subagent']];
 for (const [component,title] of cases) {
  const Class = component.constructor;
  const original = Class.prototype.render;
  const originalUpdate = Class.prototype.invalidate;
  const native = component.render(38);
  assert.strictEqual(component.render(38),native,`${title}: unchanged native array`);
  const baseline = native.map(plain);
  const control = installFrames([[Class,()=>title,[100,180,220]]],tui);
  for (const width of [4,20,40,80]) {
   const rows = component.render(width);
   assert.ok(rows.every(s=>tui.visibleWidth(s)===width));
   assert.equal(rows.filter(s=>plain(s).startsWith('╭')).length,1);
   assert.ok(plain(rows.at(-1)).endsWith('╯'));
  }
  if (title !== 'Bash') assert.deepEqual(component.render(40).slice(1,-1).map(s=>plain(s).slice(1,-1)),baseline.map(s=>s+' '.repeat(Math.max(0,38-tui.visibleWidth(s)))));
  assert.equal(Class.prototype.invalidate,originalUpdate);
  control.restore(); assert.equal(Class.prototype.render,original);
  assert.deepEqual(component.render(38).map(plain),baseline);
 }
 assistant.updateContent({role:'assistant',content:[{type:'text',text:'streaming now'}]},true);
 const c = installFrames([[pi.AssistantMessageComponent,()=> 'Assistant',[100,180,220]]],tui);
 assert.match(assistant.render(40).map(plain).join(''),/streaming now/); c.restore();
 const hidden = new pi.AssistantMessageComponent({content:[{type:'toolCall',id:'x',name:'read',arguments:{}}]});
 assert.deepEqual(hidden.render(40),[]);
});

test('all installed summary, skill and custom-entry chat routes are framed and restored', async () => {
 pi.initTheme('dark');
 const components = [new pi.CompactionSummaryMessageComponent({summary:'compact body',tokensBefore:123}),new pi.BranchSummaryMessageComponent({summary:'branch body'}),new pi.SkillInvocationMessageComponent({name:'fixture',content:'skill body'})];
 const makeEntry = renderer => {
  let component;
  pi.InteractiveMode.prototype.addCustomEntryToChat.call({session:{extensionRunner:{getEntryRenderer:()=>renderer}},outputPad:1,toolOutputExpanded:false,chatContainer:{addChild:c=>{component=c;}}},{customType:'fixture',data:{}});
  return component;
 };
 components.push(makeEntry(()=>new tui.Text('entry body',0,0)));
 const hidden = new components[3].constructor({customType:'hidden'},()=>undefined);
 const originals=components.map(c=>c.render);
 for (const c of components) assert.strictEqual(c.render(38),c.render(38),`${c.constructor.name}: unchanged native array`);
 const loaded=await loadPackagedFrames();
 assert.deepEqual(loaded.errors,[]);
 const ext=loaded.extensions[0], ctx={mode:'tui',ui:{notify(){}}};
 await ext.handlers.get('session_start')[0]({reason:'reload'},ctx); await enableFrames(ext,ctx);
 try {
  for (const [i,c] of components.entries()) {
   const rows=c.render(40).map(plain);
   assert.ok(rows[0].startsWith('╭'),`route ${i} must be framed`);
   assert.ok(rows[0].includes(['Compaction','Branch','Skill','Custom entry'][i]));
   assert.ok(rows.at(-1).endsWith('╯')); assert.ok(rows.every(s=>tui.visibleWidth(s)===40));
   c.setExpanded(true); assert.ok(c.render(40).map(plain).join('').includes(['compact body','branch body','skill body','entry body'][i]));
  }
  assert.deepEqual(hidden.render(40),[]); assert.equal(hidden.hasContent(),false);
 } finally { await ext.handlers.get('session_shutdown')[0]({},ctx); }
 components.forEach((c,i)=>assert.equal(c.render,originals[i]));
});

test('native self-render tool mouse maps plain, outline and float rows and restores ownership', () => {
 pi.initTheme('dark');
 const proto=pi.ToolExecutionComponent.prototype, original=proto.handleMouse;
 const hue=[100,180,220];
 for (const style of ['plain','outline','float']) {
  const text=style==='plain'?'one\ntwo\nthree':style==='outline'?'╭─ old ─╮\n│ one   │\n│ two   │\n│ three │\n╰───────╯':'▎ old\n▎ one\n▎ two\n▎ three\n▎';
  let received;
  const call=new tui.Text(text,0,0); call.handleMouse=event=>{received=event;};
  const tool=new pi.ToolExecutionComponent('agent','isolated',{}, {showImages:false},{renderShell:'self',renderCall:()=>call,renderResult:()=>new tui.Text('',0,0)},{requestRender(){}},'/tmp');
  tool.updateResult({content:[{type:'text',text:'ok'}],details:{}});
  const native = tool.render(40);
  const repeated = tool.render(40);
  assert.notStrictEqual(repeated,native,'self-rendered tools return fresh arrays');
  assert.deepEqual(repeated,native);
  tool.handleMouse({type:'click',button:'left',x:3,y:3,width:40,height:repeated.length});
  assert.equal(tool.expanded,true); tool.setExpanded(false);
  const a=installFrames([[pi.ToolExecutionComponent,()=> 'Tool: agent',hue]],tui);
  const b=installFrames([[pi.ToolExecutionComponent,()=> 'Tool: agent',hue]],tui);
  try {
   const framed=tool.render(40);
   assert.strictEqual(tool.render(40),framed);
   const rows=framed.map(plain);
   const y=style==='plain'?4:rows.findIndex(s=>s.includes('three'));
   tool.handleMouse({type:'click',button:'left',x:3,y,width:40,height:rows.length});
   assert.equal(tool.expanded,true,style);
   assert.equal(received.width,38); assert.equal(received.x,style==='plain'?2:3);
   assert.equal(received.y,style==='plain'?2:3);
   assert.equal(received.height,text.split('\n').length);
   tool.setExpanded(false); tool.render(40);
   tool.handleMouse({type:'click',button:'left',x:0,y,width:40,height:rows.length}); assert.equal(tool.expanded,false,'frame rail must not click content');
   a.restore(); assert.notEqual(proto.handleMouse,original);
  } finally {a.restore(); b.restore();}
  assert.equal(proto.handleMouse,original);
 }
});

test('actual Pi loader, lifecycle, command help and reload identity', async () => {
 const loaded = await loadPackagedFrames();
 assert.deepEqual(loaded.errors,[]);
 const ext = loaded.extensions[0];
 assert.equal(ext.tools.size,0); assert.equal(ext.messageRenderers.size,0);
 const notices=[]; const ctx={mode:'tui',ui:{notify:(...v)=>notices.push(v)}};
 const original = pi.UserMessageComponent.prototype.render;
 for (let i=0;i<2;i++) {
  await ext.handlers.get('session_start')[0]({reason:'reload'},ctx); await enableFrames(ext,ctx);
  assert.notEqual(pi.UserMessageComponent.prototype.render,original);
  await ext.handlers.get('session_shutdown')[0]({},ctx);
  assert.equal(pi.UserMessageComponent.prototype.render,original);
 }
 assert.match(ext.commands.get('message-frames').description,/on \| off \| status/);
 const command=ext.commands.get('message-frames').handler;
 await command('off',ctx); await command('on',ctx); assert.notEqual(pi.UserMessageComponent.prototype.render,original);
 await command('off',ctx); assert.equal(pi.UserMessageComponent.prototype.render,original);
 await command('invalid',ctx); assert.deepEqual(notices.at(-1),['Usage: /message-frames on|off|status','error']);
 await command('status',ctx); assert.deepEqual(notices.at(-1),['Message frames: off','info']);
});

test('OSC 133 prompt zones stay at line start where the host filters them', () => {
 pi.initTheme('dark');
 const prefix = /^(?:\x1b\]133;[ABC](?:\x07|\x1b\\))+/;
 const cases = [[pi.UserMessageComponent,new pi.UserMessageComponent('hello'),'User'],[pi.AssistantMessageComponent,new pi.AssistantMessageComponent({role:'assistant',content:[{type:'text',text:'answer'}],stopReason:'stop'}),'Assistant']];
 for (const [Class,component,title] of cases) {
  const zones = s => s.match(/\x1b\]133;[ABC]\x07/g) ?? [];
  const baseline = component.render(38);
  const control = installFrames([[Class,()=>title,[100,180,220]]],tui);
  try {
   const first = component.render(40);
   const rows = component.render(40);
   assert.strictEqual(rows,first);
   assert.deepEqual(zones(rows.join('')),zones(baseline.join('')),'markers preserved in order');
   assert.match(rows[0],/^\x1b\]133;A\x07/,'prompt start marks the frame top');
   for (const line of rows) assert.doesNotMatch(line.replace(prefix,''),/\x1b\]133;/,'no marker leaks past host filter');
  } finally { control.restore(); }
 }
});

test('OSC 133 final zones follow surviving native rows after unframing', () => {
 pi.initTheme('dark');
 const component = new pi.UserMessageComponent('╭─ old ─╮  \n│ body  │  \n╰───────╯');
 const native = component.render(38);
 assert.equal(native.length, 5);
 const control = installFrames([[pi.UserMessageComponent, () => 'User', [100,180,220]]], tui);
 try {
  const rows = component.render(40);
  assert.equal(rows.length, 6);
  assert.match(rows[0], /^\x1b\]133;A\x07/);
  assert.match(rows.at(-2), /^\x1b\]133;B\x07\x1b\]133;C\x07/);
  assert.doesNotMatch(rows.at(-1), /\x1b\]133;/);
  const prefix = /^(?:\x1b\]133;[ABC](?:\x07|\x1b\\))+/;
  for (const row of rows) assert.doesNotMatch(row.replace(prefix, ''), /\x1b\]133;/);
 } finally { control.restore(); }
});


test('Assistant copy button keeps frame style and copies only current raw text', async () => {
 pi.initTheme('dark');
 const assistant = new pi.AssistantMessageComponent({role:'assistant',content:[{type:'thinking',thinking:'private'},{type:'text',text:'  **answer** 界\n'},{type:'text',text:'tail  '}],stopReason:'stop'});
 const proto=pi.AssistantMessageComponent.prototype;
 const descriptor=Object.getOwnPropertyDescriptor(proto,'handleMouse');
 const copies=[];
 const control=installFrames([[pi.AssistantMessageComponent,()=> 'Assistant',[156,136,224]]],tui, text=>copies.push(text));
 try {
  const rows=assistant.render(40);
  assert.strictEqual(assistant.render(40),rows);
  assert.match(plain(rows[0]), /^╭ Assistant ─+\[Copy\]╮$/);
  assert.ok(rows.every(s=>tui.visibleWidth(s)===40));
  const event={button:'left',x:34,y:0,width:40,height:rows.length};
  for (const type of ['press','release','click']) assert.deepEqual(assistant.handleMouse({...event,type}),{handled:true});
  assert.deepEqual(copies,['  **answer** 界\n\ntail  ']);
  assistant.handleMouse({...event,type:'click',button:'right'});
  assistant.handleMouse({...event,type:'click',x:39});
  assert.equal(copies.length,1);
  assistant.updateContent({role:'assistant',content:[{type:'text',text:'streamed'}]},true);
  const streamed = assistant.render(40);
  assert.notStrictEqual(streamed,rows);
  assert.match(plain(streamed.join('')),/streamed/);
  assistant.handleMouse({...event,type:'click'});
  assert.equal(copies.at(-1),'streamed');
  assistant.updateContent({role:'assistant',content:[{type:'toolCall',id:'x',name:'read',arguments:{}}]});
  assert.deepEqual(assistant.render(40),[]);
  assert.equal(assistant.handleMouse({...event,type:'click'}),undefined);
  assistant.updateContent({role:'assistant',content:[{type:'text',text:'visible again'}]});
  const visible = assistant.render(52);
  assert.strictEqual(assistant.render(52),visible);
  assert.equal(assistant.handleMouse({...event,type:'click',width:52}),undefined);
  assert.deepEqual(assistant.handleMouse({...event,type:'click',x:46,width:52}),{handled:true});
  assert.equal(copies.at(-1),'visible again');
  for (const width of [0,1,2,4,18]) {
   assert.ok(assistant.render(width).every(s=>tui.visibleWidth(s)===width));
   assert.ok(!assistant.render(width).some(s=>plain(s).includes('[Copy]')));
   assistant.handleMouse({...event,type:'click',x:Math.max(0,width-3),width});
  }
  assert.equal(copies.length,3,'hidden buttons have no active region');
 } finally {control.restore();}
 assert.deepEqual(Object.getOwnPropertyDescriptor(proto,'handleMouse'),descriptor);
});

test('the cached frame follows Pi theme invalidation without changing its border', () => {
 pi.initTheme('dark');
 const user = new pi.UserMessageComponent('# Heading');
 const control = installFrames([[pi.UserMessageComponent,()=> 'User',[91,174,230]]],tui);
 try {
  const dark = user.render(40);
  assert.strictEqual(user.render(40),dark);
  pi.initTheme('light');
  user.invalidate(); // Mirrors interactive mode after the active theme changes.
  const light = user.render(40);
  assert.equal(light[0],dark[0]);
  assert.notEqual(light.find(s=>s.includes('Heading')),dark.find(s=>s.includes('Heading')));
  assert.deepEqual(light.map(plain),dark.map(plain));
  assert.strictEqual(user.render(40),light);
 } finally { control.restore(); pi.initTheme('dark'); }
});

test('Pi writes Kitty and iTerm2 image blocks intact; fullscreen crops Kitty through the frame', () => {
 pi.initTheme('dark');
 const caps = tui.getCapabilities();
 const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jD1sAAAAASUVORK5CYII=';
 const Class = pi.ToolExecutionComponent, nativeRender = Class.prototype.render;
 const control = installFrames([[Class,()=> 'Tool: image',[215,170,91]]],tui);
 try {
  for (const protocol of ['kitty','iterm2']) {
   tui.setCapabilities({...caps,images:protocol});
   const tool = new Class('image','isolated',{}, {imageWidthCells:6},undefined,{requestRender(){}},'/tmp');
   tool.updateResult({content:[{type:'image',mimeType:'image/png',data:png}]});
   const native = nativeRender.call(tool,38);
   const imageAt = native.findIndex(s=>s.includes(protocol === 'kitty' ? '\x1b_G' : '\x1b]1337;File='));
   assert.ok(imageAt >= 0,protocol);
   const image = native[imageAt], anchor = imageAt + 1;
   const rows = tool.render(40);
   assert.equal(rows.length,native.length + 2,protocol);
   assert.equal(rows[anchor],' ' + image,protocol);
   for (const offset of (protocol === 'kitty' ? [1,2] : [-2,-1])) assert.equal(rows[anchor + offset],'',protocol);
   assert.equal(plain(rows.at(-1)),'╰' + '─'.repeat(38) + '╯');
   const writes = [];
   const terminal = {columns:40,rows:16,write:s=>writes.push(s),start(){},stop(){},hideCursor(){},showCursor(){}};
   const regular = new tui.TuiMainScreen(terminal);
   regular.addChild(tool);
   regular.renderNow();
   // Regular mode emits a segment reset even on an empty text row.
   const textReset = '\x1b[0m\x1b]8;;\x07';
   const nativeBlock = protocol === 'kitty' ? `\r\n\r\n\x1b[2A ${image}\x1b[2B` : `\r\n${textReset}\r\n${textReset}\r\n ${image}\r\n`;
   assert.ok(writes.join('').includes(nativeBlock),`${protocol}: Pi reserves then emits the whole image`);
   if (protocol === 'kitty') {
    const fullscreen = new tui.TuiAltScreen({...terminal,rows:3},false,undefined,{mouse:false});
    const scroll = new tui.ScrollView(tool,{primary:true});
    fullscreen.setLayoutRoot(scroll);
    fullscreen.start();
    try {
     fullscreen.renderNow();
     scroll.scrollTo(anchor + 1);
     fullscreen.renderNow();
     const screen = fullscreen.getScreenLines();
     assert.match(screen[0],/^ \x1b_G[^;]*,y=\d+,h=\d+,r=2;/);
     assert.ok(screen[0].endsWith(image.slice(image.indexOf(';'))),'cropping retains the Kitty payload');
     assert.equal(plain(screen[2]),'╰' + '─'.repeat(38) + '╯');
    } finally { fullscreen.stop({preserveScreen:true}); }
   }
  }
 } finally { control.restore(); tui.setCapabilities(caps); }
});
}
