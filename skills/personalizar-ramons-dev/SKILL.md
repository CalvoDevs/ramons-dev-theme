---
name: personalizar-ramons-dev
description: Personalizá los colores de un fork de Ramons-Dev para Pi. Usá esta guía para cambiar la paleta, los marcos o el contraste de la búsqueda y probar los cambios sin instalar el fork.
---

# Personalizá Ramons-Dev

Trabajá desde la raíz de tu fork, no sobre el perfil de Pi:

- En `themes/Ramons-Dev.json`, cambiá `vars` para ajustar la paleta y `colors` para asignarla a cada rol. `text`, `muted` y `dim` controlan la jerarquía; `selectedBg`, la fila activa; `userMessageBg` y `customMessageBg`, los mensajes; `toolPendingBg`, `toolSuccessBg` y `toolErrorBg`, las tarjetas. `export.pageBg`, `export.cardBg` y `export.infoBg` son para HTML: no pintan el fondo de la terminal. El fondo opcional se define en `extensions/background.ts`.
- En `extensions/message-frames/control.ts`, cambiá los tríos RGB que se pasan a `installFrames` para cada rol. `extensions/message-frames/frame.mjs` define cómo esos tríos se convierten en bordes y en rellenos simulados. No toques la geometría si solo querés cambiar el color. El selector F9 usa `borderAccent` del tema de Pi.
- Revisá `test/theme.test.mjs`. Exige 4,5:1 para las combinaciones de texto y fondo que enumera, y 1,3:1 entre `muted` y `dim`. La coincidencia normal de búsqueda exige 3:1 para el relleno frente a la página y 1,5:1 frente a la fila activa. En pantalla completa, Pi invierte `searchMatchBg` y `searchMatchText` en la coincidencia actual: el relleno invertido también necesita 3:1 frente a la página y el texto 4,5:1 frente a ese relleno. Probá los dos estados. Si el fork cambia a propósito los colores de referencia, actualizá esos valores esperados sin bajar los mínimos de contraste.

Probá el JSON sin instalarlo. Si cambiás el nombre del tema en el fork, usá el nuevo nombre en `--use-theme`:

```sh
perfil=$(mktemp -d)
pi --agent-dir "$perfil" --no-session --no-extensions --no-themes \
  --theme ./themes/Ramons-Dev.json --use-theme Ramons-Dev
```

Salí de Pi antes de volver a abrirlo para probar otra versión del JSON. Corré la suite desde la raíz del fork; usá la ruta del paquete npm de Pi que tengas instalado para que se ejecuten las pruebas de integración:

```sh
PI_CODING_AGENT_PACKAGE_DIR=/ruta/al/paquete-de-pi npm test
```
