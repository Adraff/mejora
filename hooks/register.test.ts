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

test('mensaje largo: el primer Enter avisa, el segundo lo envía tal cual', async ($, on) => {
  let enviados = 0
  on('prompt.fill', (_, e) => ({ isFilled: true, text: e.text, cursor: 0 }))
  on('prompt.submit', (_, e) => { enviados += 1; return { text: e.text } })

  const largo = Array(130).fill('palabra').join(' ')
  const a = await $.prompt.submit({ text: largo } as never)
  expect(a.drop).toBeDefined()
  expect(enviados).toBe(0)

  const b = await $.prompt.submit({ text: largo } as never)
  expect(b.drop).toBeUndefined()
  expect(enviados).toBe(1)
})

test('un texto ya mejorado se envía sin volver a avisar', async ($, on) => {
  const largo = Array(130).fill('palabra').join(' ')
  let enviados = 0
  on('model.complete', () => ({ value: { isAnswered: true, text: largo, usage: {} as never } }))
  on('prompt.fill', (_, e) => ({ isFilled: true, text: e.text, cursor: 0 }))
  on('ui.status', () => ({ value: undefined }))
  on('prompt.submit', (_, e) => { enviados += 1; return { text: e.text } })

  await $.prompt.submit({ text: 'mejora: algo' } as never) // lo mejora (sigue siendo largo)
  const r = await $.prompt.submit({ text: largo } as never) // el usuario lo envía
  expect(r.drop).toBeUndefined()
  expect(enviados).toBe(1)
})
