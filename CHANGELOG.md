# Changelog

Todas las versiones del mod `/mejora`. Cada una se publica también como release en GitHub.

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
