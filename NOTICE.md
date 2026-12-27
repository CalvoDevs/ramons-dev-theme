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
copied no source from that project.

## Component commands

`/ramons-dev` opens the checklist. Use ↑/↓ to move, Space to toggle, Enter to
save, and Esc to close without applying edits. Dismissing the first prompt
keeps your setup and suppresses future automatic prompts. An automatic theme
pair is restored in settings; quit and reopen Pi to apply it. With no previous
theme setting, Pi's default is `system`.

`/message-frames on|off|status` controls frames for the current session. The
saved checklist takes effect again on `/reload`. If the standalone copy also
loads, it keeps that command and may keep drawing after you uncheck Marcos.
Then run `/message-frames off` for that session, or exclude the standalone
copy in `pi config` so only Ramons-Dev controls the frames.

Fondo ciruela only writes to a compatible direct terminal. It reads the original
background, verifies the plum write, and restores the reported color on
unselect, reload or normal exit. It skips tmux, screen and herdr without
changing terminal settings. A forced kill or power loss can prevent restoration;
close and reopen the affected terminal pane. `printf '\033]111\007'` resets the
background to the terminal profile default where supported; it does not restore
a color that had already been overridden.
