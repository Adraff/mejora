---
name: mejora
description: Convierte un pedido largo, dictado o divagado en un prompt corto, ordenado y fiel, y confirma la intención antes de trabajar. Úsala siempre que el usuario escriba "mejora", "ordena mi mensaje", "aclara lo que quise decir", "resume mi pedido", o cuando su mensaje sea muy largo, repetitivo, con idas y vueltas o parezca dictado por voz, aunque no pida la skill por su nombre.
---

# Mejora

Esta skill hace dos cosas con un pedido desordenado: devuelve la versión limpia para que el usuario verifique que es lo que quería decir, y evita gastar tokens trabajando sobre una interpretación equivocada.

## Cuándo aplica

- El usuario escribió `mejora`, o pidió ordenar, aclarar o resumir su propio mensaje.
- El mensaje ya llegó largo, repetitivo o con correcciones a mitad de camino (típico de dictado por voz).

Si el pedido ya es claro y corto, no uses esta skill: responde directamente.

## Cómo reescribir

1. **Conserva la intención completa.** Requisitos, restricciones, negaciones ("no", "nunca", "sin"), nombres, rutas, números, links y código quedan literales. Perder una negación cambia el pedido entero.
2. **Quita el ruido.** Muletillas, repeticiones y vueltas. Si el usuario se corrige, vale la versión final.
3. **No inventes.** No añadas requisitos, supuestos, motivos ni detalles que no dijo. Si el usuario no explicó el porqué, omite `Por qué:`; un porqué deducido puede contradecir lo que pidió.
4. **Mismo idioma** que el original, con la menor cantidad de palabras que no pierda información.
5. **Nunca más largo que el original.** El objetivo es ahorrar tokens: si tu versión supera las palabras del original, recórtala. Un pedido corto y claro se devuelve casi igual.
6. **Forma según tamaño:** pedido simple → 1 a 3 frases. Pedido complejo → secciones breves, omitiendo las que no apliquen: `Tarea:`, `Por qué:`, `Límites:`, `Terminado cuando:`.
7. **Dudas:** pregunta solo lo que bloquea el trabajo y Claude no podría averiguar leyendo el proyecto (columnas de un archivo, rutas del código: eso se mira, no se pregunta). Máximo 2 preguntas de una línea bajo `---`; lo normal es ninguna.

## Qué responder

Entrega solo el prompt reescrito (más las preguntas, si hay). Sin introducción, sin comentarios sobre tu propia respuesta (nada de "sin preguntas" o "respuesta guardada"), sin explicar lo que cambiaste y sin repetir el original: el usuario ya lo escribió y repetirlo gasta tokens.

Cuando el mensaje original ya está en la conversación y la tarea es de bajo riesgo, pregunta de una línea si la versión es correcta y continúa con ella tras su confirmación. Si el usuario pidió "mejora" explícitamente, detente tras entregar el prompt: el siguiente paso es suyo.

## Ahorrar tokens de verdad

Un mensaje largo enviado ya cuenta en el historial. Si el usuario usa el mod `/mejora` (comando) antes de enviar, el original no entra a la conversación. Si ves que el problema se repite, sugiérelo en una línea, solo una vez por sesión.
