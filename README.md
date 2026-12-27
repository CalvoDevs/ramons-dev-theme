<!-- markdownlint-configure-file {"MD013": false, "MD041": false, "MD033": {"allowed_elements": ["a", "b", "br", "div", "h1", "img", "p", "picture", "source", "sub"]}} -->
<div align="center">
  <img src="docs/assets/arte/portada.gif" width="100%" alt="Una pantera rosa con cresta sale de un monitor y salpica pintura con un rodillo al lado del nombre Ramons-Dev.">
  <br>
  <sub>Collage de IA en Google Flow, rotulado y animado por recortes. <a href="docs/assets/arte/portada.webp">Ver la portada fija</a>.</sub>
  <h1>Ramons-Dev</h1>
  <b>Tema oscuro en ciruela y rosa para Pi y Gentle Shell.</b>
  <br>
  Distinguí las herramientas que fallaron, la fila activa y la coincidencia de búsqueda actual por su color.
  <br><br>
  <a href="package.json"><img alt="Versión del paquete: 1.1.0" src="https://img.shields.io/badge/Versi%C3%B3n-1.1.0-2563eb?style=for-the-badge&amp;labelColor=050b1a"></a>
  <a href="themes/Ramons-Dev.json"><img alt="Tema en formato JSON" src="https://img.shields.io/badge/Tema-JSON-3b82f6?style=for-the-badge&amp;labelColor=050b1a"></a>
  <a href="LICENSE"><img alt="Licencia del tema: MIT" src="https://img.shields.io/badge/Licencia-MIT-22d3ee?style=for-the-badge&amp;labelColor=050b1a"></a>
  <br>
  <a href="https://discord.gg/gbRjqCsv7"><img alt="Discord de CalvoDev" src="https://img.shields.io/badge/Discord-CalvoDev-5865F2?style=for-the-badge&amp;labelColor=050b1a&amp;logo=discord&amp;logoColor=white"></a>
  <a href="https://www.youtube.com/@Calvo-Dev"><img alt="Canal de YouTube: @Calvo-Dev" src="https://img.shields.io/badge/YouTube-%40Calvo--Dev-FF0000?style=for-the-badge&amp;labelColor=050b1a&amp;logo=youtube&amp;logoColor=white"></a>
  <a href="https://wiki.rdktech.us/"><img alt="Wiki pública de CalvoDev" src="https://img.shields.io/badge/Wiki-CalvoDev-22d3ee?style=for-the-badge&amp;labelColor=050b1a&amp;logo=readthedocs&amp;logoColor=white"></a>
  <br><br>
  <a href="#qué-cambia"><b>Mirá el cambio</b></a> ·
  <a href="#instalación">Instalación</a> ·
  <a href="#cómo-usarlo">Elegí el tema</a>
</div>

---

> [!IMPORTANT]
> Si `/settings` → **Theme** abre **Automatic Theme**, la lista está un nivel
> más adentro. [Cómo elegir Ramons-Dev en los dos modos](#cómo-usarlo).

<p align="center">
  <a href="#qué-es">Qué es</a> · <a href="#qué-cambia">Qué cambia</a> ·
  <a href="#cómo-funciona">Cómo funciona</a> · <a href="#paleta-y-contraste">Paleta y contraste</a> ·
  <a href="#cuándo-usarlo">Cuándo usarlo</a> · <a href="#cómo-usarlo">Cómo usarlo</a> ·
  <a href="#límites-y-solución-de-problemas">Límites y solución de problemas</a> ·
  <a href="#instalación">Instalación</a> · <a href="#qué-incluye">Qué incluye</a> ·
  <a href="#créditos">Créditos</a> · <a href="#licencia">Licencia</a>
</p>

**Instalación rápida.** Copiá el comando del programa que usás:

```sh
# Gentle Shell
gentle-shell install git:github.com/CalvoDevs/ramons-dev-theme
# Pi
pi install git:github.com/CalvoDevs/ramons-dev-theme
```

Después, [elegí Ramons-Dev en tu sesión](#cómo-usarlo).

## Qué es

Ramons-Dev cambia los colores de la interfaz de Pi en la terminal y de sus
exportaciones HTML. Si usás Pi desde Gentle Shell, el tema también se carga
ahí. CalvoDev reconstruyó su paleta a partir de Gentleman-Cute y de los colores
que conservaba del fork original.

<p align="center">
  <img src="docs/assets/arte/que-es.webp" width="540" alt="Un camaleón con anteojos de sol se aferra a una ventana de franjas ciruela y rosa sobre un fondo menta.">
  <br><sub>Ilustración de Google Flow. El camaleón toma los colores de la ventana; la interfaz real está abajo.</sub>
</p>

## Qué cambia

Tus mensajes quedan sobre ciruela y las herramientas sobre un fondo más
oscuro. En 1.1.0, las coincidencias de búsqueda tienen un relleno propio:
rosa oscuro para las demás y perla para la actual. En 1.0.0, el relleno de la
actual se confundía con el fondo de la terminal de la demo.

<p align="center">
  <a href="docs/assets/capturas/theme-switch.gif"><img src="docs/assets/capturas/theme-switch.gif" width="700" alt="En la terminal de Pi se abre /settings, se filtra por theme, se elige Ramons-Dev y las tarjetas toman los nuevos colores."></a>
  <br><sub>Demo muda de 9,6 s, armada con siete estados de Pi. Mirá el fondo de las tarjetas al cerrar el selector.</sub>
</p>

### Antes y después

<p align="center">
  <img src="docs/assets/arte/que-cambia.webp" width="540" alt="Un búho frente a una pantalla oscura aparece a la derecha con cresta rosa ante una pantalla de bloques de colores.">
  <br><sub>Díptico de Google Flow. La comparación con la misma sesión de Pi es la de abajo.</sub>
</p>

<p align="center">
  <a href="docs/assets/capturas/before-after.png"><img src="docs/assets/capturas/before-after.png" width="500" alt="Tres pares de capturas, Gentleman-Cute arriba y Ramons-Dev abajo: la selección del árbol, el error de pack.mjs y dos coincidencias de linterna."></a>
  <br><sub>Mismo texto, fondo de terminal y teclas en cada par. Compará la fila activa, la tarjeta fallida y la búsqueda. Tocá la imagen para verla en tamaño original.</sub>
</p>

### Galería de Pi

Las capturas son salida de Pi 1.10.0 renderizada con sesiones inventadas. No
se ejecutaron los comandos que aparecen en las tarjetas. Podés abrir cada
imagen en tamaño original. El [manifiesto de capturas](docs/assets/src/capturas/README.md)
explica cómo repetirlas.

<p align="center">
  <a href="docs/assets/capturas/conversation.png"><img src="docs/assets/capturas/conversation.png" width="650" alt="Conversación sobre una linterna. La respuesta de Pi tiene un título Markdown, una lista y un bloque JavaScript con sintaxis coloreada."></a>
  <br><sub>Conversación. Fijate en el salto del mensaje sobre ciruela al bloque de JavaScript.</sub>
</p>

<p align="center">
  <a href="docs/assets/capturas/tools.png"><img src="docs/assets/capturas/tools.png" width="580" alt="Tres tarjetas: check.mjs con resultado, pack.mjs con error y preview.mjs sin resultado."></a>
  <br><sub>Herramientas. El error tiene fondo vino. Para distinguir una tarjeta exitosa de una pendiente, mirá si ya tiene resultado.</sub>
</p>

<p align="center">
  <a href="docs/assets/capturas/diff.png"><img src="docs/assets/capturas/diff.png" width="580" alt="Diff en el que 240 se elimina en rosa y 320 se agrega en verde menta, en la misma línea."></a>
  <br><sub>Diff. El color marca el número que cambió dentro de la línea.</sub>
</p>

<p align="center">
  <a href="docs/assets/capturas/tree.png"><img src="docs/assets/capturas/tree.png" width="650" alt="Árbol de sesión con dos ramas. La cuarta fila está seleccionada sobre una franja rosa oscura."></a>
  <br><sub>Árbol. En /tree, seguí la franja de selección hasta el mensaje de la rama del pulso simple.</sub>
</p>

<p align="center">
  <a href="docs/assets/capturas/search.png"><img src="docs/assets/capturas/search.png" width="650" alt="Dos coincidencias de linterna: la actual en negrita rosa sobre perla, la otra subrayada en perla sobre rosa oscuro."></a>
  <br><sub>Búsqueda. Al pasar a la siguiente coincidencia, Pi invierte el par de colores para mostrar cuál está activa.</sub>
</p>

## Cómo funciona

El [manifiesto](package.json) declara `./themes` en `pi.themes`. Pi carga
[Ramons-Dev.json](themes/Ramons-Dev.json) y resuelve las variables de color para
cada elemento. La propia terminal pinta el fondo principal de la vista en vivo;
`export.pageBg` solo fija el fondo de la exportación HTML.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/diagramas/pantalla-dark.svg">
    <img src="docs/assets/diagramas/pantalla-light.svg" width="640" alt="package.json declara la carpeta de temas. Pi lee Ramons-Dev.json y colorea la interfaz. El emulador pinta el fondo por separado.">
  </picture>
  <br><sub>Del paquete a la pantalla. <a href="docs/assets/src/diagramas/pantalla.architecture.json">Fuente editable de Archify</a>.</sub>
</p>

## Paleta y contraste

<p align="center">
  <img src="docs/assets/arte/paleta.webp" width="540" alt="Un pulpo con gorro de cocinero mezcla pintura ciruela, rosa, perla y menta en una sartén.">
  <br><sub>Ilustración de Google Flow. Los hexadecimales exactos salen del JSON.</sub>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/diagramas/paleta-dark.svg">
    <img src="docs/assets/diagramas/paleta-light.svg" width="640" alt="Muestras de los colores de mensajes, herramientas, selección, texto, bordes, Markdown, búsqueda y fondo HTML. La coincidencia actual invierte el rosa y el perla.">
  </picture>
  <br><sub>Mapa de los tonos principales. <a href="docs/assets/src/diagramas/render.py">Exportador del diagrama</a>.</sub>
</p>

Estos son los tonos que usa el JSON. Cada fila agrupa los roles que comparten
un hexadecimal. En el celu, deslizá la tabla para ver la última columna.

| Color | Hex | Rol | Dónde se ve |
| --- | --- | --- | --- |
| Ciruela base | `#1A1218` | `export.pageBg` | Página HTML; es también el fondo elegido para la terminal de la demo. |
| Ciruela tinta | `#100A0F` | `customMessageBg`, `export.cardBg` / `infoBg` | Mensajes personalizados y paneles HTML. |
| Ciruela de chat | `#2A1523` | `userMessageBg` | Tus mensajes. |
| Carbón | `#151316` | `toolPendingBg` / `toolSuccessBg` | Tarjetas pendientes y exitosas. |
| Vino | `#3A1722` | `toolErrorBg` | Tarjetas de herramientas fallidas. |
| Mora | `#863462` | `selectedBg` | Fila activa de `/tree` y selectores. |
| Malva oscuro | `#563040` | `border`, `scrollbarThumb` | Bordes y tirador de la barra de desplazamiento. |
| Ciruela apagada | `#2A1720` | `borderMuted`, `mdHr`, `thinkingOff` | Bordes tenues, separadores y modo sin razonamiento. |
| Perla | `#F6EFF3` | `text`, `searchMatchText` y roles de texto | Conversación, salida de herramientas y búsqueda. |
| Malva gris | `#B39AA7` | `muted`, entre otros | Contexto del diff, comentarios de código y citas. |
| Malva tenue | `#9A858F` | `dim`, `thinkingMinimal` | Conectores del árbol y estado de razonamiento mínimo. |
| Rosa encendido | `#FFB1DD` | `accent`, `borderAccent`, `thinkingMax` | Acentos del selector y borde enfocado. |
| Rosa chicle | `#F095C8` | `mdLink`, `mdListBullet`, `syntaxKeyword`, `thinkingXhigh` | Enlaces, viñetas y palabras clave. |
| Rosa de cita | `#C96AA2` | `mdQuoteBorder` | Borde de las citas Markdown. |
| Rosa de búsqueda | `#B3486B` | `searchMatchBg` | Fondo de las coincidencias no activas; texto de la actual. |
| Rosa viejo | `#D7A0B8` | `thinkingText`, `thinkingHigh` | Bloque de razonamiento y borde del nivel alto. |
| Champán | `#E0C27A` | `toolTitle`, `mdHeading`, `mdCode`, entre otros | Títulos, código en línea y borde del modo Bash. |
| Verde menta | `#B4E7C7` | `success`, `toolDiffAdded`, `syntaxString` | Éxito, agregados del diff y cadenas. |
| Rosa de borrado | `#FF718F` | `toolDiffRemoved` | Borrados del diff. |
| Salmón | `#FFB2A6` | `error` | Texto de error. |
| Ámbar | `#F2BB6D` | `warning` | Advertencias. |
| Durazno | `#F2B86D` | `syntaxNumber` | Números en el código. |
| Azul pastel | `#A9C7EE` | `syntaxFunction`, `thinkingMedium` | Funciones y borde del nivel medio. |
| Celeste | `#C4DAF6` | `syntaxOperator` | Operadores en el código. |

`vars.pearl` (`#D2CBD0`) y `vars.bgPanel` (`#100A0F`) están definidos, pero
ningún rol los referencia. `#100A0F` sí se usa a través de otras variables.

En la búsqueda, el par rosa oscuro y perla da **4,58:1** en ambos sentidos.
Como rellenos sobre `#1A1218`, dan **3,55:1** y **16,23:1**, respectivamente.
Las [pruebas de contraste](test/theme.test.mjs) exigen al menos 4,5:1 para los
pares de texto que cubren; los rótulos atenuados de la fila activa quedan
[fuera de ese umbral](#límites-y-solución-de-problemas).

## Cuándo usarlo

Si revisás cambios en una terminal oscura, el diff separa agregados y borrados
y las tarjetas fallidas tienen un fondo distinto. Si alternás entre fondos
claros y oscuros, podés reservar Ramons-Dev para **Dark theme** y dejar
`system` en **Light theme**. Si querés que Pi tome toda la paleta del emulador,
usá `system` en vez de este tema.

<p align="center">
  <img src="docs/assets/arte/cuando.webp" width="540" alt="Un murciélago con auriculares cuelga de una lámpara frente a una portátil, con la luna detrás de la ventana.">
  <br><sub>Ilustración de Google Flow para la sesión nocturna: el tema está pensado para un fondo oscuro.</sub>
</p>

## Cómo usarlo

Después de [instalar el paquete](#instalación), abrí Pi o Gentle Shell con el
mismo perfil. Si la sesión ya estaba abierta, corré `/reload` o volvé a
abrirla. Entrá en `/settings` → **Theme** y fijate qué menú aparece:

- **Lista de temas:** elegí **Ramons-Dev** y confirmá con Enter. Al volver a la
  lista, el nombre queda marcado con `✓`.
- **Automatic Theme**, si querés un tema fijo: elegí **Change mode**. En la
  lista que se abre, seleccioná **Ramons-Dev** y confirmá con Enter.
- **Automatic Theme**, si querés conservar el modo automático: elegí
  **Ramons-Dev** dentro de **Light theme** y de **Dark theme**, y después
  guardá con **Apply**. Si solo lo querés de noche, cambialo en **Dark theme**
  y conservá tu tema claro.

<p align="center">
  <a href="docs/assets/capturas/theme-selector.png"><img src="docs/assets/capturas/theme-selector.png" width="494" alt="Lista de temas de Pi con una flecha y un tilde junto a Ramons-Dev, debajo de system, automatic, dark y light."></a>
  <br><sub>Selector en modo fijo, renderizado después de guardar la elección. En modo automático, los temas están dentro de Light theme y Dark theme.</sub>
</p>

### Probarlo desde una copia local

Con Pi instalado, parate en la raíz de una copia del repo y cargá el JSON
para una sola ejecución, sin registrar el paquete y sin guardar sesión:

```sh
pi --offline --no-session \
  --no-extensions --no-mcp --no-themes \
  --theme themes/Ramons-Dev.json \
  --use-theme Ramons-Dev
```

Pi debería abrir con los acentos rosa de Ramons-Dev y mostrarlo activo si
consultás `/settings` → **Theme**. Para esta prueba no hace falta enviarle
un mensaje al modelo ni volver a elegir el tema en el menú.

## Límites y solución de problemas

<p align="center">
  <img src="docs/assets/arte/limites.webp" width="540" alt="Un topo con anteojos mira unas marcas finas sobre una franja rosa con una lupa. Detrás hay una pared menta y un balde de pintura.">
  <br><sub>Ilustración de Google Flow. En Pi, el detalle que más se pierde es el texto tenue de la fila activa.</sub>
</p>

- **No aparece en `/settings`.** Si dice **Automatic Theme**, abrí **Light
  theme** o **Dark theme**, o pasá a la lista fija con **Change mode**. Si
  falta en las listas, corré `/reload` o reabrí la sesión. Confirmá con
  `pi list` o `gentle-shell list` que el paquete figure en el mismo perfil.
- **El fondo no coincide con la demo.** Para reproducirlo, configurá en el
  emulador el fondo `#1A1218` y el texto predeterminado `#F6EFF3`. Con 256
  colores, Pi aproxima la paleta. La detección de apariencia clara u oscura
  también depende del emulador.
- **Cuesta leer la fila activa.** Sobre `#863462`, `muted` da **3,02:1** y
  `dim`, **2,28:1**. Si esos rótulos te resultan difíciles de leer, usá otro
  tema o ajustá la paleta en tu copia.

El paquete no cambia fuentes ni atajos. Tampoco trae una variante clara.

## Instalación

<p align="center">
  <img src="docs/assets/arte/instalacion.webp" width="540" alt="Un mapache sobre patines acerca un cartucho rosa a una computadora antigua, entre adhesivos de estrellas y rayos.">
  <br><sub>Ilustración de Google Flow. El cartucho representa el paquete que carga Pi.</sub>
</p>

### Requisitos

Tené instalado Pi o el ejecutable `gentle-shell`. Para instalar desde GitHub
necesitás Git y acceso al repositorio. Para ver los colores exactos, usá una
terminal con color de 24 bits (*truecolor*). El tema no necesita cuenta ni
clave de proveedor.

### Manual

Si arrancás con `pi`, incluso si cargás Gentle Shell como paquete, usá:

```sh
pi install git:github.com/CalvoDevs/ramons-dev-theme
```

Si arrancás con el ejecutable `gentle-shell`, usá:

```sh
gentle-shell install git:github.com/CalvoDevs/ramons-dev-theme
```

Si arrancás Gentle Shell con `--link` o `--home`, poné el mismo selector
antes de `install` (y antes de `list`, `update` o `remove`). Comprobá que la
fuente aparezca en `pi list` o `gentle-shell list`. Volvé a abrir el programa,
o corré `/reload` en la sesión abierta, y [elegí el tema](#cómo-usarlo).

### Actualizar o quitar el paquete

Para actualizar solo Ramons-Dev, usá `update` con la misma fuente:

```sh
# Pi
pi update git:github.com/CalvoDevs/ramons-dev-theme
# Gentle Shell
gentle-shell update git:github.com/CalvoDevs/ramons-dev-theme
```

Si tu sesión seguía abierta, recargala para que lea el JSON nuevo. Para
quitar el paquete, elegí antes otro tema en `/settings`. En modo automático,
cambialo en cada entrada donde lo hayas puesto. Después usá `remove`:

```sh
# Pi
pi remove git:github.com/CalvoDevs/ramons-dev-theme
# Gentle Shell
gentle-shell remove git:github.com/CalvoDevs/ramons-dev-theme
```

### Con un asistente de IA

```text
Ayudame a instalar Ramons-Dev desde
GitHub: CalvoDevs/ramons-dev-theme.

Preguntame si uso pi o gentle-shell
y si arranco con --link o --home.
Mostrame el comando y el perfil.
Pedime permiso antes de conectarte
a la red o de instalar el paquete.
Si te autorizo, corré solo install
y list en ese mismo perfil.

No uses sudo ni cuentas ni claves.
No instales dependencias ni edites
archivos a mano. Si falta algo,
frená y avisame. Explicame cómo
recargar y elegir el tema, sin
cambiarlo ni cerrar mi sesión.
```

## Qué incluye

El paquete declara un [tema JSON](themes/Ramons-Dev.json) y no trae
extensiones. En el repo quedan también las [pruebas](test/theme.test.mjs),
los [avisos de atribución](NOTICE.md) y las fuentes de las imágenes.

<p align="center">
  <a href="docs/assets/capturas/thinking.png"><img src="docs/assets/capturas/thinking.png" width="650" alt="Bloque de razonamiento rosa y en cursiva seguido por una respuesta en color perla."></a>
  <br><sub>El bloque rosa usa thinkingText. El razonamiento y la respuesta de la captura fueron escritos para la demo.</sub>
</p>

### Cambiar un color en tu fork

En `themes/Ramons-Dev.json`, cambiá esta línea dentro de `vars` para aclarar
el bloque de razonamiento sin tocar el texto principal:

```diff
-    "softRose": "#D7A0B8",
+    "softRose": "#E5AEC8",
```

`thinkingText` y `thinkingHigh` comparten esa variable: también cambia el
borde del nivel alto. Si querés cambiar solo el bloque, editá `thinkingText`
en `colors` y dejá `softRose` como estaba. Si vas a cargar tu fork junto al
original, renombrá el archivo y su campo `name` para que no choquen en el
selector. [Probá el JSON local](#probarlo-desde-una-copia-local) con ese nombre
si lo cambiaste. Si renombrás el archivo, actualizá también la ruta en el test.

### Correr las pruebas

Desde la raíz del repo, con Node.js. `PI_CODING_AGENT_PACKAGE_DIR` tiene que
apuntar a la raíz del paquete de Pi instalado, la que contiene `dist/`, no al
perfil de usuario:

```sh
PI_CODING_AGENT_PACKAGE_DIR=/ruta/a/pi \
  node --test
```

Sin esa variable se omite la prueba que carga el tema con Pi. Si cambiás un
hexadecimal que la suite fija como parte de la paleta original, actualizá ese
valor esperado en tu fork; conservá las comprobaciones de contraste.

El 26 de diciembre de 2026, en Linux con Pi 1.10.0, pasaron las ocho pruebas
con el cargador real y se comprobó el selector con sesiones de ejemplo sin
proveedor. Las capturas no prueban descargas, actualizaciones ni retiros del
paquete. La instalación con el ejecutable `gentle-shell` se confirmó aparte.

## Créditos

<p align="center">
  <img src="docs/assets/arte/creditos.webp" width="540" alt="Tres gatos tocan guitarra, cantan y tocan la batería bajo un reflector, entre cintas ciruela, rosa, menta y crema.">
  <br><sub>Afiche de Google Flow para los créditos de la reconstrucción.</sub>
</p>

[CalvoDev](https://github.com/CalvoDevs) reconstruyó Ramons-Dev sobre
`Gentleman-Cute.json` de `gentle-pi`, de
[Gentle Shell (Gentleman Programming)](https://github.com/Gentleman-Programming/gentle-shell).
Se conserva el aviso MIT de Mario Zechner. El fork anterior se inspiró en
[pi-cinlodev-cute](https://github.com/CinloDev/pi-cinlodev-cute), de Cintia
Losada; esta reconstrucción no reutiliza archivos ni código de ese proyecto.
[NOTICE.md](NOTICE.md) detalla ambas atribuciones.

El [inventario de arte](docs/assets/src/arte/README.md) distingue las
ilustraciones de Google Flow, la animación de portada y los diagramas. El
[manifiesto de capturas](docs/assets/src/capturas/README.md) describe los datos
inventados y el render de la salida real de Pi con Cairo/Pango.

## Licencia

El tema se distribuye bajo [MIT](LICENSE) con los avisos de
[NOTICE.md](NOTICE.md). La procedencia de las imágenes está documentada en
[Créditos](#créditos).
