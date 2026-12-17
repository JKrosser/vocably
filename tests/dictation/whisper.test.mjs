import test from 'node:test'
import assert from 'node:assert/strict'

const { encodeWav, transcribeWav, whisperLanguage } = await import('../../src/features/dictation/recorder.ts')
const worker = (await import('../../worker/src/index.js')).default

test('WAV mono de 16 bits con cabecera correcta', () => {
  const wav = new DataView(encodeWav(new Float32Array([0, 1, -1, 0.5]), 16000))
  assert.equal(wav.byteLength, 44 + 8)
  assert.equal(String.fromCharCode(wav.getUint8(0), wav.getUint8(1), wav.getUint8(2), wav.getUint8(3)), 'RIFF')
  assert.equal(wav.getUint16(22, true), 1, 'mono')
  assert.equal(wav.getUint32(24, true), 16000)
  assert.equal(wav.getInt16(46, true), 32767)
  assert.equal(wav.getInt16(48, true), -32768)
})

test('código de idioma para Whisper', () => {
  assert.equal(whisperLanguage('it-IT'), 'it')
  assert.equal(whisperLanguage('pt-BR'), 'pt')
  assert.equal(whisperLanguage('es-AR'), 'es')
})

test('la app interpreta las respuestas del servidor', async (t) => {
  const reply = (status, body) => { globalThis.fetch = async () => new Response(JSON.stringify(body), { status }) }
  t.after(() => { delete globalThis.fetch })
  reply(200, { text: ' Io parla italiano ' })
  assert.deepEqual(await transcribeWav('https://x.workers.dev', new ArrayBuffer(8), 'it-IT'), { status: 'ready', text: 'Io parla italiano' })
  reply(400, { error: { code: 'bad_request' } })
  assert.deepEqual(await transcribeWav('https://x.workers.dev', new ArrayBuffer(8), 'it-IT'), { status: 'error', error: 'server-off' })
  reply(429, { error: { code: 'rate_limited' } })
  assert.deepEqual(await transcribeWav('https://x.workers.dev', new ArrayBuffer(8), 'it-IT'), { status: 'error', error: 'rate-limited' })
  reply(200, { text: '' })
  assert.deepEqual(await transcribeWav('https://x.workers.dev', new ArrayBuffer(8), 'it-IT'), { status: 'error', error: 'no-speech' })
  globalThis.fetch = async () => { throw new TypeError('offline') }
  assert.deepEqual(await transcribeWav('https://x.workers.dev', new ArrayBuffer(8), 'it-IT'), { status: 'error', error: 'network' })
})

const origin = 'https://jkrosser.github.io'
const env = (ai) => ({ ALLOWED_ORIGINS: origin, AI: ai, PER_VISITOR: { limit: async () => ({ success: true }) }, TOTAL: { limit: async () => ({ success: true }) } })
const audio = (bytes) => new Request('https://w.dev/transcribe?lang=it', { method: 'POST', headers: { origin, 'content-type': 'audio/wav' }, body: new Uint8Array(bytes) })

test('el servidor transcribe con Whisper en el idioma pedido', async () => {
  let call
  const response = await worker.fetch(audio(5000), env({ run: async (model, input) => { call = { model, input }; return { text: ' Ciao ' } } }))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { text: 'Ciao' })
  assert.equal(call.model, '@cf/openai/whisper-large-v3-turbo')
  assert.equal(call.input.language, 'it')
  assert.equal(Buffer.from(call.input.audio, 'base64').length, 5000)
  assert.equal(response.headers.get('access-control-allow-origin'), origin)
})

test('el servidor rechaza idioma raro, audio vacío y origen ajeno', async () => {
  const ai = { run: async () => ({ text: 'x' }) }
  assert.equal((await worker.fetch(new Request('https://w.dev/transcribe?lang=xx', { method: 'POST', headers: { origin }, body: new Uint8Array(5000) }), env(ai))).status, 400)
  assert.equal((await worker.fetch(audio(10), env(ai))).status, 400)
  assert.equal((await worker.fetch(new Request('https://w.dev/transcribe?lang=it', { method: 'POST', headers: { origin: 'https://otro.com' }, body: new Uint8Array(5000) }), env(ai))).status, 403)
  assert.equal((await worker.fetch(audio(5000), env(undefined))).status, 503)
})
