const RESET = '\x1b[0m';
const SLOT = Symbol.for('local.message-frames.render.v1');
const sgr = /\x1b\[([0-9;:]*)m/g;
const plain = s => s.replace(sgr, '').replace(/\x1b\][^\x07]*\x07/g, '');
// Pi filters OSC 133 prompt zones only at line start; keep them there after framing.
const ZONE = /^(?:\x1b\]133;[ABC](?:\x07|\x1b\\))+/;
const KITTY = '\x1b_G';
const ITERM2 = '\x1b]1337;File=';

// pi-tui's isImageLine is private. Match the same prefixes anywhere on the row,
// stopping at the first match so a cursor/SGR prefix doesn't trigger a payload scan.
function imageStart(text) {
 for (let at = text.indexOf('\x1b'); at >= 0; at = text.indexOf('\x1b',at+1)) {
  if (text.startsWith(KITTY,at) || text.startsWith(ITERM2,at)) return at;
 }
 return -1;
}

function sourceRows(input) {
 return input.flatMap((text,y) => {
  const imageAt = imageStart(text);
  if (imageAt >= 0) return [{text,y,x:0,imageAt}];
  return text.split('\n').map(line => ({text:line,y,x:0,imageAt:-1}));
 });
}

function imageBlockRows(rows) {
 const opaque = new Set();
 for (const [i,{text,imageAt}] of rows.entries()) {
  if (imageAt < 0) continue;
  opaque.add(i);
  const kitty = text.startsWith(KITTY,imageAt);
  let blankRows;
  if (kitty) {
   const start = imageAt + KITTY.length;
   const end = text.indexOf(';',start);
   const count = end < 0 ? undefined : text.slice(start,end).split(',').find(s => s.startsWith('r='));
   blankRows = Number(count?.slice(2)) - 1;
  } else {
   // iTerm2's native anchor is the last row; only inspect its cursor-up prefix.
   blankRows = Number(/\x1b\[(\d+)A$/.exec(text.slice(0,imageAt))?.[1]);
  }
  for (let offset = 1; offset <= blankRows; offset++) {
   const next = i + (kitty ? offset : -offset);
   if (rows[next]?.text !== '') break;
   opaque.add(next);
  }
 }
 return opaque;
}

// Replace only background SGR parameters; foreground, attributes and OSC survive.
function background(text, bg) {
 return text.replace(sgr, (seq, params) => {
  const parts = params.split(';');
  const kept = [];
  let rearm = false;
  for (let i = 0; i < parts.length; i++) {
   const n = Number(parts[i].split(':')[0]);
   if (n === 38 || n === 58) {
    const count = parts[i].includes(':') ? 0 : parts[i+1] === '2' ? 4 : parts[i+1] === '5' ? 2 : 0;
    kept.push(...parts.slice(i,i+count+1)); i += count;
   } else if (n === 48) {
    rearm = true;
    if (!parts[i].includes(':')) i += parts[i+1] === '2' ? 4 : parts[i+1] === '5' ? 2 : 0;
   } else if (n === 49 || n >= 40 && n <= 47 || n >= 100 && n <= 107) rearm = true;
   else { kept.push(parts[i]); if (n === 0) rearm = true; }
  }
  return (kept.length ? `\x1b[${kept.join(';')}m` : '') + (rearm ? bg : '');
 });
}

function unframe(rows, tui) {
 const lines = rows.map(row => row.text);
 // Recognize a complete outer card, not arbitrary box characters in prose.
 const first = lines.findIndex(s => plain(s).trim().length);
 let last = lines.length - 1;
 while (last >= 0 && !plain(lines[last]).trim()) last--;
 const head = plain(lines[first] ?? '').trim();
 const tail = plain(lines[last] ?? '').trim();
 if (/^╭.*╮$/.test(head) && /^╰─*╯$/.test(tail) &&
     lines.slice(first+1,last).every(s => /^│.*│$/.test(plain(s).trim()))) {
  return rows.flatMap((row,i) => {
   const s = row.text;
   if (i === last) return [];
   if (i === first) {
    const lead = plain(s).match(/^\s*╭─* ?/)[0];
    return [{...row,x:tui.visibleWidth(lead),text:s.replace(/╭─* ?/, '').replace(/ *─*╮/, '')}];
   }
   if (i > first && i < last) {
    const p = plain(s), left = tui.visibleWidth(p.slice(0,p.indexOf('│'))), right = tui.visibleWidth(p.slice(0,p.lastIndexOf('│')));
    return [{...row,x:left+1,text:tui.sliceByColumn(s, left+1, right-left-1)}];
   }
   return [row];
  });
 }
 // Gentle float cards have a left accent rail on every non-margin row.
 if (first >= 0 && lines.slice(first,last+1).every(s => /^\s*▎/.test(plain(s)))) {
  return rows.map(row => {
   const col = plain(row.text).indexOf('▎');
   return col < 0 ? row : {...row,x:col+1,text:tui.sliceByColumn(row.text,col+1,tui.visibleWidth(row.text)-col-1)};
  });
 }
 return rows;
}

export function frameLines(input, width, title, hue, tui) {
 return compose(sourceRows(input),width,title,hue,tui).lines;
}

function compose(input, width, title, hue, tui, copy = false) {
 width = Math.max(0, Math.floor(width));
 if (!width) return {lines:[],map:[]};
 const inner = Math.max(0,width-2);
 // Images can carry an OSC zone prefix, but only text before the image is inspected.
 const zones = input.map(({text,imageAt}) => (imageAt < 0 ? text : text.slice(0,imageAt)).match(ZONE)?.[0] ?? '');
 // Tag source indices so zones follow surviving rows when unframe drops chrome.
 const prepared = input.map(({text,imageAt,...row},src) => ({...row,src,text:text.slice(zones[src].length),
  imageAt:imageAt < 0 ? -1 : imageAt-zones[src].length}));
 const hasImages = prepared.some(row => row.imageAt >= 0);
 // Keep native image blocks contiguous. In regular mode Kitty reserves rows only
 // while they have zero width; iTerm2 needs its original cursor-up and blank rows.
 const rows = hasImages ? prepared : unframe(prepared,tui);
 const opaque = hasImages ? imageBlockRows(rows) : undefined;
 const label = tui.truncateToWidth(` ${title} `, inner, '');
 const button = copy && inner >= tui.visibleWidth(` ${title} `) + 7 ? '[Copy]' : '';
 const copyX = button ? width-1-tui.visibleWidth(button) : undefined;
 const raw = [width === 1 ? '╭' : `╭${label}${'─'.repeat(Math.max(0,inner-tui.visibleWidth(label)-tui.visibleWidth(button)))}${button}╮`,
  ...(rows.length ? rows : [{text:''}]).map(({text,imageAt},i) => {
   // Keep the old one-column inset without printing rails/padding over the image.
   if (opaque?.has(i)) return imageAt >= 0 && width > 1 ? ' ' + text : text;
   const fit = tui.truncateToWidth(text,inner,'');
   return width === 1 ? '│' : `│${fit}${' '.repeat(Math.max(0,inner-tui.visibleWidth(fit)))}│`;
  }), width === 1 ? '╰' : `╰${'─'.repeat(inner)}╯`];
 const paintedLines = raw.map((s,y) => {
  if (opaque?.has(y-1)) return s;
  // Vertical wash plus stable low-amplitude grain; simulated alpha, no timers.
  const mix = 0.13 + 0.035*y/Math.max(1,raw.length-1) + ((y*17%7)-3)*0.002;
  const rgb = hue.map(v => Math.round(16*(1-mix)+v*mix));
  const bg = `\x1b[48;2;${rgb.join(';')}m`;
  const fg = `\x1b[38;2;${hue.join(';')}m`;
  const painted = background(s,bg);
  if (y > 0 && y < raw.length-1 && width > 1) {
   return bg + fg + '│\x1b[39m' + painted.slice(1,-1) + fg + '│' + RESET;
  }
  return bg + fg + painted + RESET;
 });
 // First zone (prompt start) marks the frame top; others keep their body row.
 zones.forEach((zone,i) => {
  if (!zone) return;
  let y = 0;
  if (i > 0) { const at = rows.findLastIndex(row => row.src <= i); y = at < 0 ? 0 : at+1; }
  paintedLines[y] = zone + paintedLines[y];
 });
 return {lines:paintedLines,map:[undefined,...rows.map(({x,y}) => ({x,y})),undefined],copyX};
}

function sameBody(body, snapshot) {
 if (body.length !== snapshot.length) return false;
 for (let i = 0; i < body.length; i++) if (body[i] !== snapshot[i]) return false;
 return true;
}

export function installFrames(targets, tui, copyText) {
 // Preflight all targets before touching any shared prototype.
 for (const [Class] of targets) if (typeof Class?.prototype?.render !== 'function') throw new Error('Unsupported Pi message component render API');
 const entries = targets.map(([Class,title,hue]) => {
  const proto = Class.prototype;
  const old = proto[SLOT];
  if (old && (proto.render !== old.wrapper || proto.handleMouse !== old.mouseWrapper)) throw new Error('Unsupported render wrapper conflict; reload without message-frames');
  return {proto,title,hue,old};
 });
 const owned = [];
 for (const {proto,title,hue,old} of entries) {
  if (old) { old.leases++; owned.push([proto,old]); continue; }
  const descriptor = Object.getOwnPropertyDescriptor(proto,'render');
  const original = proto.render;
  const mouseDescriptor = Object.getOwnPropertyDescriptor(proto,'handleMouse');
  const mouse = proto.handleMouse;
  const frames = new WeakMap();
  const state = {original,descriptor,mouseDescriptor,mouse,leases:1,wrapper:undefined,mouseWrapper:mouse};
  state.wrapper = function(width) {
   if (width <= 0) { frames.delete(this); return []; }
   const bodyWidth = Math.max(1,width-2);
   const body = original.call(this,bodyWidth);
   // Preserve hidden components without leaving an active mouse layout.
   if (!body.length) { frames.delete(this); return body; }
   const label = title(this);
   const previous = frames.get(this);
   if (previous?.width === width && previous.label === label && sameBody(body,previous.body)) return previous.lines;
   let rows = sourceRows(body);
   if (label === 'Bash') {
    const indices = rows.flatMap((row,i) => row.imageAt < 0 && /^─+$/.test(plain(row.text).trim()) ? [i] : []);
    if (indices.length >= 2) rows = rows.filter((_row,i) => i !== indices[0] && i !== indices.at(-1));
   }
   const framed = compose(rows,width,label,hue,tui,typeof copyText === 'function' && label === 'Assistant');
   // Strings are immutable. A shallow snapshot catches in-place edits without
   // rescanning/rebuilding unchanged rows, even when Pi returns a fresh array.
   frames.set(this,{...framed,width,bodyWidth,label,body:body.slice()});
   return framed.lines;
  };
  if (typeof mouse === 'function') state.mouseWrapper = function(event) {
   const layout = frames.get(this), row = layout?.map[event.y];
   if (layout?.copyX !== undefined && event.y === 0 && event.x >= layout.copyX && event.x < layout.copyX+6 && event.button === 'left' && ['press','release','click'].includes(event.type)) {
    if (event.type === 'click') {
     const text = (this.lastMessage?.content ?? []).filter(block => block.type === 'text').map(block => block.text).join('\n');
     copyText(text);
    }
    return {handled:true};
   }
   if (!row || event.x < 1 || event.x >= layout.bodyWidth+1) return undefined;
   return mouse.call(this,{...event,x:event.x-1+row.x,y:row.y,width:layout.bodyWidth,height:layout.body.length});
  };
  Object.defineProperty(proto,SLOT,{value:state,configurable:true});
  Object.defineProperty(proto,'render',{value:state.wrapper,writable:true,configurable:true});
  if (typeof mouse === 'function') Object.defineProperty(proto,'handleMouse',{value:state.mouseWrapper,writable:true,configurable:true});
  owned.push([proto,state]);
 }
 let restored = false;
 return { restore() {
  if (restored) return;
  restored = true;
  for (const [proto,state] of owned) {
   if (--state.leases) continue;
   if (proto.render === state.wrapper) {
    if (state.descriptor) Object.defineProperty(proto,'render',state.descriptor);
    else delete proto.render;
   }
   if (proto.handleMouse === state.mouseWrapper && typeof state.mouse === 'function') {
    if (state.mouseDescriptor) Object.defineProperty(proto,'handleMouse',state.mouseDescriptor);
    else delete proto.handleMouse;
   }
   delete proto[SLOT];
  }
 } };
}
