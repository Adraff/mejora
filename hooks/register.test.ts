import { expect, test } from 'claude-code/testing'
declare const setTimeout: (f: (v?: never) => void, ms: number) => unknown

test('"mejora: texto" no entra a la conversación y deja el mejorado en la caja', async ($, on) => {
  on('clock.after', () => ({ value: undefined }))
  let filled = ''
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Función Python que lea el Excel.', usage: { inputTokens: 0, outputTokens: 0 } as never } }))
  on('prompt.fill', (_, e) => { filled = e.text; return { isFilled: true, text: e.text, cursor: 0 } })
  on('ui.status', () => ({ value: undefined }))
      // El motor de abajo: si el texto llegara aquí, habría entrado a la conversación.
  let entro = false
  on('prompt.submit', (_, e) => { entro = true; return { text: e.text } }) // eslint-disable-line

  const r = await $.prompt.submit({ text: 'mejora: eh quiero una función que lea el excel' } as never)
  await new Promise(res => setTimeout(res, 50))

  expect(r.drop).toBeDefined()
  expect(entro).toBe(false)
  expect(filled).toBe('Función Python que lea el Excel.')
})

test('tras mejorar la barra ofrece Deshacer; al pulsarlo, Rehacer', async ($, on) => {
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('clock.after', () => ({ value: undefined }))
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Versión mejorada.', usage: {} as never } }))
  on('prompt.fill', (_, e) => ({ isFilled: true, text: e.text, cursor: 0 }))
  on('ui.status', () => ({ value: undefined }))

  await $.prompt.submit({ text: 'mejora: texto original dictado' } as never)
  await new Promise(res => setTimeout(res, 50))

  const ui = await $.ui.mount({
    plugin: 'mejora', component: 'AbovePrompt', requestId: 'mejora', surface: 'terminal',
    props: { hasSurvey: false, bodyColumns: 80, view: {} },
  } as never)
  expect(await ui.find({ type: 'Button', text: /Deshacer/ })).toBeTruthy()
  await ui.press({ key: 'deshacer' })
  expect(await ui.find({ type: 'Button', text: /Rehacer/ })).toBeTruthy()
  await ui.unmount()

  // Al enviar el mensaje la caja queda vacía: no debe quedar ningún botón.
  await $.prompt.submit({ text: 'Versión mejorada.' } as never)
  const despues = await $.ui.mount({
    plugin: 'mejora', component: 'AbovePrompt', requestId: 'mejora', surface: 'terminal',
    props: { hasSurvey: false, bodyColumns: 80, view: {} },
  } as never)
  expect(await despues.find({ type: 'Button', text: /Mejorar|Deshacer|Rehacer/ })).toBeFalsy()
  await despues.unmount()
})

test('los bloques que añade la app no llegan al reescritor ni al resultado', async ($, on) => {
  on('clock.after', () => ({ value: undefined }))
  let enviado = ''
  on('model.complete', (_, e) => { enviado = (e as { prompt: string }).prompt; return { value: { isAnswered: true, text: 'Listo.', usage: {} as never } } })
  on('prompt.fill', (_, e) => ({ isFilled: true, text: e.text, cursor: 0 }))
  on('ui.status', () => ({ value: undefined }))

  await $.prompt.submit({
    text: 'mejora: <pasted_content id="a1">hola mundo</pasted_content id="a1">\n\n<system-reminder>\nSession workspace: secreto\n</system-reminder>',
  } as never)

  expect(enviado).toBe('hola mundo')
})

const MONTAR = (surface: string) => ({
  plugin: 'mejora', component: 'AbovePrompt', requestId: 'mejora', surface,
  props: { hasSurvey: false, bodyColumns: 80, view: {} },
}) as never

test('el botón Mejorar aparece con texto en la caja y se oculta al vaciarla, en todas las superficies', async ($, on) => {
  on('prompt.edit', (_, e) => ({ text: e.text, cursor: e.cursor }))
  const editor = $.prompt as unknown as { edit: (a: unknown) => Promise<{ text: string }> }
  const escribir = (text: string) =>
    editor.edit({ origin: { kind: 'composer' }, text, cursor: 0, start: 0, end: 0, inputText: '' })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    let ui = await $.ui.mount(MONTAR(surface))
    expect(await ui.find({ type: 'Button', text: /Mejorar/ })).toBeFalsy()
    await ui.unmount()

    await escribir('hola, quiero que eh hagas algo')
    ui = await $.ui.mount(MONTAR(surface))
    expect(await ui.find({ type: 'Button', text: /Mejorar/ })).toBeTruthy()
    await ui.unmount()

    await escribir('   ')
    ui = await $.ui.mount(MONTAR(surface))
    expect(await ui.find({ type: 'Button', text: /Mejorar/ })).toBeFalsy()
    await ui.unmount()
  }
})

test('"-mejora texto" también se intercepta y no entra a la conversación', async ($, on) => {
  on('clock.after', () => ({ value: undefined }))
  let entro = false
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Listo.', usage: {} as never } }))
  on('prompt.fill', (_, e) => ({ isFilled: true, text: e.text, cursor: 0 }))
  on('ui.status', () => ({ value: undefined }))
  on('prompt.submit', (_, e) => { entro = true; return { text: e.text } })

  const r = await $.prompt.submit({ text: '-mejora eh quiero que me expliques esto' } as never)
  expect(r.drop).toBeDefined()
  expect(entro).toBe(false)

  const q = await $.prompt.submit({ text: 'un mensaje normal' } as never)
  expect(q.drop).toBeUndefined()
  expect(entro).toBe(true)
})
