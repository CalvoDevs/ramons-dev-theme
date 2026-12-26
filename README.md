<div align="center">
  <img src="docs/assets/portada.png" width="100%" alt="Ramons-Dev en letras blancas y rosas junto a un monitor rosa con un relámpago sobre recortes azules">
  <br>
  <sub>Ilustración original hecha en HTML y SVG. La terminal de Pi se ve más abajo.</sub>
  <h1>Ramons-Dev</h1>
  <b>Tema oscuro en ciruela y rosa para Pi y Gentle Shell.</b>
  <br>
  Reconstrucción de CalvoDev a partir de Gentleman-Cute.
  <br><br>
  <a href="package.json"><img alt="Versión del paquete: 1.0.0" src="https://img.shields.io/badge/versi%C3%B3n-1.0.0-2563eb?style=for-the-badge&amp;labelColor=050b1a"></a>
  <a href="themes/Ramons-Dev.json"><img alt="Tema: JSON" src="https://img.shields.io/badge/tema-JSON-3b82f6?style=for-the-badge&amp;labelColor=050b1a"></a>
  <a href="LICENSE"><img alt="Licencia: MIT" src="https://img.shields.io/badge/licencia-MIT-22d3ee?style=for-the-badge&amp;labelColor=050b1a"></a>
  <br><br>
  <a href="#instalación"><b>Instalación</b></a> · <a href="#cómo-usarlo">Cómo usarlo</a> · <a href="#limitaciones">Si no se ve igual</a>
</div>

---

> [!IMPORTANT]
> El fondo principal lo pinta tu terminal. Configuralo en `#1A1218` si querés que se vea como en la demo.

<p align="center">
  <a href="#qué-es">Qué es</a> · <a href="#qué-cambia">Qué cambia</a> ·
  <a href="#cómo-funciona">Cómo funciona</a> · <a href="#cuándo-usarlo">Cuándo usarlo</a> ·
  <a href="#cómo-usarlo">Cómo usarlo</a> · <a href="#ventajas">Ventajas</a> ·
  <a href="#limitaciones">Limitaciones</a> · <a href="#requisitos">Requisitos</a> ·
  <a href="#instalación">Instalación</a> · <a href="#qué-incluye">Qué incluye</a> ·
  <a href="#créditos">Créditos</a> · <a href="#licencia">Licencia</a>
</p>

## Qué es

Ramons-Dev es un tema de terminal para Pi y Gentle Shell. CalvoDev reconstruyó
la paleta a partir de Gentleman-Cute y de los colores que habían quedado
registrados. El fork original no se recuperó.

## Qué cambia

Tus mensajes van sobre ciruela y las tarjetas de herramientas, sobre un fondo
más oscuro. El texto principal es perla. Pi usa verde menta para los agregados y
rosa para las líneas que se borran en un diff.

<p align="center">
  <a href="docs/assets/demo-pi.png"><img src="docs/assets/demo-pi.png" width="92%" alt="En Pi, el mensaje Mostrame el cambio de color aparece sobre ciruela. Debajo hay una tarjeta oscura con printf y un diff con una línea rosa y otra verde menta."></a>
  <br>
  <sub>Salida de Pi renderizada desde el terminal. Se cargó una sesión de ejemplo sin proveedor; el comando y su resultado eran datos de prueba.</sub>
</p>

## Cómo funciona

Pi carga el [archivo del tema](themes/Ramons-Dev.json) a través del
[manifiesto del paquete](package.json). El JSON le asigna colores a los mensajes,
los bordes y el resaltado, entre otros elementos. El mismo archivo define
`#1A1218` como fondo de la exportación HTML de Pi. En la vista interactiva ese
color lo configurás en tu emulador de terminal.

<p align="center">
  <a href="docs/assets/paleta.png"><img src="docs/assets/paleta.png" width="92%" alt="Seis muestras: fondo #1A1218, mensaje #2A1523, herramienta #151316, fila activa #863462, texto #F6EFF3 y acento #FFB1DD"></a>
  <br>
  <sub>Muestrario ilustrado con seis colores del JSON de Ramons-Dev.</sub>
</p>

## Cuándo usarlo

Si revisás cambios desde Pi, podés ubicar de un vistazo dónde termina tu
mensaje y empieza la salida de una herramienta. Si preferís que Pi acompañe
el modo claro de tu terminal, elegí `system` o usá un tema claro.

## Cómo usarlo

Después de [instalarlo](#instalación), abrí Pi o Gentle Shell con el mismo
perfil que usaste para instalarlo. Escribí `/settings`, entrá en **Theme** y
elegí **Ramons-Dev**. El nombre queda marcado con un tilde y Pi guarda la
selección en ese perfil.

<p align="center">
  <a href="docs/assets/selector-pi.png"><img src="docs/assets/selector-pi.png" width="92%" alt="Menú Theme de Pi con las opciones system, automatic, dark y light, y Ramons-Dev marcado con un tilde rosa"></a>
  <br>
  <sub>Recorte de la salida real de /settings, renderizado desde el terminal de prueba.</sub>
</p>

### Prueba local en Pi

Si ya tenés una copia del repositorio, parate en su raíz y probá el JSON
sin instalar el paquete ni guardar una sesión. El primer renglón del comando
omite las extensiones, los servidores MCP y los demás temas en esa ejecución.

```sh
pi --offline --no-session --no-extensions --no-mcp --no-themes \
  --theme themes/Ramons-Dev.json --use-theme Ramons-Dev
```

En `/settings` → **Theme**, debería aparecer `Ramons-Dev` como tema activo.
El 26 de diciembre de 2026, Pi 1.10.0 mostró esa selección en Linux con un
perfil temporal y sin proveedor. También se verificó la carga del paquete
local desde la configuración de Pi. La descarga remota y el arranque en
Gentle Shell no se probaron en esta demo.

## Ventajas

El paquete trae un solo JSON y no instala extensiones. Una herramienta que
falla tiene un fondo vino (`#3A1722`), distinto del fondo de una tarjeta en
curso o exitosa (`#151316`).

## Limitaciones

Sobre la fila activa (`#863462`), el texto secundario (`muted`) tiene una
relación de contraste de **3.02:1** y el atenuado (`dim`), de **2.28:1**. Ambos
quedan por debajo de 4,5:1. Si te cuesta leerlos en los selectores, probá otro
tema.

Si los colores no coinciden con la demo, revisá el fondo del emulador y su
soporte de color de 24 bits. Con 256 colores, Pi aproxima los valores de la
paleta.

## Requisitos

Necesitás Pi o Gentle Shell y una terminal interactiva. Para ver los colores
exactos, usá una terminal con *truecolor*. Para instalar desde GitHub,
necesitás Git y acceso al repositorio. El tema en sí no necesita una cuenta
ni una clave de proveedor.

## Instalación

### Manual

Estos comandos quedan disponibles cuando se publique
[CalvoDevs/ramons-dev-theme](https://github.com/CalvoDevs/ramons-dev-theme).

Si arrancás con `pi`:

```sh
pi install git:github.com/CalvoDevs/ramons-dev-theme
```

Si arrancás con el ejecutable `gentle-shell`:

```sh
gentle-shell install git:github.com/CalvoDevs/ramons-dev-theme
```

Si usás Gentle Shell con `--link` o `--home`, conservá esa opción al instalar,
para que el paquete quede en el perfil que usás al arrancar. Si usás Gentle
Shell como paquete dentro de Pi y lo abrís con `pi`, usá el comando de Pi.

Volvé a abrir el programa y seguí los [pasos de selección](#cómo-usarlo). Si el
tema no aparece, compará el perfil con el que lo instalaste con el que tenés
abierto. `pi list` o `gentle-shell list` te muestran los paquetes de ese perfil.
Para desinstalarlo, elegí antes otro tema en `/settings` y reemplazá `install`
por `remove` en el comando que usaste.

## Qué incluye

- [`themes/Ramons-Dev.json`](themes/Ramons-Dev.json): colores de la interfaz y
  de la exportación HTML.
- [`package.json`](package.json): manifiesto que le indica a Pi dónde buscar
  el tema.
- [`test/theme.test.mjs`](test/theme.test.mjs): pruebas de la paleta, el
  contraste y la carga del JSON con el validador de Pi.

## Créditos

CalvoDev reconstruyó Ramons-Dev sobre `Gentleman-Cute.json` del paquete
`gentle-pi`. [NOTICE.md](NOTICE.md) identifica el origen del archivo y distingue
la inspiración del fork anterior del código que se usó en esta reconstrucción.
Las ilustraciones del README se hicieron para este repositorio.

## Licencia

[MIT](LICENSE). Las atribuciones del tema están en [NOTICE.md](NOTICE.md).
