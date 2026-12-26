"""Rasterize cropped tmux ANSI snapshots. Chrome and a desktop are not needed."""

import argparse
from dataclasses import dataclass, replace
from pathlib import Path
import re

import cairo
import gi

gi.require_version("Pango", "1.0")
gi.require_version("PangoCairo", "1.0")
from gi.repository import Pango, PangoCairo


BG = (26, 18, 24)     # Default terminal background, not emitted by the TUI theme
FG = (246, 239, 243)  # Default terminal foreground
CHROME = (16, 10, 15)
RULE = (86, 48, 64)
ACCENT = (255, 177, 221)
QUIET = (179, 154, 167)
CELL, LINE = 22, 44
EDGE, TOP = 27, 72
CSI = re.compile(r"(\x1b\[[0-?]*[ -/]*[@-~])")


@dataclass(frozen=True)
class Style:
    fg: tuple = FG
    bg: tuple = BG
    bold: bool = False
    faint: bool = False
    italic: bool = False
    underline: bool = False
    inverse: bool = False


def sgr(style, token):
    if not token.endswith("m"):
        raise ValueError(f"Not SGR: {token!r}")
    codes = iter(map(int, (token[2:-1] or "0").split(";")))
    flags = {1: "bold", 2: "faint", 3: "italic", 4: "underline", 7: "inverse"}
    for code in codes:
        if code == 0:
            style = Style()
        elif code in flags:
            style = replace(style, **{flags[code]: True})
        elif code in (22, 23, 24, 27):
            changes = {22: dict(bold=False, faint=False), 23: dict(italic=False),
                       24: dict(underline=False), 27: dict(inverse=False)}
            style = replace(style, **changes[code])
        elif code in (39, 49):
            style = replace(style, **({"fg": FG} if code == 39 else {"bg": BG}))
        elif code in (38, 48) and next(codes) == 2:
            style = replace(style, **{"fg" if code == 38 else "bg": tuple(next(codes) for _ in range(3))})
        else:
            raise ValueError(f"Unsupported SGR: {token!r}")
    return style


def cells(path):
    style = Style()
    for line in path.read_text(encoding="utf-8").splitlines():
        row = []
        for part in CSI.split(line):
            if part.startswith("\x1b"):
                style = sgr(style, part)
            else:
                assert not any(ord(ch) < 32 for ch in part), "Unexpected control character"
                row.extend((ch, style) for ch in part)
        yield row


def fill(context, rgb, x, y, width, height):
    context.set_source_rgb(*(c / 255 for c in rgb))
    context.rectangle(x, y, width, height)
    context.fill()


def text(context, value, x, y, size, color, family="DejaVu Sans Mono", bold=False, italic=False):
    layout = PangoCairo.create_layout(context)
    font = Pango.FontDescription()
    font.set_family(family)
    font.set_absolute_size(size * Pango.SCALE)
    if bold:
        font.set_weight(Pango.Weight.BOLD)
    if italic:
        font.set_style(Pango.Style.ITALIC)
    layout.set_font_description(font)
    layout.set_text(value, -1)
    context.move_to(x, y)
    context.set_source_rgb(*(c / 255 for c in color))
    PangoCairo.show_layout(context, layout)


# Single-line terminal box glyphs. Extend the strokes to the cell edge so
# the installed font's advance and the chosen line height cannot leave gaps.
JOINS = {"─": "lr", "│": "ud", "┌": "rd", "┐": "ld", "└": "ru", "┘": "lu", "├": "rud"}


def pane(context, rows, x, y, width):
    for i, row in enumerate(rows):
        for j, (ch, style) in enumerate(row[:width]):
            left, top = x + j * CELL, y + i * LINE
            fg, bg = (style.bg, style.fg) if style.inverse else (style.fg, style.bg)
            if style.faint:
                fg = tuple((3 * a + b) // 4 for a, b in zip(fg, bg))
            if bg != BG:
                fill(context, bg, left, top, CELL, LINE)
            if ch in JOINS:
                mx, my = left + CELL // 2, top + LINE // 2
                sides = JOINS[ch]
                if "l" in sides or "r" in sides:
                    a, b = (left if "l" in sides else mx - 1), (left + CELL if "r" in sides else mx + 1)
                    fill(context, fg, a, my - 1, b - a, 2)
                if "u" in sides or "d" in sides:
                    a, b = (top if "u" in sides else my - 1), (top + LINE if "d" in sides else my + 1)
                    fill(context, fg, mx - 1, a, 2, b - a)
            elif ch != " ":
                text(context, ch, left, top, 36, fg, bold=style.bold, italic=style.italic)
            if style.underline:
                fill(context, fg, left, top + LINE - 5, CELL, 2)


def panel(cr, rows, width, y, title, accent):
    pixels = width * CELL + EDGE * 2
    fill(cr, CHROME, 0, y, pixels, TOP)
    fill(cr, accent, EDGE, y + 26, 8, 19)
    text(cr, title, EDGE + 22, y + 16, 29, accent, "DejaVu Sans", bold=True)
    fill(cr, RULE, 0, y + TOP - 2, pixels, 2)
    pane(cr, rows, EDGE, y + TOP + 14, width)
    return y + TOP + len(rows) * LINE + 28


def emit(path, width, panels, mobile, footer=""):
    height = sum(TOP + len(rows) * LINE + 28 for rows, _, _ in panels) + (64 if footer else 0)
    pixels = width * CELL + EDGE * 2
    surface = cairo.ImageSurface(cairo.FORMAT_RGB24, pixels, height)
    cr = cairo.Context(surface)
    fill(cr, BG, 0, 0, pixels, height)
    y = 0
    for rows, label, accent in panels:
        y = panel(cr, rows, width, y, label, accent)
    if footer:
        fill(cr, RULE, 0, y, pixels, 2)
        text(cr, footer, EDGE, y + 15, 25, QUIET, "DejaVu Sans")
    surface.write_to_png(str(path))
    if mobile:
        scaled = round(height * 390 / pixels)
        small = cairo.ImageSurface(cairo.FORMAT_RGB24, 390, scaled)
        context = cairo.Context(small)
        context.scale(390 / pixels, scaled / height)
        context.set_source_surface(surface, 0, 0)
        context.get_source().set_filter(cairo.FILTER_BEST)
        context.paint()
        small.write_to_png(str(mobile / path.name))


STILLS = [
    ("conversation", "Conversación · Markdown y JavaScript", 44, 0, 20, ""),
    ("tools", "Tres estados de las herramientas", 40, 0, 20, "De arriba abajo: exitosa, fallida y pendiente"),
    ("diff", "Diff · Un pulso más largo", 33, 0, 13, ""),
    ("tree", "Árbol de sesión · Dos ramas", 45, 3, 21, ""),
    ("search", "Búsqueda · Dos coincidencias", 40, 0, 10, ""),
    ("thinking", "Razonamiento · Reiniciar o esperar", 44, 0, 9, ""),
]

STEPS = [
    ("01  Antes: Gentleman-Cute", 0, 20, 1.4),
    ("02  Escribí /settings", 3, 19, 1.2),
    ("03  Buscá Theme", 10, 30, 1.4),
    ("04  Abrí la lista de temas", 10, 30, 1.3),
    ("05  Previsualizá Ramons-Dev", 10, 30, 1.5),
    ("06  Aplicá Ramons-Dev", 10, 30, 1.4),
    ("07  Después: Ramons-Dev", 0, 20, 1.4),
]


def render(root, output):
    frames, mobile, gif = (root / name for name in ("frames", "mobile", "gif"))
    for directory in (output, mobile, gif):
        directory.mkdir(exist_ok=True, parents=True)

    def rows(name, start, end):
        data = list(cells(frames / f"{name}.ansi"))
        selected = data[start:end]
        assert len(selected) == end - start, (name, start, end)
        visible = "\n".join("".join(ch for ch, _ in row) for row in selected)
        assert not re.search(r"/var/|/home/|\.invalid|@|0\.\d+%/", visible), (name, "Unexpected terminal chrome")
        return selected

    for name, title, width, start, end, foot in STILLS:
        emit(output / f"{name}.png", width, [(rows(name, start, end), title, ACCENT)], mobile, foot)

    selector = rows("selector", 21, 27)
    emit(output / "theme-selector.png", 20, [(selector, "Temas · /settings", ACCENT)], mobile)

    comparisons = [("tree", 14, 17, "fila activa"), ("tools", 10, 16, "tarjeta fallida"),
                   ("search", 1, 8, "coincidencias")]
    panels = []
    for name, start, end, subject in comparisons:
        before = rows(name + "-cute", start, end)
        after = rows(name, start, end)
        assert [[ch for ch, _ in row] for row in before] == [[ch for ch, _ in row] for row in after], name
        assert before != after, name
        panels.extend([(before, f"Gentleman-Cute · {subject}", (240, 149, 200)),
                       (after, f"Ramons-Dev · {subject}", ACCENT)])
    emit(output / "before-after.png", 45, panels, mobile)

    playlist = ["ffconcat version 1.0"]
    for index, (title, start, end, duration) in enumerate(STEPS):
        path = gif / f"step-{index}.png"
        frame = rows(f"demo-{index}", start, end)
        if index == 1:
            # Keep the typed command; skip the seven blank rows above its editor.
            frame += rows("demo-1", 26, 30)
        if index in (3, 4):
            # Pi truncates the help column at this pane width. Keep the option names.
            frame[11:13] = [row[:20] for row in frame[11:13]]
        emit(path, 53, [(frame, title, ACCENT)], None)
        playlist.extend([f"file {path.name}", f"duration {duration}"])
    # Concat needs a final file to end the last hold. Repeat the opening
    # frame so the extra output frames land at the start of the next loop.
    playlist.append("file step-0.png")
    (gif / "steps.ffconcat").write_text("\n".join(playlist) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scratch", type=Path)
    parser.add_argument("output", type=Path)
    arguments = parser.parse_args()
    render(arguments.scratch, arguments.output)
