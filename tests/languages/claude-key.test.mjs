import test from 'node:test'
import assert from 'node:assert/strict'

const store = new Map()
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }
const { describeSampleError, getApiKey, getClaudeConnection, getSampler, setApiKey, setApiModel, testApiKey } = await import('../../src/features/languages/services/claudeAssist.ts')

const sse = (...events) => new Response(new ReadableStream({ start(controller) {
  const encoder = new TextEncoder()
  // Se parte en trozos chicos para probar que el lector une líneas cortadas.
  const body = events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('')
  for (let i = 0; i < body.length; i += 37) controller.enqueue(encoder.encode(body.slice(i, i + 37)))
  controller.close()
} }), { status: 200 })
const delta = (text) => ({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } })

test('con una clave guardada, fuera de Claude se consulta la API con esa clave y en streaming', async () => {
  setApiKey('  sk-ant-prueba-1234  ')
  assert.equal(getApiKey(), 'sk-ant-prueba-1234')
  setApiModel('sonnet')
  let request
  globalThis.fetch = async (url, init) => { request = { url, init }; return sse({ type: 'message_start' }, delta('Ciao, '), { type: 'ping' }, delta('come stai?'), { type: 'message_delta', delta: { stop_reason: 'end_turn' } }) }
  const sampler = await getSampler()
  assert.equal(await getClaudeConnection(), 'key')
  const seen = []
  const result = await sampler('Traducí: hola', { onText: ({ text }) => seen.push(text) })
  assert.deepEqual(result, { text: 'Ciao, come stai?', truncated: false })
  assert.deepEqual(seen, ['Ciao, ', 'Ciao, come stai?'])
  assert.equal(request.url, 'https://api.anthropic.com/v1/messages')
  assert.equal(request.init.headers['x-api-key'], 'sk-ant-prueba-1234')
  assert.equal(request.init.headers['anthropic-dangerous-direct-browser-access'], 'true')
  const body = JSON.parse(request.init.body)
  assert.equal(body.model, 'claude-sonnet-5-5')
  assert.equal(body.stream, true)
  // Las consultas rápidas van siempre al modelo económico.
  await sampler('x', { modelTier: 'quick' })
  assert.equal(JSON.parse(request.init.body).model, 'claude-haiku-5-5')
})

test('una respuesta cortada por el límite de tokens se informa como truncada', async () => {
  globalThis.fetch = async () => sse(delta('a'), { type: 'message_delta', delta: { stop_reason: 'max_tokens' } })
  assert.equal((await (await getSampler())('x')).truncated, true)
})

test('los errores de la API se traducen a mensajes claros', async () => {
  globalThis.fetch = async () => new Response('{"error":{"type":"authentication_error"}}', { status: 401 })
  assert.match(await testApiKey('mala'), /no es válida/u)
  globalThis.fetch = async () => new Response('{"error":{"message":"Your credit balance is too low"}}', { status: 400 })
  assert.match(await testApiKey('sin-saldo'), /saldo/u)
  globalThis.fetch = async () => new Response('', { status: 429 })
  assert.match(await testApiKey('x'), /límite/u)
  globalThis.fetch = async () => { throw new TypeError('fetch failed') }
  assert.match(await testApiKey('x'), /conexión/u)
  globalThis.fetch = async () => sse(delta('ok'))
  assert.equal(await testApiKey('buena'), '')
  assert.match(describeSampleError({ code: 'not_granted' }), /permiso/u)
})

test('al quitar la clave, fuera de Claude no queda forma de consultar', async () => {
  setApiKey('')
  assert.equal(getApiKey(), '')
  const started = Date.now()
  // Sin clave espera al visor de Claude; en los tests se corta antes con una carrera.
  const sampler = await Promise.race([getSampler(), new Promise((resolve) => setTimeout(() => resolve('esperando'), 300))])
  assert.equal(sampler, 'esperando')
  assert.ok(Date.now() - started < 2000)
})
