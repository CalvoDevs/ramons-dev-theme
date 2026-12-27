"""Write invented Pi 1.10 session fixtures into the capture workspace."""

import datetime as dt
import json
from pathlib import Path


class Session:
    def __init__(self, number: int, cwd: Path):
        self.entries = [dict(type="session", version=3,
                             id=f"00000000-0000-4000-8000-{number:012d}",
                             timestamp="2026-12-01T12:00:00.000Z", cwd=str(cwd))]

    def add(self, kind, parent=None, **fields):
        index = len(self.entries)
        timestamp = dt.datetime(2026, 12, 1, 12, 0, tzinfo=dt.timezone.utc) + dt.timedelta(seconds=index)
        entry = dict(type=kind, id=f"{index:08x}", parentId=parent or self.entries[-1].get("id"),
                     timestamp=timestamp.isoformat(timespec="milliseconds"), **fields)
        if kind == "message":
            entry["message"]["timestamp"] = int(timestamp.timestamp() * 1000)
        self.entries.append(entry)
        return entry["id"]

    def user(self, text, parent=None):
        return self.add("message", parent, message=dict(role="user", content=text))

    def reply(self, *blocks):
        zero = dict(input=0, output=0, cacheRead=0, cacheWrite=0)
        return self.add("message", message=dict(
            role="assistant", content=blocks, api="openai-completions", provider="fixture",
            model="demo", stopReason="toolUse" if any(b["type"] == "toolCall" for b in blocks) else "stop",
            usage=dict(**zero, totalTokens=0, cost=dict(**zero, total=0))))

    def result(self, call, name, text, error=False, **fields):
        return self.add("message", message=dict(role="toolResult", toolCallId=call, toolName=name,
                                                content=[prose(text)], isError=error, **fields))

    def save(self, path):
        path.write_text("".join(json.dumps(entry, ensure_ascii=False) + "\n" for entry in self.entries),
                        encoding="utf-8")


def prose(text):
    return dict(type="text", text=text)


def call(identifier, name, **args):
    return dict(type="toolCall", id=identifier, name=name, arguments=args)


COPY_COMMAND = "printf '%s\\n' 'Linterna lista'"


def seed_components(root: Path, workspace: Path):
    frames = Session(7, workspace)
    frames.user("¿Cómo dejo la linterna en espera?")
    frames.reply(prose("Usá un pulso corto cada segundo."))
    frames.save(root / "frames.jsonl")

    copy = Session(8, workspace)
    copy.user("Pasame un comando para la demo.")
    copy.reply(prose(f"Imprimí el mensaje de prueba:\n\n```sh\n{COPY_COMMAND}\n```"))
    copy.save(root / "copy-command.jsonl")

    Session(9, workspace).save(root / "model-picker.jsonl")


def seed(root: Path, workspace: Path):
    chat = Session(1, workspace)
    chat.user("¿La linterna puede dar dos señales?")
    chat.reply(prose('''## Señales de la linterna

Usá `pulse` en espera y `steady` al activar.

```js
// Duración en milisegundos.
const lantern = {
  pulse: 240, steady: 720,
};
function signal(mode = "pulse") {
  return lantern[mode];
}
```
- **En espera:** un pulso corto
- **Activa:** un brillo más largo'''))
    chat.save(root / "chat.jsonl")

    search = Session(6, workspace)
    search.user("Buscá")
    search.reply(prose("## Notas de la versión\n\n- La linterna titila en espera\n- La linterna queda encendida\n\nListo para revisar."))
    search.save(root / "search.jsonl")

    tools = Session(2, workspace)
    tools.user("Revisá la linterna antes de publicar.")
    tools.reply(call("ok", "bash", command="node check.mjs"),
                call("bad", "bash", command="node pack.mjs"),
                call("pending", "bash", command="node preview.mjs"))
    tools.result("ok", "bash", "2 señales pasaron la prueba")
    tools.result("bad", "bash", "Error: falta el ícono de la linterna\nEl comando salió con código 1", error=True)
    tools.save(root / "tools.jsonl")

    edit = Session(3, workspace)
    edit.user("Ajustá el pulso a 320 ms.")
    edit.reply(call("patch", "edit", path="lantern.ts", edits=[dict(oldText="  pulse: 240,", newText="  pulse: 320,")]))
    edit.result("patch", "edit", "Se reemplazó 1 bloque en lantern.ts.", details=dict(
        firstChangedLine=2,
        diff=""" 1 export const lantern = {
-2   pulse: 240,
+2   pulse: 320,
 3   steady: 720,
 4 };"""))
    edit.save(root / "diff.jsonl")

    tree = Session(4, workspace)
    tree.user("Probemos las señales.")
    fork = tree.reply(prose("Arranquemos con dos patrones."))
    tree.user("Probá un destello doble.", parent=fork)
    tree.reply(prose("Los pulsos se pisan."))
    tree.user("Probá un solo pulso.", parent=fork)
    tree.reply(prose("Un pulso queda claro."))
    tree.save(root / "tree.jsonl")

    thinking = Session(5, workspace)
    thinking.user("¿Qué pasa si tocás varias veces seguidas?")
    thinking.reply(dict(type="thinking", thinking="Puedo reiniciar o esperar un rato.\nReiniciar puede demorar la señal."),
                   prose("Dejá pasar 120 ms entre toques. Así la\nlinterna responde sin apagar la luz."))
    thinking.save(root / "thinking.jsonl")
