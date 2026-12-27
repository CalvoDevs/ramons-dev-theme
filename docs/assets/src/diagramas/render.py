"""Exporta las variantes clara y oscura del mapa de la paleta, sin fuentes remotas."""
import json
from html import escape
from pathlib import Path

SRC = Path(__file__).resolve().parent
ASSETS = SRC.parents[1]
ROOT = ASSETS.parents[1]

MODES = {
    'light': ('#fbf3e6', '#29192a', '#5f4356', '#863462', '#c0a6ac', '#fff9ef'),
    'dark': ('#211723', '#f6eff3', '#e2c6d4', '#ffb1dd', '#74556a', '#2e2130'),
}


def text(x, y, value, ink, size=22, *, family='sans-serif', weight=700):
    return (f'<text x="{x}" y="{y}" fill="{ink}" font-family="{family}" '
            f'font-size="{size}" font-weight="{weight}">{escape(value)}</text>')


def frame(bg, accent, title, desc, height):
    return [f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="{height}" '
            f'viewBox="0 0 640 {height}" role="img" lang="es" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title><desc id="desc">{escape(desc)}</desc>',
            f'<rect width="640" height="{height}" rx="21" fill="{bg}"/>',
            f'<path d="M555 15h13m-6-6v12m23 0h22m-11-11v22" stroke="{accent}" '
            'stroke-width="3" stroke-linecap="round" fill="none"/>']


# Las claves vienen del contrato de Pi. Los hex se resuelven desde el tema al exportar.
PALETTE = (
    ('Mensaje propio', (('userMessageBg', 'fondo'),)),
    ('Herramientas', (('toolPendingBg', 'en curso / OK'), ('toolErrorBg', 'falló'))),
    ('Fila activa', (('selectedBg', 'en el selector'),)),
    ('Texto y borde', (('text', 'texto principal'), ('border', 'borde normal'))),
    ('Acento', (('accent', 'borde activo'),)),
    ('Markdown', (('mdLink', 'enlace'), ('mdQuoteBorder', 'borde de cita'))),
    ('Búsqueda', (('searchMatchBg', 'fondo'), ('searchMatchText', 'texto'))),
    ('Fondo HTML', (('export.pageBg', 'en vivo: lo pone tu terminal'),)),
)


def resolve(theme, role):
    value = theme['export'][role[7:]] if role.startswith('export.') else theme['colors'][role]
    return theme['vars'].get(value, value)


def palette(theme, mode):
    bg, ink, secondary, accent, line, paper = mode
    title = 'Dónde va cada color'
    desc = ' '.join(f'{title}: ' + ', '.join(f'{resolve(theme, key)} {label}' for key, label in roles) + '.'
                    for title, roles in PALETTE)
    svg = frame(bg, accent, title, desc + ' Pi invierte fondo y texto para el resultado actual de la búsqueda.', 542)
    svg += [text(24, 33, '02 / PALETA EN PANTALLA', accent, 18, family='monospace'),
            text(24, 83, title, ink, 41)]
    for i, (label, roles) in enumerate(PALETTE):
        x = 24 + (i % 2) * 302
        y = 106 + (i // 2) * 106
        svg += [f'<rect x="{x}" y="{y}" width="290" height="94" rx="12" fill="{paper}" '
                f'stroke="{line}" stroke-width="1.5"/>', text(x + 13, y + 27, label, ink, 23)]
        if label == 'Búsqueda':
            svg.append(text(x + 133, y + 26, 'Actual: se invierten', secondary, 16, weight=600))
        for j, (key, meaning) in enumerate(roles):
            value = resolve(theme, key)
            yy = y + 48 + 27 * j
            svg += [f'<rect x="{x+13}" y="{yy-12}" width="23" height="18" rx="4" '
                    f'fill="{value}" stroke="{line}" stroke-width="1.5"/>',
                    text(x + 44, yy + 3, value, ink, 19, family='monospace')]
            if key == 'export.pageBg':
                svg.append(text(x + 13, yy + 30, meaning, secondary, 18, weight=600))
            else:
                svg.append(text(x + 135, yy + 3, meaning, secondary, 17, weight=600))
    return svg


def main():
    theme = json.loads((ROOT / 'themes/Ramons-Dev.json').read_text(encoding='utf-8'))
    assert resolve(theme, 'toolPendingBg') == resolve(theme, 'toolSuccessBg')
    assert resolve(theme, 'accent') == resolve(theme, 'borderAccent')
    for name, mode in MODES.items():
        out = ASSETS / 'diagramas' / f'paleta-{name}.svg'
        out.write_text('\n'.join(palette(theme, mode) + ['</svg>', '']), encoding='utf-8')
        print(out.relative_to(ROOT))


if __name__ == '__main__':
    main()
