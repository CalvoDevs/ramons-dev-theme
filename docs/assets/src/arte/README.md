# Arte de Ramons-Dev

Las nueve ilustraciones de base se generaron con IA en Google Flow. No son capturas de Pi ni de Gentle Shell. Las ocho imágenes de sección se redujeron a 1200 px de ancho sin recortar y se exportaron a WebP sin metadatos. La portada, además, se rotuló y animó localmente. De las primeras ocho ilustraciones no se conserva el texto original de los prompts.

| Archivo | Técnica e idea | Texto alternativo sugerido |
| --- | --- | --- |
| [Portada animada](../../arte/portada.gif) | Collage punk de papel rasgado. El rodillo y la cresta se animaron por recortes; el nombre y el subtítulo se agregaron en SVG. | Una pantera rosa con cresta sale de un monitor antiguo. Su rodillo salpica pintura y saltan recortes al lado de las letras fijas «Ramons-Dev» y «Tema para Pi y Gentle Shell». |
| [Portada fija](../../arte/portada.webp) | Primer fotograma de la misma composición. | Una pantera rosa con cresta sostiene un rodillo que gotea al salir de un monitor antiguo. A la izquierda se lee «Ramons-Dev. Tema para Pi y Gentle Shell». |
| [Menú](../../arte/menu.webp) | Serigrafía punk: seis interruptores, uno por componente. | Un armadillo punk acciona una palanca en un panel de seis interruptores. Cuatro luces rosas están prendidas. |
| [Qué es](../../arte/que-es.webp) | Viñeta pop de semitonos: un camaleón toma los colores de la pantalla. | Un camaleón con gafas de sol se agarra al borde de una ventana con franjas ciruela y rosa. Detrás hay un estallido amarillo sobre verde menta. |
| [Qué cambia](../../arte/que-cambia.webp) | Díptico de cómic con un relámpago entre los dos estados. | A la izquierda, un búho marrón mira un monitor oscuro con los ojos a medio cerrar. A la derecha, el mismo búho, rosa y con cresta, abre los ojos ante una pantalla de bloques de colores. |
| [Paleta](../../arte/paleta.webp) | Papel en capas: la paleta como mezcla de colores, no como muestrario exacto. | Un pulpo con gorro de cocinero vierte pintura con tubos y pinceles en una sartén con ondas ciruela, rosa, perla, menta y crema. |
| [Instalación](../../arte/instalacion.webp) | Collage de adhesivos sobre damero: el cartucho representa el paquete. | Un mapache sobre patines acerca un cartucho rosa a la ranura de una computadora antigua. Lo rodean adhesivos de rayos, estrellas y patines. |
| [Cuándo usarlo](../../arte/cuando.webp) | Grabado de una sesión nocturna con la luz de la pantalla. | Un murciélago con auriculares cuelga de una lámpara articulada y mira una portátil. Una luna llena ilumina los edificios detrás de la ventana abierta. |
| [Límites](../../arte/limites.webp) | Viñeta de inspección: una lupa para el bajo contraste y una pared sin pintar para el fondo que depende del emulador. | Un topo con anteojos entrecierra un ojo y sostiene una lupa sobre marcas finas en una franja rosa. Detrás se ven una pared menta, un balde y una brocha. |
| [Créditos](../../arte/creditos.webp) | Afiche de concierto: las contribuciones comparten escenario. [NOTICE.md](../../../../NOTICE.md) distingue la base del tema de la inspiración del fork anterior. | Tres gatos tocan guitarra, cantan y tocan la batería bajo un reflector, entre cintas curvas ciruela, rosa, menta y crema. |

## Ilustración del menú

El [WebP](../../arte/menu.webp) se exportó del JPEG de Google Flow
`flow-f9131bfa-fa0a-4741-b17a-1fb0693cec32.jpg` (2720 × 1530), con FFmpeg,
escalado Lanczos a 1200 × 675 y libwebp con calidad 90.

Prompt original:

> Punk pop art screenprint illustration, wide 16:9. A mischievous punk armadillo in a studded denim vest and one fingerless glove stretches on tiptoe to flip a chunky oversized toggle switch on a giant retro wall control panel. The panel fills the right two thirds of the frame and has exactly six big toggle switches in a row; four are flipped up with glowing hot pink bulbs above them, two are down with dark bulbs. Thick cables snake along the floor toward the armadillo. Bold black ink outlines, halftone dots, slightly misregistered ink, torn paper edges. Flat cream background, palette of deep plum, hot pink, wine, mint green and pale yellow. Energetic low angle, clear silhouette, not realistic. No text, no letters, no numbers, no logos, no watermark.

## Volver a renderizar la portada

[Base WebP](portada-base.webp): copia de trabajo de la imagen de Flow a 1120 × 630, sin pérdida adicional al exportar esta copia y sin metadatos. [Rótulos SVG](portada.svg): título, guion y subtítulo sobre bandas de papel. [Composición](render.py): recorta el rodillo, la cresta y dos piezas de papel; rellena los huecos con texturas de la misma imagen. Las salpicaduras y gotas se dibujan aparte. La cámara y los rótulos quedan fijos.

El GIF es mudo y dura cinco segundos. Tras una pausa breve, el rodillo se inclina, salen pintura y recortes, y la cresta oscila en poses cortas. El segundo golpe es más chico. La escena descansa en la pose inicial antes de repetir. El WebP de portada sale del primer fotograma de la composición, antes de reducir la paleta para GIF.

Para exportar desde la raíz del repositorio, se necesitan Python 3 con Pycairo, FFmpeg con librsvg y libwebp, y las fuentes Lato o DejaVu Sans ya instaladas. Comprobá que haya al menos 2500 MiB disponibles:

```sh
free -m
scratch=$(mktemp -d -p /var/tmp)
TMPDIR="$scratch" python3 docs/assets/src/arte/render.py
```

## Diagramas

| Exportaciones | Fuente y texto alternativo sugerido |
| --- | --- |
| Del paquete a la pantalla: [claro](../../diagramas/pantalla-light.svg) · [oscuro](../../diagramas/pantalla-dark.svg) | [IR de Archify](../diagramas/pantalla.architecture.json). «package.json declara el tema y la extensión. Pi usa la paleta y los componentes elegidos; la extensión puede pedirle al emulador un fondo opcional.» |
| Dónde va cada color: [claro](../../diagramas/paleta-light.svg) · [oscuro](../../diagramas/paleta-dark.svg) | El [exportador](../diagramas/render.py) lee los roles de [Ramons-Dev.json](../../../../themes/Ramons-Dev.json). «Muestras con hexadecimales para mensajes, herramientas, fila activa, texto, bordes, acento, Markdown, búsqueda y fondo HTML. Pi invierte los colores de la coincidencia actual. El fondo en vivo lo pone la terminal.» |

Las variantes se regeneran con `python3 docs/assets/src/diagramas/render.py`. La versión clara sirve de respaldo y la oscura se puede elegir con `<source media="(prefers-color-scheme: dark)">`.
