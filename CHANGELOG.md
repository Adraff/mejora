# Changelog

Todas las versiones del mod `/mejora`. Cada una se publica también como release en GitHub.

## [1.3.1] — 2026-11-30

- **Botón ✨ Mejorar siempre disponible:** aparece sobre la caja del prompt en cuanto hay texto (escrito, dictado o pegado) y se oculta cuando la caja está vacía. Ya no hace falta esperar a ninguna detección.
- Arreglo: al enviar el mensaje (o vaciar la caja) desaparecen todos los botones, también Deshacer y Rehacer.
- Se elimina el aviso de "mensaje largo" (y los botones Mejorar/Ignorar que lo acompañaban).
- Nuevo disparador `-mejora <texto>` (y `-better <texto>`), además de `mejora: <texto>` y `better: <texto>`.

## [1.2.5] — 2026-11-30

- Marca visual: el texto mejorado se ve en naranja de Claude, con un "✨ mejorado ·" delante (no forma parte del texto y no se envía). Se quita al editarlo.
- Botón **↶ Deshacer** sobre la caja tras mejorar, y **↷ Rehacer** después de deshacer. Ya no hace falta escribir `mejora: deshacer`.
- Arreglo: la marca no se veía porque Claude Code repone el texto bloqueado en la caja y borraba la pintura; ahora el relleno se hace un instante después.
- Arreglo: los bloques que la app añade a tu mensaje (`<system-reminder>`, `<pasted_content>`) ya no llegan al reescritor ni aparecen en el texto mejorado, y no cuentan para el aviso de mensaje largo.
- Arreglo: al avisar de un mensaje largo el texto podía quedar duplicado en la caja.
- Arreglo: desde la 1.1.0 la skill `mejora` ocupaba `/mejora` y el registro de comandos fallaba al iniciar la sesión; ahora no impide el resto.

## [1.1.2] — 2026-11-30

- Arreglo: un texto que `/mejora` ya produjo se envía sin volver a mostrar el aviso de mensaje largo.

## [1.1.1] — 2026-11-30

- Arreglo: el botón "Ignorar" del aviso de mensaje largo ahora permite enviar el mensaje con el siguiente Enter; antes volvía a avisar y no dejaba cancelar.

## [1.1.0] — 2026-11-30

- Nuevo: escribe `mejora: <texto>` (o `better: <texto>`) SIN barra. El mod lo intercepta antes de que entre a la conversación: el original no se envía. Con barra (`/mejora`) Claude Code guarda tu línea completa en el historial, por eso se desaconseja.
- Comando `/better` y `better: ...` en inglés; `undo` además de `deshacer`.
- Skill `mejora` y reglas más estrictas: nunca más largo que el original, sin inventar motivos.
- Aviso de mensaje largo: si envías más de 120 palabras, el mensaje NO entra a la conversación; aparece una barra sobre la caja con el botón "Mejorar con /mejora" (o "Ignorar"). Presionar Enter otra vez lo envía tal cual.

## [1.0.1] — 2026-11-27

### Instalación a prueba de todo
- Las instrucciones para Claude ahora revisan primero qué hay disponible y prueban cuatro caminos en orden: el comando `claude`, editar la configuración de Claude Code (sin terminal), controlar la computadora y, por último, una guía manual.
- Antes de cambiar algo, Claude pregunta "¿Quieres que lo haga por ti?" y actúa solo con un sí explícito. Informa cada paso y su resultado.
- Pide confirmación aparte antes de instalar programas o cambiar configuraciones del sistema, y se detiene ante permisos de administrador o contraseñas.
- Antes de editar la configuración guarda una copia de respaldo y, si algo sale mal, la restaura.
- El mod no cambia.

## [1.0.0] — 2026-11-27

Primera versión pública.

### Funcionalidades
- `/mejora <texto>`: Haiku reescribe un pedido dictado o escrito de corrido y lo deja en la caja del prompt para que lo revises y lo envíes con Enter. El texto original nunca llega a Claude.
- La reescritura conserva toda la intención: requisitos, restricciones, negaciones, nombres, rutas, números, links y código literal. Elimina muletillas, repeticiones e idas y vueltas (si te corriges, queda tu versión final), corrige errores de transcripción de voz, no inventa requisitos y mantiene el idioma original.
- Pedidos simples: de 1 a 3 frases directas. Pedidos complejos: secciones breves *Tarea / Por qué / Límites / Terminado cuando*.
- Si falta definir algo importante, muestra hasta 2 sugerencias de qué aclarar.
- Muestra cuántas palabras tenía el texto y cuántas quedaron.
- `/mejora deshacer`: vuelve a poner el texto original en la caja.
- Si Haiku falla o tarda más de 45 segundos, el texto original vuelve a la caja, así no se pierde el dictado.

### Limitaciones conocidas
- No activa el dictado por voz automáticamente: los mods no pueden iniciarlo.
- La reescritura usa Haiku y cuenta en el consumo normal del plan.
