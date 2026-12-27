# Arte de Ramons-Dev

Las ilustraciones se generaron con IA en Google Flow. No son capturas de Pi
ni de Gentle Shell. Las once imágenes de sección se redujeron a 1200 px de
ancho sin recortar y se exportaron a WebP sin metadatos. La portada se rotuló
y animó localmente. De la base de portada y de siete ilustraciones de
sección no se conservan el prompt ni el ID del trabajo.

| Archivo | Técnica e idea | Texto alternativo sugerido |
| --- | --- | --- |
| [Portada animada](../../arte/portada.gif) | Collage punk de papel rasgado. El rodillo y la cresta se animaron por recortes; el nombre y el subtítulo se agregaron en SVG. | Una pantera rosa con cresta sale de un monitor antiguo y salpica pintura. El título fijo está a la izquierda y el logo circular de CalvoDev, a la derecha. |
| [Portada fija](../../arte/portada.webp) | Primer fotograma de la misma composición. | Una pantera rosa con cresta sostiene un rodillo al salir de un monitor antiguo, entre el título Ramons-Dev y el logo circular de CalvoDev. |
| [Menú](../../arte/menu.webp) | Serigrafía punk: seis interruptores, uno por componente. | Un armadillo punk acciona una palanca en un panel de seis interruptores. Cuatro luces rosas están prendidas. |
| [Qué es](../../arte/que-es.webp) | Viñeta pop de semitonos: un camaleón toma los colores de la pantalla. | Un camaleón con gafas de sol se agarra al borde de una ventana con franjas ciruela y rosa. Detrás hay un estallido amarillo sobre verde menta. |
| [Qué cambia](../../arte/que-cambia.webp) | Díptico de cómic con un relámpago entre los dos estados. | A la izquierda, un búho marrón mira un monitor oscuro con los ojos a medio cerrar. A la derecha, el mismo búho, rosa y con cresta, abre los ojos ante una pantalla de bloques de colores. |
| [Paleta](../../arte/paleta.webp) | Papel en capas: la paleta como mezcla de colores, no como muestrario exacto. | Un pulpo con gorro de cocinero vierte pintura con tubos y pinceles en una sartén con ondas ciruela, rosa, perla, menta y crema. |
| [Instalación](../../arte/instalacion.webp) | Collage de adhesivos sobre damero: el cartucho representa el paquete. | Un mapache sobre patines acerca un cartucho rosa a la ranura de una computadora antigua. Lo rodean adhesivos de rayos, estrellas y patines. |
| [Cuándo usarlo](../../arte/cuando.webp) | Grabado de una sesión nocturna con la luz de la pantalla. | Un murciélago con auriculares cuelga de una lámpara articulada y mira una portátil. Una luna llena ilumina los edificios detrás de la ventana abierta. |
| [Límites](../../arte/limites.webp) | Viñeta de inspección: una lupa para el bajo contraste y una pared sin pintar para el fondo que depende del emulador. | Un topo con anteojos entrecierra un ojo y sostiene una lupa sobre marcas finas en una franja rosa. Detrás se ven una pared menta, un balde y una brocha. |
| [Créditos](../../arte/creditos.webp) | Afiche de concierto: las contribuciones comparten escenario. [NOTICE.md](../../../../NOTICE.md) distingue la base del tema de la inspiración del fork anterior. | Tres gatos tocan guitarra, cantan y tocan la batería bajo un reflector, entre cintas curvas ciruela, rosa, menta y crema. |

<!-- markdownlint-disable MD013 -->

## Ilustración del menú

El [WebP](../../arte/menu.webp) se exportó del JPEG de Google Flow
`flow-f9131bfa-fa0a-4741-b17a-1fb0693cec32.jpg` (2720 × 1530), con FFmpeg,
escalado Lanczos a 1200 × 675 y libwebp con calidad 90.

Prompt original:

> Punk pop art screenprint illustration, wide 16:9. A mischievous punk armadillo in a studded denim vest and one fingerless glove stretches on tiptoe to flip a chunky oversized toggle switch on a giant retro wall control panel. The panel fills the right two thirds of the frame and has exactly six big toggle switches in a row; four are flipped up with glowing hot pink bulbs above them, two are down with dark bulbs. Thick cables snake along the floor toward the armadillo. Bold black ink outlines, halftone dots, slightly misregistered ink, torn paper edges. Flat cream background, palette of deep plum, hot pink, wine, mint green and pale yellow. Energetic low angle, clear silhouette, not realistic. No text, no letters, no numbers, no logos, no watermark.

## Ilustraciones de las secciones nuevas

Los tres JPEG de Google Flow (2720 × 1530) se exportaron a WebP (1200 × 676) con escalado Lanczos y libwebp con calidad 90, sin recortes ni retoques. Para repetir la exportación, poné la ruta del JPEG en `entrada` y la del WebP en `salida`:

```sh
free -m
scratch=$(mktemp -d -p /var/tmp)
TMPDIR="$scratch" ffmpeg -nostdin -v error -threads 1 -filter_threads 1 \
  -i "$entrada" -vf 'scale=1200:-2:flags=lanczos' -map_metadata -1 \
  -frames:v 1 -c:v libwebp -preset picture -quality 90 "$salida"
```

### Cómo funciona

- Trabajo de Google Flow: `b55e6326-a98f-4ddf-b820-9a3c0c8b7424`.
- Original: `flow-b55e6326-a98f-4ddf-b820-9a3c0c8b7424.jpg`. Salida: [`como-funciona.webp`](../../arte/como-funciona.webp).

> Layered paper cut-out illustration, wide 16:9. A focused gecko in a stagehand beanie pulls ropes backstage in a tiny theater, lowering three painted scenery panels of plain color blocks onto a stage shaped like a blank computer screen. Side view, visible paper shadows and cut edges. Color palette of deep plum, hot pink, wine, mint green and cream. Not realistic. No text, no letters, no numbers, no logos, no watermark.

### Cómo usarlo

- Trabajo de Google Flow: `059105af-aae8-4aab-8b25-7a28f9f18003`.
- Original: `flow-059105af-aae8-4aab-8b25-7a28f9f18003.jpg`. Salida: [`como-usarlo.webp`](../../arte/como-usarlo.webp).

> Risograph comic panel illustration, wide 16:9. A punk poodle with a pink mohawk leans over a jukebox and presses one big glowing button; ribbons of color burst from the speaker and repaint half of the diner behind it. Dutch angle, grainy ink, halftone shading. Color palette of deep plum, hot pink, wine, mint green and cream. Not realistic. No text, no letters, no numbers, no logos, no watermark.

### Qué incluye

- Trabajo de Google Flow: `81133883-1882-403c-8d28-853574e0f5bf`.
- Original: `flow-81133883-1882-403c-8d28-853574e0f5bf.jpg`. Salida: [`que-incluye.webp`](../../arte/que-incluye.webp).

> Sticker sheet flat lay illustration, wide 16:9, seen from directly above. A tiny mole mechanic sits inside an open tin toolbox and holds up a paint roller; around it lie a picture frame, a small dial, a stack of blank cards, a brush and a paint pot, each with a thick white sticker border on a mint checkered cloth. Color palette of deep plum, hot pink, wine, mint green and cream. Not realistic. No text, no letters, no numbers, no logos, no watermark.

<!-- markdownlint-enable MD013 -->

## Volver a renderizar la portada

La [base WebP](portada-base.webp) es una copia de trabajo de la imagen de Flow
(1120 × 630), exportada sin pérdida adicional ni metadatos. Los
[rótulos SVG](portada.svg) ponen el título, el guion y el subtítulo sobre
bandas de papel. La [composición](render.py) recorta el rodillo, la cresta y
dos piezas de papel, y rellena los huecos con texturas de la misma imagen.
Las salpicaduras y gotas se dibujan aparte. La cámara y los rótulos quedan
fijos.

La portada mide 1440 × 630. A la derecha, recortes de la base prolongan
el papel ciruela y crema, la trama de puntos y las manchas de tinta. El
[logo provisto por CalvoDev](../../../brand/calvodev-logo.png) queda fijo,
sin recolorear, sobre un recorte de papel oscuro.
CalvoDev también proveyó el
[cartel de bienvenida](../../../brand/calvodev-community.jpg) para Comunidad.
Son piezas de marca, ajenas a la licencia MIT del código.

El GIF es mudo y dura cinco segundos. Tras una pausa breve, el rodillo se
inclina, salen pintura y recortes, y la cresta oscila en poses cortas. El
segundo golpe es más chico. La escena descansa en la pose inicial antes de
repetir. El WebP de portada sale del primer fotograma de la composición,
antes de reducir la paleta para GIF.

Para exportar desde la raíz del repositorio, necesitás Python 3 con Pycairo,
FFmpeg con librsvg y libwebp, y las fuentes Lato o DejaVu Sans ya instaladas.
Comprobá que haya al menos 2500 MiB disponibles:

```sh
free -m
scratch=$(mktemp -d -p /var/tmp)
TMPDIR="$scratch" python3 docs/assets/src/arte/render.py
```

## Diagramas

| Exportaciones | Fuente y texto alternativo sugerido |
| --- | --- |
| Del paquete a la pantalla: [claro](../../diagramas/pantalla-light.svg) · [oscuro](../../diagramas/pantalla-dark.svg) | [Flujo de Archify](../diagramas/pantalla.workflow.json) con el [estilo de Creative-stack](../diagramas/estilo-flujo.py). Muestra cómo [Pi carga el paquete](../../../../package.json) y cómo la [extensión](../../../../extensions/ramons-dev.ts) aplica la selección. Los casos de fondo y recarga se explican en el README. |
| Dónde va cada color: [claro](../../diagramas/paleta-light.svg) · [oscuro](../../diagramas/paleta-dark.svg) | El [exportador](../diagramas/render.py) lee los roles de [Ramons-Dev.json](../../../../themes/Ramons-Dev.json). «Muestras con hexadecimales para mensajes, herramientas, fila activa, texto, bordes, acento, Markdown, búsqueda y fondo HTML. Pi invierte los colores de la coincidencia actual. El fondo en vivo lo pone la terminal.» |

Regenerá el mapa con `python3 -B docs/assets/src/diagramas/render.py`.
Para el flujo, con Post-GitHub y Archify ya instalados, corré estos comandos
desde la raíz del repo:

```sh
free -m
scratch=$(mktemp -d -p /var/tmp)
skill_dir="$HOME/.agents/skills/github-post"
TMPDIR="$scratch" python3 -B "$skill_dir/scripts/diagram.py" \
  docs/assets/src/diagramas/pantalla.workflow.json "$scratch/pantalla" \
  --archify-dir "$HOME/.agents/skills/archify"
TMPDIR="$scratch" python3 -B docs/assets/src/diagramas/estilo-flujo.py \
  "$scratch/pantalla" docs/assets/diagramas/pantalla \
  --description 'Pi carga el paquete. Abrí /ramons-dev, marcá los componentes y'\
' guardá con Enter para aplicarlos a la vista interactiva. Esc cierra sin'\
' aplicar cambios.' \
  --footer 'Esc cierra sin aplicar cambios.'
```

La versión clara sirve de respaldo; el README usa
`<source media="(prefers-color-scheme: dark)">` para la oscura.
