# Manifiesto de capturas de Pi

Las ocho imágenes y el GIF muestran la salida real de **Pi 1.10.0** en pantalla completa, con sesiones inventadas sobre una linterna. Pi dibujó la interfaz en un servidor tmux aislado y Cairo/Pango convirtió la salida ANSI de 24 bits en imágenes. No son capturas del escritorio ni maquetas. Los encabezados, la leyenda de las herramientas y los pasos del GIF son rótulos agregados. El contenido inventado está en español rioplatense; los comandos, los identificadores del código y la interfaz de Pi se conservaron tal como salen en la terminal.

Ramons-Dev se cargó directamente de [`themes/Ramons-Dev.json`](../../../../themes/Ramons-Dev.json). Para Gentleman-Cute se usó el JSON sin modificaciones de [Gentle Shell en `6fb2e2fc6`](https://github.com/Gentleman-Programming/gentle-shell/blob/6fb2e2fc6cd2b2bb79404135a86e66a3ec707ad7/themes/Gentleman-Cute.json) (SHA-256: `2f5da2b8fa21abf99dd0774e35c8369af4e57cca7bb2a3016870f756322d97a2`). Los dos pasan por el mismo render: texto predeterminado `#F6EFF3`, fondo de terminal `#1A1218` y DejaVu Sans Mono de 36 px en celdas de 22 × 44 px. Los trazos de recuadro llegan hasta el borde de cada celda para que las uniones no queden cortadas.

| Archivo | Píxeles · bytes | Qué muestra y cómo se hizo con Pi 1.10.0 |
|---|---:|---|
| [`conversation.png`](../../capturas/conversation.png) | 1022 × 980 · 89170 | **Salida de terminal renderizada.** Pi abrió la sesión de prueba `chat` con `--session`. La respuesta tiene un título Markdown, código en línea, un bloque de JavaScript con sintaxis coloreada y una lista de dos elementos. |
| [`tools.png`](../../capturas/tools.png) | 934 × 1044 · 57262 | **Salida de terminal renderizada.** Pi mostró tres llamadas `bash` de la sesión `tools`: `check.mjs` tiene un resultado exitoso guardado, `pack.mjs` tiene un error guardado y `preview.mjs` queda pendiente porque no hay un resultado asociado. No se ejecutó ninguno de esos comandos. |
| [`diff.png`](../../capturas/diff.png) | 780 × 672 · 44155 | **Salida de terminal renderizada.** Pi mostró el `details.diff` de un resultado guardado de su herramienta `edit`. En la línea 2, `240` cambia a `320`, con resaltado rosa y verde menta dentro de la línea. Pi no editó ningún archivo. |
| [`tree.png`](../../capturas/tree.png) | 1044 × 892 · 94535 | **Salida de terminal renderizada.** `/tree` abrió la sesión de prueba `tree`, con dos ramas. Pi seleccionó el último mensaje de la rama del pulso simple: la cuarta fila de seis. |
| [`search.png`](../../capturas/search.png) | 934 × 540 · 40395 | **Salida de terminal renderizada.** En la sesión `search`, `Ctrl+F` abrió la búsqueda en el historial. El atajo se configuró solo en el perfil temporal. `linterna` aparece dos veces: la coincidencia actual se ve en rosa oscuro y negrita sobre fondo perla; la otra, en perla y subrayada sobre fondo rosa oscuro. |
| [`thinking.png`](../../capturas/thinking.png) | 1022 × 496 · 49669 | **Salida de terminal renderizada.** Pi abrió la sesión `thinking`: el bloque `thinking` se ve en rosa y cursiva, seguido por la respuesta en color perla. Los dos textos fueron escritos para la demo, no generados por un modelo. |
| [`theme-selector.png`](../../capturas/theme-selector.png) | 494 × 364 · 23050 | **Salida de terminal renderizada.** Se volvió a abrir `/settings` → **Theme** después de guardar Ramons-Dev. El recorte muestra los nombres de las opciones, con una flecha y un tilde junto a Ramons-Dev. |
| [`before-after.png`](../../capturas/before-after.png) | 1044 × 2008 · 177293 | **Salida de terminal renderizada.** Tres pares apilados, primero Gentleman-Cute y después Ramons-Dev: la fila activa de `/tree`, la tarjeta fallida de `pack.mjs` y las coincidencias de `linterna`. Cada par salió de dos ejecuciones con distinta selección de tema, pero con la misma sesión, el mismo ancho de terminal y las mismas teclas. El render comprueba que el texto de cada par sea idéntico y el estilo difiera. |
| [`theme-switch.gif`](../../capturas/theme-switch.gif) | 1000 × 804 · 338934 | **Salida de terminal renderizada.** Siete estados de una sola interacción en la misma sesión `tools`: escribir `/settings`, filtrar por `theme`, abrir la lista, previsualizar Ramons-Dev, confirmar y cerrar el menú. FFmpeg armó un bucle silencioso de **9,6 s** con **1,4 s** para el estado final. Los recortes, rótulos y pausas se editaron; no es una grabación en tiempo real. |

## Cómo repetir la captura

- [`fixtures.py`](fixtures.py) genera las seis sesiones inventadas en JSONL v3, con los resultados de herramienta y el bloque de razonamiento.
- [`capture.py`](capture.py) manda teclas a Pi 1.10.0 dentro de un servidor dedicado de tmux 3.5a, guarda la salida ANSI y comprueba que Ramons-Dev se haya guardado en el perfil temporal antes de cerrar el servidor. El perfil no contiene credenciales de usuario. Una entrada de catálogo ficticia evita el aviso de configuración de proveedor: Pi se ejecuta sin conexión y no envía consultas a ningún modelo.
- [`render.py`](render.py) recorta la salida, genera PNG en RGB y escribe la secuencia de imágenes del GIF y sus tiempos. Usa los módulos instalados de Cairo y GI/Pango para Python; no hace falta un navegador.

Desde la raíz del repositorio, asigná a `GENTLEMAN_CUTE` la ruta a una copia local del JSON indicado arriba. La salida ANSI sin recortar incluye la ruta de trabajo temporal en el pie de Pi y no forma parte de los archivos del repositorio. Los recortes dejan afuera ese pie y, en el GIF, las filas vacías sobre el editor y la columna de ayuda truncada de `system` y `automatic`. No se retocaron píxeles ni se modificó la salida ANSI a mano.

```sh
scratch=$(mktemp -d -p /var/tmp ramons-capturas.XXXXXXXX)
export TMPDIR="$scratch"
export PYTHONDONTWRITEBYTECODE=1
python3 docs/assets/src/capturas/capture.py "$scratch" "$GENTLEMAN_CUTE"
python3 docs/assets/src/capturas/render.py "$scratch" docs/assets/capturas
free -m
# Ejecutá FFmpeg solo si hay al menos 2500 MB disponibles.
ffmpeg -v error -y -threads 2 -f concat -safe 1 -i "$scratch/gif/steps.ffconcat" \
  -filter_complex_threads 1 \
  -filter_complex 'fps=10,scale=1000:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=160:stats_mode=full[p];[b][p]paletteuse=dither=none' \
  -t 9.6 -loop 0 -map_metadata -1 docs/assets/capturas/theme-switch.gif
```

Se revisaron las ocho imágenes y los siete estados del GIF a tamaño original y a 390 px de ancho. `oxipng` no estaba instalado; los PNG son las imágenes sin pérdida de Cairo.

## Qué se ve en la paleta

- En Ramons-Dev, la fila activa usa `#863462`. El conector junto a la flecha de `tree.png` usa `dim` (`#9A858F`) y tiene un contraste de **2,28:1**. El color `muted` (`#B39AA7`) sobre la misma fila da **3,02:1**. Los dos quedan por debajo de 4,5:1.
- `toolPendingBg` y `toolSuccessBg` dan el mismo `#151316`, tanto en el tema como en la salida ANSI. En `tools.png`, el fondo no alcanza para distinguir la tarjeta pendiente de la exitosa: la diferencia está en el resultado visible.
- Pi 1.10.0 invierte `searchMatchBg` y `searchMatchText` para marcar la coincidencia actual. Antes, el fondo invertido era `#1A1218`, igual al de la terminal. Ahora el par `#B3486B` y `#F6EFF3` da **4,58:1** en ambos sentidos; sus colores contrastan **3,55:1** y **16,23:1**, respectivamente, con el fondo de la terminal. El GIF no muestra la búsqueda y sus siete imágenes fuente no cambiaron.
- El color de selección `#241822` del registro anterior de S4 no está en el JSON actual. Pi usa `selectedBg` para la fila activa, aparte de los colores de búsqueda.
