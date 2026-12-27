# Attribution

Ramons-Dev is a rebuild by CalvoDev. Its theme JSON is derived from
`Gentleman-Cute.json` in the `gentle-pi` package from
[Gentle Shell (Gentleman Programming)](https://github.com/Gentleman-Programming/gentle-shell).
That package is MIT-licensed; its copyright notice (Copyright (c) 2025 Mario
Zechner) is preserved in [LICENSE](LICENSE).

Cintia Losada's [pi-cinlodev-cute](https://github.com/CinloDev/pi-cinlodev-cute)
(MIT, Copyright (c) 2026 Cintia Losada (CinloDev)) inspired the earlier fork.
This package does not reuse any files or code from pi-cinlodev-cute.

The message-frame renderer is from CalvoDev's standalone `message-frames`
extension. Its drawing code is unchanged. The original extension took visual
inspiration from `j0k3r-dev-rgl/j0k3r-pi` (rounded corners and role labels); it
copied no source from that project. Copiar comandos and the F9 model picker
are based on CalvoDev's standalone `copy-commands` and `model-picker` extensions.

## Component commands

`/ramons-dev` opens the checklist. Use ↑/↓ to move, Space to toggle, Enter to
save, and Esc to close without applying edits. Dismissing the first prompt
keeps your setup and suppresses future automatic prompts. If the menu starts
with Ramons-Dev checked and no prior theme is recorded, unchecking Colores uses
the other theme in an automatic pair, or Pi's `system` theme if there isn't one.
If the menu replaced a previous automatic pair, it restores the exact pair in
settings; quit and reopen Pi to apply it.

`/message-frames on|off|status` controls frames for the current session. The
saved checklist takes effect again on `/reload`. If the standalone copy also
loads, it keeps that command and may keep drawing after you uncheck Marcos.
Then run `/message-frames off` for that session, or exclude the standalone
copy in `pi config` so only Ramons-Dev controls the frames.

`/copiar-comando [número]` copies the selected command block without running it.
In fullscreen, the ⧉ button does the same. F9 or `/model-picker` opens Pi's
model list, then the thinking-effort selector. Neither changes model defaults.
Pi reloads when it first needs to register F9 or when the skill selection changes.
If Pi is busy, run `/reload` once idle. After unchecking an option, any command
or shortcut still registered in that runtime only tells you how to turn it back
on. A standalone copy keeps its command, button or F9; exclude it in `pi config`
if you want `/ramons-dev` to be the only control.

When selected, the customization skill is available as
`/skill:personalizar-ramons-dev`. It is not loaded from the package manifest.

Fondo ciruela only writes to a compatible direct terminal. It reads the original
background, verifies the plum write, and restores the reported color on
unselect, reload or normal exit. It skips tmux, screen and herdr without
changing terminal settings or repeating the notice on launch. A forced kill or power loss can prevent restoration;
close and reopen the affected terminal pane. `printf '\033]111\007'` resets the
background to the terminal profile default where supported; it does not restore
a color that had already been overridden.
