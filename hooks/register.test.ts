import { expect, test } from 'claude-code/testing'

test('"mejora: texto" no entra a la conversación y deja el mejorado en la caja', async ($, on) => {
  let filled = ''
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Función Python que lea el Excel.', usage: { inputTokens: 0, outputTokens: 0 } as never } }))
  on('prompt.fill', (_, e) => { filled = e.text; return { isFilled: true, text: e.text, cursor: 0 } })
  on('ui.status', () => ({ value: undefined }))
      // El motor de abajo: si el texto llegara aquí, habría entrado a la conversación.
  let entro = false
  on('prompt.submit', (_, e) => { entro = true; return { text: e.text } }) // eslint-disable-line

  const r = await $.prompt.submit({ text: 'mejora: eh quiero una función que lea el excel' } as never)

  expect(r.drop).toBeDefined()
  expect(entro).toBe(false)
  expect(filled).toBe('Función Python que lea el Excel.')
})
