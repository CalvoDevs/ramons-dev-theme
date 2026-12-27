import type { ExtensionContext } from '@earendil-works/pi-coding-agent';
import type { TUI } from '@earendil-works/pi-tui';

const plum = '#1A1218';
const widget = 'ramons-dev-background';
const unavailable = 'Para usar Fondo ciruela, abrí Pi directamente en una terminal compatible, sin tmux, screen ni herdr.';

export function backgroundBlocked() {
  return Boolean(/^(screen|tmux)/.test(process.env.TERM ?? '') || process.env.TMUX || process.env.STY
    || process.env.HERDR_PANE_ID || process.env.HERDR_ENV);
}
const osc = (color: string) => `\x1b]11;${color}\x07`;

export function createBackground() {
  let pending: object | undefined;
  let restore: (() => void) | undefined;

  function stop() {
    pending = undefined;
    restore?.();
  }

  async function start(ctx: ExtensionContext, warn = false) {
    if (pending || restore) return;
    const unavailableHere = () => { if (warn) ctx.ui.notify(unavailable, 'warning'); };
    if (!process.stdin.isTTY || !process.stdout.isTTY || !process.env.TERM || process.env.TERM === 'dumb' || backgroundBlocked()) {
      unavailableHere();
      return;
    }
    const request = {};
    pending = request;
    try {
      // An empty widget gives us the current TUI, including its OSC reply parser.
      let tui: TUI | undefined;
      ctx.ui.setWidget(widget, (ui) => {
        tui = ui;
        return { render: () => [], invalidate() {} };
      });
      ctx.ui.setWidget(widget, undefined);
      if (!tui) throw new Error('terminal UI unavailable');
      const original = (await tui.queryTerminalColors({ timeoutMs: 150 })).background;
      if (pending !== request) return;
      if (!original) {
        unavailableHere();
        return;
      }
      const previous = '#' + [original.r, original.g, original.b].map((byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase();
      if (previous === plum) return;
      const terminal = tui.terminal;
      restore = () => {
        if (!restore) return;
        process.off('exit', restore);
        restore = undefined;
        terminal.write(osc(previous));
      };
      // Graceful quit and reload use stop(); exit also covers ordinary process failures.
      process.once('exit', restore);
      terminal.write(osc(plum));
      const applied = (await tui.queryTerminalColors({ timeoutMs: 150 })).background;
      if (pending !== request) return;
      if (applied?.r !== 26 || applied.g !== 18 || applied.b !== 24) {
        restore();
        unavailableHere();
      }
    } catch {
      if (pending === request) {
        try { restore?.(); } catch { /* Terminal has closed. */ }
        unavailableHere();
      }
    } finally {
      if (pending === request) pending = undefined;
    }
  }

  return { start, stop };
}
