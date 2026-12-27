"""Style Creative-stack's Archify workflow SVGs for a README."""

# Source: https://github.com/CalvoDevs/Creative-stack/blob/e57abcf579cd5d9930ecf71eee421d848ecb2431/assets/estilo-flujo.py
# MIT License
#
# Copyright (c) 2026 CalvoDev
#
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
#
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
#
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.

import argparse
from pathlib import Path
from xml.etree import ElementTree as ET


NS = '{http://www.w3.org/2000/svg}'
ET.register_namespace('', NS[1:-1])
PALETTES = {
    'light': dict(paper='#fff4d8', ink='#181326', lane='#fffbed', frame='#181326',
                  cyan='#6be2e5', pink='#ff79ad', lime='#dbf578', title='#ffe050'),
    'dark': dict(paper='#201a30', ink='#fff4d8', lane='#332743', frame='#f4d9e7',
                 cyan='#53d6dd', pink='#ff80b3', lime='#cde96b', title='#ffe050'),
}


def style(source, output, description, footer):
    svg = ET.parse(source).getroot()
    p = PALETTES[svg.attrib['data-theme']]
    _, _, width, height = map(float, svg.attrib['viewBox'].split())
    svg.attrib.pop('style', None)
    svg.attrib.pop('data-animation', None)
    for old_style in svg.findall(NS + 'style'):
        svg.remove(old_style)  # No JavaScript, animation or embedded fonts.
    svg.find(NS + 'rect').set('fill', p['paper'])
    svg.find(NS + 'desc').text = description
    css = ET.Element(NS + 'style')
    css.text = f'''
      text {{ font-family: Arial, sans-serif; }}
      .c-lane {{ fill:{p['lane']}; stroke:{p['frame']}; stroke-width:1.2; }}
      .c-mask {{ fill:#181326; transform:translate(2px,3px); }}
      .c-frontend, .c-security, .c-backend {{ stroke:#181326; stroke-width:1.7; }}
      .c-frontend {{ fill:{p['cyan']}; }}
      .c-security {{ fill:{p['pink']}; }}
      .c-backend {{ fill:{p['lime']}; }}
      .t-primary {{ fill:#181326; font-size:13px; font-weight:700; }}
      .t-muted {{ fill:{p['ink']}; font-size:12px; font-weight:700; }}
      .a-default {{ fill:none; stroke:{p['ink']}; stroke-width:2; }}
      .m-default {{ fill:{p['ink']}; }}
      .semantic-sigil {{ fill:none; stroke:#181326; stroke-width:1.3; }}
      .sigil-fill {{ fill:#181326; stroke:none; }}
      #grid circle {{ fill:{p['ink']}; opacity:.15; }}
    '''
    svg.insert(0, css)
    grid = svg.find(f'.//{NS}pattern[@id="grid"]')
    grid.remove(grid.find(NS + 'path'))
    grid.attrib.update(width='7', height='7')
    ET.SubElement(grid, NS + 'circle', cx='2', cy='2', r='0.9')
    for node in svg.findall(NS + 'g'):
        for attr in ('tabindex', 'aria-label', 'aria-pressed', 'role'):
            node.attrib.pop(attr, None)
        label = node.find(NS + 'text')
        if label is not None:
            card = node.find(NS + 'rect')
            label.set('x', str(float(card.attrib['x']) + float(card.attrib['width']) / 2))
            label.set('y', str(float(card.attrib['y']) + 33))
    ET.SubElement(svg, NS + 'path', dict(d=f'M40 15H{width - 27:g}l-6 29H36z', fill=p['title'],
                                        stroke='#181326', **{'stroke-width': '2'}))
    ET.SubElement(svg, NS + 'text', dict(x='51', y='35', fill='#181326',
                                        **{'font-size': '17', 'font-weight': '900'})).text = (
        svg.find(NS + 'title').text)
    if footer:
        ET.SubElement(svg, NS + 'text', dict(x='41', y=f'{height - 15:g}', fill=p['ink'],
                                            **{'font-size': '13', 'font-weight': '700'})).text = footer
    ET.indent(svg, space='  ')
    ET.ElementTree(svg).write(output, encoding='utf-8', xml_declaration=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('raw', type=Path, help='Raw Archify output stem, without -dark.svg or -light.svg')
    parser.add_argument('final', type=Path, help='Styled output stem in an existing directory')
    parser.add_argument('--description', required=True, help='Accessible description in the diagram language')
    parser.add_argument('--footer', help='Short verified condition or result to print under the lanes')
    args = parser.parse_args()
    for theme in PALETTES:
        suffix = f'-{theme}.svg'
        style(args.raw.with_name(args.raw.name + suffix), args.final.with_name(args.final.name + suffix),
              args.description, args.footer)
