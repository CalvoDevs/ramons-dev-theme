"""Capture actual Pi TUI frames in a private tmux server. See README.md."""

import argparse
import json
import os
from pathlib import Path
import re
import shlex
import shutil
import subprocess as sp
import time

from fixtures import seed


STILLS = {
    "conversation": ("chat", 44, 26),
    "tools": ("tools", 40, 28),
    "diff": ("diff", 33, 20),
    "tree": ("tree", 45, 23),
    "search": ("search", 40, 20),
    "thinking": ("thinking", 44, 17),
}
READY = {"chat": "un brillo más largo", "tools": "node preview.mjs", "diff": "pulse: 320",
         "tree": "Un pulso queda claro.", "thinking": "demorar la señal.",
         "search": "Listo para revisar."}


def capture(root, cute):
    home, agent, workspace, temp = (root / name for name in ("home", "agent", "workspace", "tmp"))
    frames = root / "frames"
    for directory in (home, agent, workspace, temp, frames):
        directory.mkdir(exist_ok=True)
    settings = agent / "settings.json"
    settings.write_text(json.dumps(dict(theme="Gentleman-Cute", quietStartup=True, outputPad=1)))
    (agent / "keybindings.json").write_text(json.dumps({"tui.altScreen.search": "ctrl+f"}))
    # Pi can render an existing session without a model call. This local catalog entry
    # avoids the unrelated login warning; the reserved .invalid endpoint is never called.
    (agent / "models.json").write_text(json.dumps({"providers": {"fixture": {
        "baseUrl": "https://demo.invalid/v1", "apiKey": "not-used", "api": "openai-completions",
        "models": [{"id": "demo", "name": "Demo fixture", "reasoning": True, "input": ["text"],
                    "contextWindow": 16384, "maxTokens": 2048}],
    }}}))
    seed(root, workspace)
    repo = Path(__file__).resolve().parents[4]
    env = dict(PATH=os.environ["PATH"], HOME=str(home), PI_CODING_AGENT_DIR=str(agent), TMPDIR=str(temp),
               XDG_CONFIG_HOME=str(home / "config"), XDG_CACHE_HOME=str(home / "cache"),
               XDG_DATA_HOME=str(home / "data"), XDG_STATE_HOME=str(home / "state"),
               LANG="C.UTF-8", LC_ALL="C.UTF-8", TERM="tmux-256color", COLORTERM="truecolor", SHELL="/bin/sh")
    tmux_config = root / "tmux.conf"
    tmux_config.write_text("set -g extended-keys on\nset -g extended-keys-format csi-u\n")
    tmux = ["tmux", "-S", str(root / "demo.sock"), "-f", str(tmux_config)]
    pi = [shutil.which("pi"), "--offline", "--no-extensions", "--no-mcp", "--no-skills",
          "--no-prompt-templates", "--no-context-files", "--no-themes", "--no-approve",
          "--model", "fixture/demo", "--tui-mode", "fullscreen",
          "--theme", str(cute), "--theme", str(repo / "themes/Ramons-Dev.json")]
    if not pi[0]:
        raise RuntimeError("Pi not found on PATH")
    print(sp.check_output([pi[0], "--version"], env=env, text=True).strip(), flush=True)

    def tx(*args):
        return sp.check_output([*tmux, *args], env=env, text=True)

    def open_pi(name, fixture, width, height, theme="Ramons-Dev"):
        command = shlex.join([*pi, "--session", str(root / f"{fixture}.jsonl"), "--use-theme", theme])
        tx("new-session", "-d", "-s", name, "-c", str(workspace), "-x", str(width), "-y", str(height), command)
        wait(name, READY[fixture])

    def keys(name, *items):
        tx("send-keys", "-t", name, *items)
        time.sleep(.22)

    def type_text(name, value):
        tx("send-keys", "-t", name, "-l", value)
        time.sleep(.22)

    def enter(name, value):
        type_text(name, value)
        keys(name, "Enter")

    def snapshot(name):
        return tx("capture-pane", "-epN", "-t", name)

    def wait(name, needle):
        for _ in range(80):
            frame = snapshot(name)
            if needle in re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", frame):
                return frame
            time.sleep(.1)
        (frames / "last-frame.ansi").write_text(frame, encoding="utf-8")
        raise RuntimeError(f"{name}: did not see {needle!r}; inspect scratch/frames/last-frame.ansi")

    def save(name, filename, needle):
        (frames / f"{filename}.ansi").write_text(wait(name, needle), encoding="utf-8")

    def take_still(surface, theme, suffix=""):
        name = surface + suffix
        fixture, width, height = STILLS[surface]
        open_pi(name, fixture, width, height, theme)
        match = READY[fixture]
        if surface == "tree":
            enter(name, "/tree")
            match = "Type to search"
        if surface == "search":
            keys(name, "C-f")
            type_text(name, "linterna")
            match = "1/2"
        save(name, name, match)

    try:
        for name in STILLS:
            take_still(name, "Ramons-Dev")
        for name in ("tree", "tools", "search"):
            take_still(name, "Gentleman-Cute", "-cute")

        open_pi("demo", "tools", 53, 32, "Gentleman-Cute")
        save("demo", "demo-0", "node preview.mjs")
        type_text("demo", "/settings")
        save("demo", "demo-1", "/settings")
        keys("demo", "Enter")
        wait("demo", "Auto-compact")
        type_text("demo", "theme")
        save("demo", "demo-2", "Gentleman-Cute")
        keys("demo", "Enter")
        save("demo", "demo-3", "✓ Gentleman-Cute")
        keys("demo", "Down", "Down")
        save("demo", "demo-4", "→   Ramons-Dev")
        keys("demo", "Enter")
        save("demo", "demo-5", "Ramons-Dev")
        assert json.loads(settings.read_text())["theme"] == "Ramons-Dev"
        keys("demo", "Escape")
        save("demo", "demo-6", "node preview.mjs")
        enter("demo", "/settings")
        wait("demo", "Auto-compact")
        type_text("demo", "theme")
        keys("demo", "Enter")
        save("demo", "selector", "✓ Ramons-Dev")
    finally:
        if (root / "demo.sock").exists():
            tx("kill-server")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scratch", type=Path)
    parser.add_argument("gentleman_cute", type=Path)
    arguments = parser.parse_args()
    capture(arguments.scratch.resolve(strict=True), arguments.gentleman_cute.resolve(strict=True))
