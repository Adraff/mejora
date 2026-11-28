import type { EngineInterface, Register } from 'claude-code'

const SYSTEM = `Reescribes prompts que una persona dictó o escribió de corrido para enviarlos a un asistente de programación con IA.

Reglas:
- Conserva TODA la intención: requisitos, restricciones, negaciones ("no", "nunca", "sin"), nombres, rutas, números, links y código literal, exactamente como están.
- Elimina muletillas, repeticiones e idas y vueltas. Si la persona se corrige, quédate con su versión final.
- Corrige errores evidentes de transcripción de voz.
- No inventes requisitos ni agregues nada que la persona no dijo.
- Escribe en el mismo idioma que el texto original.
- Usa la menor cantidad de palabras posible sin perder información.
- Si el pedido es simple, escribe de 1 a 3 frases directas. Si es complejo, usa secciones breves con estos títulos y omite las que no apliquen: "Tarea:", "Por qué:", "Límites:", "Terminado cuando:".

Formato de salida:
- Primero, solo el prompt reescrito, sin introducción ni comillas.
- Si falta definir algo importante que cambiaría el resultado, agrega una línea con "---" y debajo hasta 2 sugerencias breves en viñetas ("- "). Si no falta nada, no agregues nada después del prompt.`

const palabras = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

// El último texto original de esta sesión, para "/mejora deshacer".
let original = ''

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'mejora',
      description: 'Reescribe tu prompt claro y corto, y lo deja en la caja para revisar ("/mejora deshacer" recupera el original)',
    })
    return next(e)
  })

  on('command.run', { command: 'mejora' }, async ($, e) => mejorar($, e.args))
}

async function mejorar($: EngineInterface, args: string) {
  const texto = args.trim()
  const solo = (text: string) => ({ text, isTextDisplayOnly: true as const })

  if (texto.toLowerCase() === 'deshacer') {
    if (!original) return solo('No hay ningún texto original guardado en esta sesión.')
    const f = await $.prompt.fill({ text: original })
    return solo(f.isFilled ? 'El texto original volvió a la caja.' : `No pude ponerlo en la caja. Original:\n\n${original}`)
  }

  if (!texto) return solo('Uso: /mejora <lo que quieres pedir, dictado o escrito como salga>')

  original = texto
  $.ui.status('Mejorando el prompt…')
  const r = await $.model.complete({
    model: 'haiku',
    system: SYSTEM,
    prompt: texto,
    maxTokens: 2000,
    effort: 'low',
    timeoutMs: 45000,
  })
  $.ui.status(undefined)

  if (!r.isAnswered) {
    await $.prompt.fill({ text: texto })
    return solo(`No pude mejorarlo (${r.reason}). Dejé tu texto original en la caja.`)
  }

  const [prompt, ...resto] = r.text.trim().split(/\n-{3,}\n/)
  const mejorado = (prompt ?? '').trim()
  if (!mejorado) {
    await $.prompt.fill({ text: texto })
    return solo('La respuesta vino vacía. Dejé tu texto original en la caja.')
  }
  const sugerencias = resto.join('\n').trim()

  const f = await $.prompt.fill({ text: mejorado })
  const cabecera = f.isFilled
    ? `Prompt mejorado en la caja (${palabras(texto)} → ${palabras(mejorado)} palabras). Revísalo y presiona Enter.`
    : `No pude ponerlo en la caja; cópialo desde aquí:\n\n${mejorado}`
  const extra = sugerencias ? `\n\nPodrías aclarar:\n${sugerencias}` : ''
  return solo(`${cabecera}${extra}\n\n/mejora deshacer recupera tu texto original.`)
}
