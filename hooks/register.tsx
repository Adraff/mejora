import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

// ¿Hay texto en la caja del prompt? Se actualiza al teclear, dictar o pegar; el botón Mejorar
// se muestra solo cuando es true.
const hayTexto = atom({ plugin: 'mejora', key: 'hayTexto' } as const, false)

// Última mejora, para deshacer / rehacer sin escribir comandos.
const ultima = atom({ plugin: 'mejora', key: 'ultima' } as const, null)

// Marca visual del texto generado: naranja de Claude y un ✨ delante que NO es parte del texto.
const marca = (t: string) => [
  { start: 0, end: t.length, color: '#D97757' },
  { start: 0, end: 0, virtualText: '✨ mejorado · ', dimColor: true },
]

type Ultima = { original: string; mejorado: string; enMejorado: boolean; isVisible: boolean }

async function marcarTexto($: EngineInterface, texto: string) {
  const hay = texto.trim().length > 0
  if ((await read($, hayTexto)) !== hay) await update($, hayTexto, () => hay)
}

async function mejorarCaja($: EngineInterface) {
  const caja = await $.prompt.read()
  const r = await mejorar($, caja.text)
  $.ui.toast(r.text.split('\n')[0] ?? '')
}

async function deshacer($: EngineInterface) {
  const u = await read($, ultima)
  if (!u) return
  await mostrar($, u, false)
}

async function rehacer($: EngineInterface) {
  const u = await read($, ultima)
  if (u) await mostrar($, u, true)
}

// Pone en la caja el mejorado (con marca) o el original (sin marca) y lo recuerda.
async function mostrar($: EngineInterface, u: Ultima, enMejorado: boolean) {
  const f = await $.prompt.fill(
    enMejorado ? { text: u.mejorado, decorations: marca(u.mejorado) } : { text: u.original },
  )
  if (f.isFilled) {
    await update($, ultima, () => ({ ...u, enMejorado, isVisible: true }))
    await update($, hayTexto, () => true)
  }
  return f
}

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

// La app puede añadir a tu mensaje bloques propios (<system-reminder>) y envolver lo pegado en
// <pasted_content>. No son tuyos: se quitan antes de reescribir y de contar palabras.
const limpiar = (s: string) =>
  s
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
    .replace(/<\\?\/?pasted_content[^>]*>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

const palabras = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

// El último texto original de esta sesión, para "/mejora deshacer".
let original = ''

// Disparadores en el texto: "mejora: <texto>", "-mejora <texto>" y sus equivalentes en inglés.
const DISPARADOR = /^\s*(?:-(?:mejora|better)\s+|(?:mejora|better)\s*:\s*)([\s\S]+)$/i

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // La skill del plugin ya ocupa /mejora (como /mejora:mejora), así que ese registro
    // puede ser rechazado; no debe impedir que se registre el resto.
    try {
      await $.command.register({
        name: 'mejora',
        description: 'Reescribe tu prompt claro y corto. Mejor escribe "mejora: <texto>" (sin barra): así el original no se envía',
      })
    } catch {}
    try {
      await $.command.register({
        name: 'better',
        description: 'Rewrites your prompt clearly and short. Prefer typing "better: <text>" (no slash) so the original is never sent',
      })
    } catch {}
    return next(e)
  })

  // Una barra "/" hace que Claude Code guarde tu línea completa en la conversación
  // aunque el mod responda solo para ti. Estos comandos quedan como respaldo.
  on('command.run', { command: 'mejora' }, async ($, e) => mejorar($, e.args))
  on('command.run', { command: 'better' }, async ($, e) => mejorar($, e.args))

  // "mejora: <texto>" / "-mejora <texto>" (y better): se intercepta ANTES de entrar a la
  // conversación. El original no se envía y no gasta tokens.
  on('prompt.submit', async ($, e, next) => {
    const esMio = (e.origin?.kind ?? 'composer') === 'composer' && !e.command && !e.isMeta && !e.attachments?.length
    const m = esMio ? DISPARADOR.exec(limpiar(e.text)) : null
    if (m) {
      const r = await mejorar($, m[1] ?? '', true)
      return { drop: r.text }
    }
    if (!e.isMeta) {
      // Al enviar un mensaje la caja se vacía: se oculta todo. No depende de que el motor
      // avise del vaciado (en la app de escritorio no siempre llega).
      const u = await read($, ultima)
      if (u?.isVisible) await update($, ultima, () => ({ ...u, isVisible: false }))
      await update($, hayTexto, () => false)
    }
    return next(e)
  })

  // Seguir lo que hay en la caja: al teclear, dictar o pegar (prompt.edit) y al borrar o recuperar
  // historial (prompt.change).
  on('prompt.edit', async ($, e, next) => {
    const r = await next(e)
    await marcarTexto($, r.text)
    return r
  })
  on('prompt.change', async ($, e, next) => {
    await marcarTexto($, e.text)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const hay = await read($, hayTexto)
    const u = await read($, ultima)
    // Sin texto en la caja no se muestra nada: ni Mejorar ni Deshacer/Rehacer.
    if (!hay) return next(e)
    const hayUltima = !!u && u.isVisible
    const { Box, Button, Text } = $.ui.resolve(e)
    return (
      <Box>
        <Button key="mejorar" label="✨ Mejorar" onPress={() => mejorarCaja($)} />
        {hayUltima ? <Text> </Text> : null}
        {hayUltima && u?.enMejorado ? <Button key="deshacer" label="↶ Deshacer" onPress={() => deshacer($)} /> : null}
        {hayUltima && u && !u.enMejorado ? <Button key="rehacer" label="↷ Rehacer" onPress={() => rehacer($)} /> : null}
      </Box>
    )
  })
}

// `diferir`: se llama desde prompt.submit. Al devolver `drop`, Claude Code vuelve a poner el
// texto tecleado en la caja y borra lo que pintamos; por eso el relleno se hace un instante después.
async function mejorar($: EngineInterface, args: string, diferir = false) {
  const texto = limpiar(args)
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
    if (!diferir) await $.prompt.fill({ text: texto })
    return solo(`No pude mejorarlo (${r.reason}). Dejé tu texto original en la caja.`)
  }

  const [prompt, ...resto] = r.text.trim().split(/\n-{3,}\n/)
  const mejorado = (prompt ?? '').trim()
  if (!mejorado) {
    if (!diferir) await $.prompt.fill({ text: texto })
    return solo('La respuesta vino vacía. Dejé tu texto original en la caja.')
  }
  const sugerencias = resto.join('\n').trim()

  // El texto mejorado se pinta como un recuadro oscuro: así se distingue del que
  // escribes tú. Al editarlo, Claude Code quita la marca (ya no es el mejorado).
  const u = { original: texto, mejorado, enMejorado: true, isVisible: true }
  if (diferir) $.clock.after(400, () => mostrar($, u, true))
  const f = diferir ? { isFilled: true } : await mostrar($, u, true)
  const cabecera = f.isFilled
    ? `Prompt mejorado en la caja (${palabras(texto)} → ${palabras(mejorado)} palabras). Revísalo y presiona Enter.`
    : `No pude ponerlo en la caja; cópialo desde aquí:\n\n${mejorado}`
  const extra = sugerencias ? `\n\nPodrías aclarar:\n${sugerencias}` : ''
  return solo(`${cabecera}${extra}\n\nPulsa ↶ Deshacer para recuperar tu texto original.`)
}
