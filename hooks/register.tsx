import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

// Un mensaje se considera "demasiado largo" a partir de estas palabras.
const MAX_PALABRAS = 120

// Texto largo en espera de que elijas: mejorarlo o enviarlo igual.
const pending = atom({ plugin: 'mejora', key: 'pending' } as const, null)

const SYSTEM = `Reescribes prompts que una persona dictó o escribió de corrido para enviarlos a un asistente de programación con IA.

Reglas:
- Conserva TODA la intención: requisitos, restricciones, negaciones ("no", "nunca", "sin"), nombres, rutas, números, links y código literal, exactamente como están.
- Elimina muletillas, repeticiones e idas y vueltas. Si la persona se corrige, quédate con su versión final.
- Corrige errores evidentes de transcripción de voz.
- No inventes requisitos, motivos ni comparaciones: nada que la persona no dijo. Si no explicó el porqué, omite "Por qué:".
- Escribe en el mismo idioma que el texto original.
- El resultado NUNCA debe tener más palabras que el original. Un pedido corto y claro se devuelve casi igual.
- Si el pedido es simple, escribe de 1 a 3 frases directas. Si es complejo, usa secciones breves con estos títulos y omite las que no apliquen: "Tarea:", "Por qué:", "Límites:", "Terminado cuando:".

Formato de salida:
- Primero, solo el prompt reescrito, sin introducción ni comillas.
- Solo si falta algo que bloquea el trabajo y el asistente no podría averiguar mirando el proyecto, agrega una línea con "---" y hasta 2 preguntas de una línea en viñetas ("- "). Lo normal es no agregar nada después del prompt.`

const palabras = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

// El último texto original de esta sesión, para "/mejora deshacer".
let original = ''

// Textos que /mejora ya produjo: al enviarlos no se vuelve a avisar de "mensaje largo".
const mejorados = new Set<string>()

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'mejora',
      description: 'Reescribe tu prompt claro y corto, y lo deja en la caja. Mejor escribe "mejora: <texto>" (sin barra): así el original no se envía',
    })
    await $.command.register({
      name: 'better',
      description: 'Rewrites your prompt clearly and short. Prefer typing "better: <text>" (no slash) so the original is never sent',
    })
    return next(e)
  })

  // Una barra "/" hace que Claude Code guarde tu línea completa en la conversación
  // aunque el mod responda solo para ti. Estos comandos quedan como respaldo.
  on('command.run', { command: 'mejora' }, async ($, e) => mejorar($, e.args))
  on('command.run', { command: 'better' }, async ($, e) => mejorar($, e.args))

  // Aviso de mensaje largo: el texto NO entra a la conversación (no gasta
  // tokens ni queda en el historial) hasta que elijas.
  let avisado = ''
  on('prompt.submit', async ($, e, next) => {
    const esMio = (e.origin?.kind ?? 'composer') === 'composer' && !e.command && !e.isMeta && !e.attachments?.length
    // "mejora: <texto>" o "better: <texto>": se intercepta ANTES de entrar a la
    // conversación. El original no se envía y no gasta tokens.
    const m = esMio ? /^\s*(mejora|better)\s*:\s*([\s\S]+)$/i.exec(e.text) : null
    if (m) {
      const r = await mejorar($, m[2] ?? '')
      return { drop: r.text }
    }
    const n = palabras(e.text)
    if (esMio && mejorados.has(e.text.trim())) return next(e)
    if (!esMio || n <= MAX_PALABRAS || e.text.startsWith('/')) return next(e)
    // Segundo Enter con el mismo texto = "enviar igual".
    if (e.text === avisado) {
      avisado = ''
      await update($, pending, () => null)
      return next(e)
    }
    avisado = e.text
    await update($, pending, () => e.text)
    await $.prompt.fill({ text: e.text }) // el texto vuelve a la caja, nada se pierde
    return { drop: `Mensaje largo (${n} palabras). Usa el botón "Mejorar" sobre la caja, o presiona Enter otra vez para enviarlo tal cual.` }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const texto = await read($, pending)
    if (texto === null) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const cerrar = () => update($, pending, () => null)
    // "Ignorar" cierra la barra pero deja `avisado` intacto: el siguiente Enter envía el texto tal cual.
    return (
      <Box>
        <Text dimColor>Mensaje largo ({palabras(texto)} palabras): mejorarlo ahorra tokens. </Text>
        <Button
          key="mejorar"
          label="Mejorar con /mejora"
          onPress={async () => {
            avisado = ''
            await cerrar()
            const r = await mejorar($, texto)
            $.ui.toast(r.text.split('\n')[0] ?? '')
          }}
        />
        <Button key="cerrar" label="Ignorar" onPress={cerrar} />
      </Box>
    )
  })
}

async function mejorar($: EngineInterface, args: string) {
  const texto = args.trim()
  const solo = (text: string) => ({ text, isTextDisplayOnly: true as const })

  if (['deshacer', 'undo'].includes(texto.toLowerCase())) {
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
  if (f.isFilled) mejorados.add(mejorado)
  const cabecera = f.isFilled
    ? `Prompt mejorado en la caja (${palabras(texto)} → ${palabras(mejorado)} palabras). Revísalo y presiona Enter.`
    : `No pude ponerlo en la caja; cópialo desde aquí:\n\n${mejorado}`
  const extra = sugerencias ? `\n\nPodrías aclarar:\n${sugerencias}` : ''
  return solo(`${cabecera}${extra}\n\nEscribe "mejora: deshacer" para recuperar tu texto original.`)
}
