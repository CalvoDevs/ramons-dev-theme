"""Exporta dos figuras estáticas y sus variantes claro/oscuro, sin fuentes remotas."""
import json
from html import escape
from pathlib import Path

SRC = Path(__file__).resolve().parent
ASSETS = SRC.parents[1]
ROOT = ASSETS.parents[1]

MODES = {
    'light': ('#fbf3e6', '#29192a', '#5f4356', '#863462', '#c0a6ac', '#fff9ef', '#edced9', '#d8ecd9'),
    'dark': ('#211723', '#f6eff3', '#e2c6d4', '#ffb1dd', '#74556a', '#2e2130', '#46253c', '#2a3d36'),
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


def architecture(model, mode):
    bg, ink, secondary, accent, line, paper, rose, mint = mode
    title = model['meta']['title']
    desc = ('package.json declara el tema Ramons-Dev.json y la extensión ramons-dev.ts. '
            'Pi usa la paleta y los componentes elegidos. El emulador pinta el fondo; '
            'la extensión puede pedirle un cambio en una terminal compatible.')
    svg = frame(bg, accent, title, desc, 532)
    svg += [text(24, 33, '01 / TEMA Y COMPONENTES', accent, 18, family='monospace'),
            text(24, 83, title, ink, 41)]
    # Pi dibuja la interfaz; el emulador recibe el fondo opcional por separado.
    placement = {'manifest': (24, 115, paper, '01'), 'theme': (346, 115, paper, '02'),
                 'menu': (24, 266, mint, '03'), 'pi': (346, 266, rose, '04'),
                 'terminal': (24, 416, mint, '+'), 'screen': (346, 416, rose, '05')}
    for node in model['components']:
        x, y, fill, mark = placement[node['id']]
        svg += [f'<rect x="{x}" y="{y}" width="270" height="89" rx="13" fill="{fill}" '
                f'stroke="{line}" stroke-width="1.5"/>',
                text(x + 15, y + 24, mark, accent, 17, family='monospace'),
                text(x + 15, y + 53, node['label'], ink, 21 if node['id'] == 'terminal' else 24),
                text(x + 15, y + 77, node['sublabel'], secondary, 18, weight=600)]
    for y in (160, 310, 460):
        svg.append(f'<path d="M303 {y}h31m-9-8 9 8-9 8" fill="none" stroke="{accent}" '
                   'stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>')
    edges = {edge['id']: edge for edge in model['connections']}
    assert [(edge['from'], edge['to']) for edge in edges.values()] == [
        ('manifest', 'theme'), ('manifest', 'menu'), ('theme', 'pi'), ('menu', 'pi'),
        ('menu', 'terminal'), ('pi', 'screen'), ('terminal', 'screen')]
    for key, x, y in (('manifest-menu', 45, 211), ('theme-pi', 367, 211),
                      ('menu-terminal', 45, 361), ('pi-screen', 367, 361)):
        svg += [f'<path d="M{x} {y}v46m-8-9 8 9 8-9" fill="none" stroke="{accent}" '
                'stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
                text(x + 22, y + 31, edges[key]['label'], secondary, 20)]
    return svg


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
    bg, ink, secondary, accent, line, paper, _, _ = mode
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
    model = json.loads((SRC / 'pantalla.architecture.json').read_text(encoding='utf-8'))
    theme = json.loads((ROOT / 'themes/Ramons-Dev.json').read_text(encoding='utf-8'))
    assert resolve(theme, 'toolPendingBg') == resolve(theme, 'toolSuccessBg')
    assert resolve(theme, 'accent') == resolve(theme, 'borderAccent')
    for name, mode in MODES.items():
        for stem, svg in (('pantalla', architecture(model, mode)), ('paleta', palette(theme, mode))):
            out = ASSETS / 'diagramas' / f'{stem}-{name}.svg'
            out.write_text('\n'.join(svg + ['</svg>', '']), encoding='utf-8')
            print(out.relative_to(ROOT))


if __name__ == '__main__':
    main()
