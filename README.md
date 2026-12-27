<!-- markdownlint-configure-file {"MD013": false, "MD041": false, "MD033": {"allowed_elements": ["a", "b", "br", "div", "h1", "h2", "img", "p", "picture", "source", "sub"]}} -->
<div align="center">
  <img src="docs/assets/arte/portada.gif" width="100%" alt="Una pantera rosa con cresta sale de un monitor y salpica pintura con un rodillo. El título Ramons-Dev está a la izquierda y el logo circular de CalvoDev, a la derecha.">
  <br>
  <sub>Collage de IA en Google Flow, rotulado y animado por recortes, con el logo de CalvoDev. <a href="docs/assets/arte/portada.webp">Ver la portada fija</a>.</sub>
  <a name="ramons-dev"></a>
  <h1 align="center">Ramons-Dev</h1>
  <b>Tema ciruela y menú de componentes para Pi y Gentle Shell.</b>
  <br>
  Elegí si querés la paleta, los marcos, el fondo ciruela o los extras, desde /ramons-dev.
  <br><br>
  <a href="package.json"><img alt="Versión del paquete: 1.2.0" src="https://img.shields.io/badge/Versi%C3%B3n-1.2.0-2563eb?style=for-the-badge&amp;labelColor=050b1a"></a>
  <a href="#menú-de-componentes"><img alt="Menú de componentes: /ramons-dev" src="https://img.shields.io/badge/Men%C3%BA-%2Framons--dev-3b82f6?style=for-the-badge&amp;labelColor=050b1a"></a>
  <a href="LICENSE"><img alt="Licencia del paquete: MIT" src="https://img.shields.io/badge/Licencia-MIT-22d3ee?style=for-the-badge&amp;labelColor=050b1a"></a>
  <br>
  <a href="https://discord.gg/gbRjqCsv7"><img alt="Discord de CalvoDev" src="https://img.shields.io/badge/Discord-CalvoDev-5865F2?style=for-the-badge&amp;labelColor=050b1a&amp;logo=discord&amp;logoColor=white"></a>
  <a href="https://www.youtube.com/@Calvo-Dev"><img alt="Canal de YouTube: @Calvo-Dev" src="https://img.shields.io/badge/YouTube-%40Calvo--Dev-FF0000?style=for-the-badge&amp;labelColor=050b1a&amp;logo=youtube&amp;logoColor=white"></a>
  <a href="https://wiki.rdktech.us/"><img alt="Wiki pública de CalvoDev" src="https://img.shields.io/badge/Wiki-CalvoDev-22d3ee?style=for-the-badge&amp;labelColor=050b1a&amp;logo=readthedocs&amp;logoColor=white"></a>
  <br><br>
  <a href="#qué-cambia"><b>Mirá el cambio</b></a> ·
  <a href="#instalación">Instalación</a> ·
  <a href="#menú-de-componentes">Elegí los componentes</a>
</div>

---

> [!IMPORTANT]
> Si `/settings` → **Theme** abre **Automatic Theme**, la lista está un nivel
> más adentro. [Cómo elegir Ramons-Dev en los dos modos](#cómo-usarlo).

<p align="center">
  <a href="#menú-de-componentes">Menú de componentes</a> ·
  <a href="#qué-es">Qué es</a> · <a href="#qué-cambia">Qué cambia</a> ·
  <a href="#cómo-funciona">Cómo funciona</a> · <a href="#paleta-y-contraste">Paleta y contraste</a> ·
  <a href="#cuándo-usarlo">Cuándo usarlo</a> · <a href="#cómo-usarlo">Cómo usarlo</a> ·
  <a href="#límites-y-solución-de-problemas">Límites y solución de problemas</a> ·
  <a href="#instalación">Instalación</a> · <a href="#qué-incluye">Qué incluye</a> ·
  <a href="#créditos">Créditos</a> · <a href="#licencia">Licencia</a> · <a href="#comunidad">Comunidad</a>
</p>

**Instalación rápida.** Con [Pi o Gentle Shell y Git](#requisitos) instalados,
copiá el comando del programa que usás:

```sh
# Gentle Shell
gentle-shell install git:github.com/CalvoDevs/ramons-dev-theme
# Pi
pi install git:github.com/CalvoDevs/ramons-dev-theme
```

Abrí el mismo programa con el perfil en el que instalaste el paquete. En el
primer arranque interactivo de un perfil sin selección guardada, Pi te
muestra el menú. Si **Colores** no está marcado, bajá hasta esa fila y
marcala con **Espacio**. Guardá con **Enter** para ver los acentos rosa de
Ramons-Dev.

<a name="menú-de-componentes"></a>
<h2 align="center">Menú de componentes</h2>

<p align="center">
  <img src="docs/assets/arte/menu.webp" width="540" alt="Un armadillo punk acciona un interruptor de una pared con seis palancas. Cuatro luces rosas están prendidas.">
  <br><sub>Ilustración generada con IA en Google Flow: un interruptor por componente.</sub>
</p>

En un perfil sin selección guardada, las casillas arrancan vacías. Si ya
usabas Ramons-Dev como tema fijo o en uno de los modos automáticos, **Colores**
aparece marcado. Tu configuración queda como estaba hasta que guardes.
Si preferís decidir después, cerrá el menú: Pi recuerda que ya te preguntó.
Para volver a abrirlo, escribí `/ramons-dev`.

Movete con **↑ / ↓**, marcá o desmarcá con **Espacio** y guardá con **Enter**.
**Esc** o **Ctrl+C** cierran sin aplicar los cambios. Cada perfil guarda su
selección en `ramons-dev-components.json`, dentro de su directorio de agente
(`~/.pi/agent/` por defecto en Pi; en Gentle Shell, el del perfil que abriste).

<p align="center">
  <a href="docs/assets/capturas/menu.png"><img src="docs/assets/capturas/menu.png" width="560" alt="Lista de las siete filas de Ramons-Dev. Están marcados Colores, Marcos, Fondo ciruela y Copiar comandos."></a>
  <br><sub>La lista de Pi 1.10.0 antes de guardar; abrí la captura para leerla a tamaño original.</sub>
</p>

### Qué hace cada fila

1. **Tema completo** marca los seis componentes de una vez. Si ya están
   todos marcados, los desmarca; `[-]` indica una selección parcial.
2. **Colores** aplica la paleta Ramons-Dev. Si la desmarcás y el menú todavía
   controla el tema activo, Pi vuelve al tema anterior. Si el menú había
   reemplazado un par automático, lo guarda tal cual: salí con `/quit` y
   volvé a abrir Pi para aplicarlo. Si Ramons-Dev ya estaba configurado y el
   menú no tenía un tema anterior registrado, usa el otro tema del par
   automático o `system` si no hay otro.
3. **Marcos** dibuja bordes con rótulos para distinguir mensajes, herramientas
   y otros bloques. El botón `[Copy]` del marco de una respuesta copia su
   texto. Usá `/message-frames on`, `/message-frames off` o
   `/message-frames status` para controlar o consultar los marcos en la
   sesión; `/reload` vuelve a usar la selección guardada.

   <p align="center">
     <a href="docs/assets/capturas/frames.png"><img src="docs/assets/capturas/frames.png" width="650" alt="Un marco celeste rotulado User rodea la pregunta y otro violeta rotulado Assistant rodea la respuesta."></a>
     <br><sub>Salida de Pi con Marcos activo y una conversación de prueba.</sub>
   </p>

4. **Fondo ciruela** pone `#1A1218` en el fondo de la terminal mientras Pi
   está abierto. En una terminal compatible, Pi restaura el color anterior
   al desmarcarlo, recargar o salir normalmente. No se aplica en tmux,
   screen ni herdr; podés dejarlo marcado para otra sesión.
5. **Copiar comandos** copia bloques de la última respuesta sin ejecutarlos.
   `/copiar-comando 2` copia el segundo; sin número, copia el único bloque o
   te deja elegir si hay varios. En pantalla completa también podés hacer
   clic en `⧉` junto al bloque.

   <p align="center">
     <a href="docs/assets/capturas/copy-command.png"><img src="docs/assets/capturas/copy-command.png" width="650" alt="Pi avisa que copió el comando 1 sin ejecutarlo. Abajo aparece el botón ⧉ junto al printf de prueba."></a>
     <br><sub>En la demo, /copiar-comando 1 dejó el printf en el búfer de tmux.</sub>
   </p>

6. **Selector de modelos (F9)** abre con **F9** o `/model-picker`. Escribí
   para filtrar, movete con **↑ / ↓** y usá **Enter** para elegir primero un
   modelo disponible y después su esfuerzo de razonamiento. En la lista de
   modelos podés usar **Re Pág / Av Pág** y, si tenés una lista acotada de
   modelos, **Tab** alterna entre esa lista y el catálogo completo. **Esc** o
   el botón **✕** cierran sin aplicar la elección. Cambia la sesión actual,
   no los valores predeterminados de Pi.

   <p align="center">
     <a href="docs/assets/capturas/model-picker.png"><img src="docs/assets/capturas/model-picker.png" width="650" alt="Selector de modelos con una caja de búsqueda, una cruz para cerrar y los dos modelos de prueba pulso-mini y destello-largo."></a>
     <br><sub>Selector abierto con F9 en Pi; los modelos son de un catálogo inventado y no se consultó a ningún proveedor.</sub>
   </p>

7. **Skill para personalizar el tema** habilita
   `/skill:personalizar-ramons-dev`, una guía del paquete para editar y
   probar la paleta y los marcos en tu fork.

Pi se recarga la primera vez que necesita registrar F9 o cuando marcás o
desmarcás la skill. Si está ocupado y te pide recargar, esperá a que termine
y corré `/reload`. Después de desmarcar Copiar comandos o el selector, si
el comando o atajo sigue registrado en la sesión, solo avisa cómo reactivarlo.

<p align="center">
  <a href="docs/assets/capturas/menu.gif"><img src="docs/assets/capturas/menu.gif" width="700" alt="Se abre /ramons-dev, se marcan Marcos, Fondo ciruela y Copiar comandos, y al guardar aparecen los marcos."></a>
  <br><sub>Demo muda de 11 s con siete estados de Pi. En tmux se guarda Fondo ciruela, pero la terminal no cambia de color.</sub>
</p>

<a name="qué-es"></a>
<h2 align="center">Qué es</h2>

Ramons-Dev es un paquete para Pi y Gentle Shell. El tema cambia los colores
de la interfaz en la terminal y de sus exportaciones HTML. La extensión abre
un menú para elegir qué componentes quedan activos. CalvoDev reconstruyó
la paleta a partir de Gentleman-Cute y de los colores que conservaba del
fork original.

<p align="center">
  <img src="docs/assets/arte/que-es.webp" width="540" alt="Un camaleón con anteojos de sol se aferra a una ventana de franjas ciruela y rosa sobre un fondo menta.">
  <br><sub>Ilustración de Google Flow. El camaleón toma los colores de la ventana; la interfaz real está abajo.</sub>
</p>

<a name="qué-cambia"></a>
<h2 align="center">Qué cambia</h2>

Tus mensajes quedan sobre ciruela y las herramientas sobre un fondo más
oscuro. Desde 1.1.0, las coincidencias de búsqueda tienen un relleno propio:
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

<a name="cómo-funciona"></a>
<h2 align="center">Cómo funciona</h2>

<p align="center">
  <img src="docs/assets/arte/como-funciona.webp" width="540" alt="Un gecko con gorro tira de una cuerda entre bambalinas. Tres paneles de papel de colores cuelgan dentro de un monitor.">
  <br><sub>Ilustración generada con IA en Google Flow. El gecko cambia los paneles de la pantalla desde atrás.</sub>
</p>

El [manifiesto](package.json) declara la carpeta `themes/` y una extensión:
[`ramons-dev.ts`](extensions/ramons-dev.ts). Pi usa los roles de color de
[Ramons-Dev.json](themes/Ramons-Dev.json) cuando elegís la paleta. La extensión
lee la selección del perfil y carga la skill solo si está marcada. El emulador
pinta el fondo de la vista en vivo; Fondo ciruela le pide que cambie ese color
si puede verificarlo y restaurarlo. `export.pageBg` solo fija el fondo del HTML.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/diagramas/pantalla-dark.svg">
    <img src="docs/assets/diagramas/pantalla-light.svg" width="431" alt="Pi carga el paquete. Abrí /ramons-dev, marcá los componentes y guardá con Enter para aplicarlos a la vista interactiva. Esc cierra sin aplicar cambios.">
  </picture>
  <br><sub>Del paquete a la pantalla, por el menú de componentes. <a href="docs/assets/src/diagramas/pantalla.workflow.json">Fuente editable de Archify</a>.</sub>
</p>

<a name="paleta-y-contraste"></a>
<h2 align="center">Paleta y contraste</h2>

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

<a name="cuándo-usarlo"></a>
<h2 align="center">Cuándo usarlo</h2>

Si revisás cambios en una terminal oscura, el diff separa agregados y borrados
y las tarjetas fallidas tienen un fondo distinto. Si alternás entre fondos
claros y oscuros, podés reservar Ramons-Dev para **Dark theme** y dejar
`system` en **Light theme**. Si querés que Pi tome toda la paleta del emulador,
usá `system` en vez de este tema.

<p align="center">
  <img src="docs/assets/arte/cuando.webp" width="540" alt="Un murciélago con auriculares cuelga de una lámpara frente a una portátil, con la luna detrás de la ventana.">
  <br><sub>Ilustración de Google Flow para la sesión nocturna: el tema está pensado para un fondo oscuro.</sub>
</p>

<a name="cómo-usarlo"></a>
<h2 align="center">Cómo usarlo</h2>

<p align="center">
  <img src="docs/assets/arte/como-usarlo.webp" width="540" alt="Un caniche con cresta rosa aprieta un botón de una rockola. Cintas de color recorren el piso y la barra del bar.">
  <br><sub>Ilustración generada con IA en Google Flow para el paso de activar la paleta.</sub>
</p>

En el [menú de componentes](#menú-de-componentes), marcá **Colores** y
guardá con **Enter** para activar la paleta. Si preferís combinarla con otro
tema en modo automático o elegirla desde Pi, entrá en `/settings` → **Theme**
y fijate qué menú aparece:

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

<a name="límites-y-solución-de-problemas"></a>
<h2 align="center">Límites y solución de problemas</h2>

<p align="center">
  <img src="docs/assets/arte/limites.webp" width="540" alt="Un topo con anteojos mira unas marcas finas sobre una franja rosa con una lupa. Detrás hay una pared menta y un balde de pintura.">
  <br><sub>Ilustración de Google Flow. En Pi, el detalle que más se pierde es el texto tenue de la fila activa.</sub>
</p>

- **No aparece en `/settings`.** Si dice **Automatic Theme**, abrí **Light
  theme** o **Dark theme**, o pasá a la lista fija con **Change mode**. Si
  falta en las listas, corré `/reload` o reabrí la sesión. Confirmá con
  `pi list` o `gentle-shell list` que el paquete figure en el mismo perfil.
- **No aparece el menú.** La pregunta automática sale al arrancar, no al
  recargar una sesión, y solo si no hay una selección válida guardada. Abrí
  `/ramons-dev` a mano. Los controles son para el modo interactivo de Pi,
  no para los modos de impresión, JSON o RPC.
- **Colores figura marcado, pero ves otra paleta.** Si elegiste otro tema
  a mano, la casilla puede quedar marcada. Para volver a Ramons-Dev, elegilo
  en `/settings` o desmarcá Colores, guardá y volvé a marcarlo. Si el proyecto
  fija un tema o abriste Pi con `--use-theme`, quitá primero ese ajuste.
- **Fondo ciruela no se aplica en tmux, screen ni herdr.** Pi no puede leer y
  restaurar el fondo de manera confiable ahí, así que la extensión no lo
  toca. También se abstiene si la terminal directa no informa su color y
  revierte el cambio si no lo puede confirmar. Un cierre forzado puede dejar
  el fondo cambiado; cerrá y volvé a abrir el panel afectado. Para reproducir
  la demo desde el perfil del emulador, usá fondo `#1A1218` y texto `#F6EFF3`.
  Con 256 colores, Pi aproxima la paleta.
- **Ya tenías alguna extensión por separado.** Si Pi carga las copias
  independientes de `copy-commands` o `model-picker`, conservan su comando,
  botón o F9 aunque desmarques la fila del paquete. La copia independiente
  de `message-frames` también puede seguir dibujando. Usá
  `/message-frames off` para apagarla en esa sesión o excluí las copias por
  separado en `pi config` si querés manejarlas solo desde `/ramons-dev`.
- **Cuesta leer la fila activa.** Sobre `#863462`, `muted` da **3,02:1** y
  `dim`, **2,28:1**. Si esos rótulos te resultan difíciles de leer, usá otro
  tema o ajustá la paleta en tu copia.

El paquete no cambia la fuente ni trae una variante clara.

<a name="instalación"></a>
<h2 align="center">Instalación</h2>

<p align="center">
  <img src="docs/assets/arte/instalacion.webp" width="540" alt="Un mapache sobre patines acerca un cartucho rosa a una computadora antigua, entre adhesivos de estrellas y rayos.">
  <br><sub>Ilustración de Google Flow. El cartucho representa el paquete que carga Pi.</sub>
</p>

### Requisitos

Tené instalado Pi o el ejecutable `gentle-shell`. Para instalar desde GitHub
necesitás Git y acceso al repositorio. Para ver los colores exactos, usá una
terminal con color de 24 bits (*truecolor*). No necesitás una cuenta de
proveedor para instalar el paquete ni para elegir los componentes. El
selector F9 trabaja con los modelos disponibles en tu Pi.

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
fuente aparezca en `pi list` o `gentle-shell list`. Volvé a abrir el programa
para ver el menú; si preferís seguir en la sesión abierta, corré `/reload` y
abrí `/ramons-dev`. [Elegí qué activar](#menú-de-componentes).

### Actualizar o quitar el paquete

Para actualizar solo Ramons-Dev, usá `update` con la misma fuente:

```sh
# Pi
pi update git:github.com/CalvoDevs/ramons-dev-theme
# Gentle Shell
gentle-shell update git:github.com/CalvoDevs/ramons-dev-theme
```

Después de actualizar, volvé a abrir el programa o corré `/reload`. Si
venís de 1.1.0 y el tema ya estaba elegido, Colores aparece marcado la
primera vez que se abre el menú.

Para retirar el paquete, elegí antes otro tema en `/settings` para no dejar
referencias a Ramons-Dev. En modo automático, cambialo en cada entrada donde
lo hayas puesto. Salí normalmente para que se restaure el fondo si lo
activaste. Después usá `remove`:

```sh
# Pi
pi remove git:github.com/CalvoDevs/ramons-dev-theme
# Gentle Shell
gentle-shell remove git:github.com/CalvoDevs/ramons-dev-theme
```

Al volver a abrir Pi, el paquete ya no carga el menú, el tema ni sus
componentes. `remove` no borra `ramons-dev-components.json`: si reinstalás,
el menú conserva esa selección, pero no vuelve a activar la paleta por sí
solo. Las copias instaladas por separado no se quitan.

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
abrir /ramons-dev y qué teclas usar,
sin elegir por mí ni cerrar mi sesión.
```

<a name="qué-incluye"></a>
<h2 align="center">Qué incluye</h2>

<p align="center">
  <img src="docs/assets/arte/que-incluye.webp" width="540" alt="Un topo con rodillo en una caja de herramientas, rodeado de calcos de un marco, un dial, tarjetas, una brocha y una lata de pintura.">
  <br><sub>Ilustración generada con IA en Google Flow. La caja reúne los componentes del paquete.</sub>
</p>

El paquete distribuye el [tema JSON](themes/Ramons-Dev.json), la
[extensión del menú](extensions/ramons-dev.ts) con sus módulos y la
[skill opcional](skills/personalizar-ramons-dev/SKILL.md). En el repo quedan
las [pruebas](test/) y las [fuentes de las imágenes](docs/assets/src/).

```text
package.json                     Manifiesto de Pi
NOTICE.md                        Avisos de atribución
LICENSE                          Licencia MIT
themes/Ramons-Dev.json            Paleta
extensions/ramons-dev.ts         Menú y selección
extensions/background.ts        Fondo de terminal
extensions/message-frames/      Marcos
extensions/copy-commands/        Copiar comandos
extensions/model-picker/         Selector F9
skills/personalizar-ramons-dev/  Guía de personalización
test/                            Pruebas del repo
docs/assets/                     Imágenes y fuentes del repo
```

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
  node --test test/*.test.mjs
```

Sin esa variable se omiten las pruebas que necesitan el Pi instalado. Si
cambiás un hexadecimal que la suite fija como parte de la paleta original,
actualizá ese valor esperado en tu fork y conservá las comprobaciones de
contraste.

El 26 de diciembre de 2026, en Linux con Pi 1.10.0, pasaron las 50 pruebas
de 1.2.0. Cubren la paleta, el menú y su selección, los marcos, la restauración
del fondo y los extras. Las capturas usan sesiones inventadas. Esta verificación
no incluye descargas, actualizaciones ni retiros del paquete.

<a name="créditos"></a>
<h2 align="center">Créditos</h2>

<p align="center">
  <img src="docs/assets/arte/creditos.webp" width="540" alt="Tres gatos tocan guitarra, cantan y tocan la batería bajo un reflector, entre cintas ciruela, rosa, menta y crema.">
  <br><sub>Afiche de Google Flow para los créditos de la reconstrucción.</sub>
</p>

### Tema y extensiones

- [Ramons-Dev](https://github.com/CalvoDevs/ramons-dev-theme), de CalvoDev (MIT): reconstrucción del tema y menú de componentes.
- [Gentle Shell](https://github.com/Gentleman-Programming/gentle-shell), de Gentleman Programming (`gentle-pi`, MIT, con el aviso de Mario Zechner): aporta `Gentleman-Cute.json`, la base del tema.
- [pi-cinlodev-cute](https://github.com/CinloDev/pi-cinlodev-cute), de Cintia Losada (MIT): inspiró el fork anterior. Esta reconstrucción no reutiliza archivos ni código de ese proyecto.
- [message-frames](extensions/message-frames/), de CalvoDev (MIT en este paquete): aporta el código de dibujo de los marcos.
- [j0k3r-pi](https://github.com/j0k3r-dev-rgl/j0k3r-pi), de j0k3r-dev-rgl (licencia no verificada): inspiró los bordes redondeados y los rótulos de rol. No se reutilizó código.
- [copy-commands](extensions/copy-commands/), de CalvoDev (MIT en este paquete): la extensión independiente es la base de Copiar comandos.
- [model-picker](extensions/model-picker/), de CalvoDev (MIT en este paquete): la extensión independiente es la base del selector F9.

[NOTICE.md](NOTICE.md) reúne los avisos del código.

### Arte, capturas y diagramas

- [Google Flow](https://labs.google/fx/tools/flow), de Google ([términos de Google](https://policies.google.com/terms)): generó las ilustraciones de IA y la base de la portada. El [inventario de arte](docs/assets/src/arte/README.md) registra su procedencia y los retoques; la licencia MIT del código no cubre estas imágenes.
- [CalvoDev](https://github.com/CalvoDevs) (arte de marca, aparte de MIT): proveyó su logo circular para la portada y la ilustración de bienvenida de Discord.
- [Pi](https://github.com/earendil-works/pi), de Mario Zechner y colaboradores (MIT): dibujó la interfaz de las sesiones inventadas del [manifiesto de capturas](docs/assets/src/capturas/README.md). La salida se renderizó con Cairo/Pango.
- [Archify](https://github.com/tt-a1i/archify), de tt-a1i (Apache-2.0): dibuja el flujo a partir del JSON.
- [Creative-stack](https://github.com/CalvoDevs/Creative-stack), de CalvoDev (MIT): aporta el [estilo del flujo](docs/assets/src/diagramas/estilo-flujo.py).
- [Shields.io](https://shields.io/), de quienes contribuyen al proyecto (Apache-2.0): sirve las insignias de la cabecera.

<a name="licencia"></a>
<h2 align="center">Licencia</h2>

El paquete se distribuye bajo [MIT](LICENSE) con los avisos de
[NOTICE.md](NOTICE.md), que distinguen el código reutilizado de las referencias
visuales. La procedencia de las imágenes y las marcas se detalla en
[Créditos](#créditos); no forman parte de la licencia del código.

<a name="comunidad"></a>
<h2 align="center">Comunidad</h2>

Sumate a [Discord](https://discord.gg/gbRjqCsv7), mirá [YouTube](https://www.youtube.com/@Calvo-Dev), leé la [Wiki](https://wiki.rdktech.us/) o encontrá a [CalvoDev en GitHub](https://github.com/CalvoDevs).

<p align="center">
  <a href="https://discord.gg/gbRjqCsv7"><img src="docs/brand/calvodev-community.jpg" width="600" alt="Cartel de bienvenida del Discord de CalvoDev con un retrato celeste sobre un circuito."></a>
  <br>
  <sub>Ilustración de bienvenida provista por CalvoDev.</sub>
</p>
