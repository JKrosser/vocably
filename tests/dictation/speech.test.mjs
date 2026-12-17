import test from 'node:test'
import assert from 'node:assert/strict'

// Reconocimiento falso: cada instancia se guarda para manejarla desde el test.
const instances = []
class FakeRecognition {
  constructor() { instances.push(this); this.started = false }
  start() { this.started = true }
  stop() { queueMicrotask(() => this.onend?.()) }
  abort() {}
  emit(results) {
    this.onresult?.({ resultIndex: 0, results: Object.assign(results.map(([text, isFinal]) => Object.assign([{ transcript: text }], { isFinal })), {}) })
  }
}
globalThis.webkitSpeechRecognition = FakeRecognition

const { classifyError, joinSpeech, startDictation, tidyTranscript, dictationBlocker } = await import('../../src/features/dictation/speech.ts')

const tick = () => new Promise((resolve) => setTimeout(resolve, 0))
function collect() {
  const log = { finals: [], errors: [], ended: 0 }
  return { log, callbacks: { onInterim: () => {}, onFinal: (t) => log.finals.push(t), onError: (e) => log.errors.push(e), onEnd: () => { log.ended++ } } }
}

test('detecta el soporte del navegador', () => {
  assert.equal(dictationBlocker(), null)
})

test('traduce los errores del navegador', () => {
  assert.equal(classifyError('service-not-allowed'), 'not-allowed')
  assert.equal(classifyError('network'), 'network')
  assert.equal(classifyError('language-not-supported'), 'language')
  assert.equal(classifyError('otro'), 'unknown')
})

test('formato mínimo sin tocar palabras', () => {
  assert.equal(tidyTranscript('  io parla   italiano ', 'it-IT'), 'Io parla italiano.')
  assert.equal(tidyTranscript('wie geht es dir?', 'de-DE'), 'Wie geht es dir?')
  assert.equal(tidyTranscript('', 'en-US'), '')
  assert.equal(joinSpeech('Ciao.', ' come stai '), 'Ciao. come stai')
  assert.equal(joinSpeech('', 'hola'), 'hola')
})

test('usa el idioma pedido, escucha de a una frase y vuelve a empezar sola', async () => {
  instances.length = 0
  const { log, callbacks } = collect()
  const stop = startDictation('it-IT', callbacks)
  const first = instances[0]
  assert.equal(first.lang, 'it-IT')
  assert.equal(first.continuous, false)
  first.emit([['io parla', true]])
  first.onend()
  assert.equal(instances.length, 2, 'reinicia tras el primer tramo')
  instances[1].emit([['italiano', true]])
  stop()
  await tick()
  assert.deepEqual(log.finals, ['io parla', 'italiano'])
  assert.equal(log.ended, 1)
  assert.deepEqual(log.errors, [])
})

test('no pierde lo último si el navegador corta sin marcarlo como final', async () => {
  instances.length = 0
  const { log, callbacks } = collect()
  const stop = startDictation('de-DE', callbacks)
  instances[0].emit([['ich wohne seid', false]])
  stop()
  await tick()
  assert.deepEqual(log.finals, ['ich wohne seid'])
  assert.equal(log.ended, 1)
})

test('sin permiso de micrófono avisa y termina', async () => {
  instances.length = 0
  const { log, callbacks } = collect()
  startDictation('en-US', callbacks)
  instances[0].onerror({ error: 'not-allowed' })
  instances[0].onend()
  assert.deepEqual(log.errors, ['not-allowed'])
  assert.equal(log.ended, 1)
  assert.equal(instances.length, 1, 'no reintenta')
})

test('si nunca se escucha nada, avisa después de unos reintentos', () => {
  instances.length = 0
  const { log, callbacks } = collect()
  startDictation('pt-BR', callbacks)
  for (let i = 0; i < 10 && log.ended === 0; i++) { const r = instances.at(-1); r.onerror({ error: 'no-speech' }); r.onend() }
  assert.deepEqual(log.errors, ['no-speech'])
  assert.equal(log.ended, 1)
})
