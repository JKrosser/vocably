/**
 * Mini servidor de Vocably: recibe el pedido de la app, le agrega la clave de API
 * (guardada como secreto en Cloudflare) y le pasa la respuesta de Claude tal cual,
 * en streaming. La clave nunca llega al navegador del visitante.
 *
 * Límites, de afuera hacia adentro:
 *  1. Solo atiende a las páginas de ALLOWED_ORIGINS.
 *  2. 8 consultas por minuto por visitante y 60 por minuto en total.
 *  3. Solo los modelos de la app, con texto y respuesta acotados.
 *  4. El tope de gasto mensual de la consola de Anthropic, que es el corte final.
 *
 * Usa fetch directo porque solo reenvía el stream: no lee ni cambia la respuesta.
 *
 * También transcribe el dictado por voz (POST /transcribe): recibe el audio en WAV y lo pasa por
 * Whisper large v3 turbo en Workers AI, dentro de la misma cuenta de Cloudflare (no usa la clave de Anthropic).
 */

const MODELS = { haiku: 'claude-haiku-5-5', sonnet: 'claude-sonnet-5-5' }
const MAX_PROMPT_CHARS = 6000
const MAX_TOKENS = 3000
/** Whisper en Workers AI: buena calidad en los cinco idiomas y muy barato (unos USD 0,0005 por minuto). */
const WHISPER = '@cf/openai/whisper-large-v3-turbo'
/** Idiomas que acepta el dictado, con el código que entiende Whisper. */
const SPEECH_LANGUAGES = new Set(['es', 'it', 'en', 'de', 'pt'])
/** Unos dos minutos de audio en WAV de 16 kHz mono. */
const MAX_AUDIO_BYTES = 4_000_000

/** Pasa bytes a base64 de a pedazos (un solo String.fromCharCode con todo el audio desborda la pila). */
function toBase64(bytes) {
  let binary = ''
  for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000))
  return btoa(binary)
}

async function transcribe(request, env, reply, cors) {
  if (!env.AI) return reply(503, 'not_configured', 'Falta Workers AI en el servidor.')
  const language = new URL(request.url).searchParams.get('lang') ?? ''
  if (!SPEECH_LANGUAGES.has(language)) return reply(400, 'bad_request', 'Idioma no soportado.')
  const audio = new Uint8Array(await request.arrayBuffer())
  if (audio.length < 1000) return reply(400, 'no_speech', 'El audio está vacío.')
  if (audio.length > MAX_AUDIO_BYTES) return reply(413, 'too_long', 'El audio es demasiado largo.')
  try {
    const result = await env.AI.run(WHISPER, { audio: toBase64(audio), task: 'transcribe', language, vad_filter: true })
    return Response.json({ text: typeof result?.text === 'string' ? result.text.trim() : '' }, { headers: { ...cors, 'cache-control': 'no-store' } })
  } catch {
    return reply(502, 'api_error', 'No se pudo transcribir el audio.')
  }
}

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((origin) => origin.trim()).filter(Boolean)
    const origin = request.headers.get('origin') ?? ''
    const cors = allowed.includes(origin)
      ? { 'access-control-allow-origin': origin, 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' }
      : {}
    const reply = (status, code, message) => Response.json({ error: { code, message } }, { status, headers: cors })

    if (!allowed.includes(origin)) return reply(403, 'forbidden', 'Origen no permitido.')
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'access-control-max-age': '86400' } })
    if (request.method !== 'POST') return reply(405, 'method', 'Solo POST.')

    const visitor = request.headers.get('cf-connecting-ip') ?? 'desconocido'
    if (new URL(request.url).pathname === '/transcribe') {
      const { success } = await env.PER_VISITOR.limit({ key: `voz:${visitor}` })
      if (!success) return reply(429, 'rate_limited', 'Demasiados dictados por ahora.')
      return transcribe(request, env, reply, cors)
    }

    if (!env.ANTHROPIC_API_KEY) return reply(503, 'not_configured', 'Falta la clave de API en el servidor.')

    const [perVisitor, total] = await Promise.all([env.PER_VISITOR.limit({ key: visitor }), env.TOTAL.limit({ key: 'todos' })])
    if (!perVisitor.success || !total.success) return reply(429, 'rate_limited', 'Demasiadas consultas por ahora.')

    let body
    try { body = await request.json() } catch { return reply(400, 'bad_request', 'Pedido inválido.') }
    const model = MODELS[body?.model]
    const prompt = typeof body?.prompt === 'string' ? body.prompt : ''
    if (!model || !prompt.trim() || prompt.length > MAX_PROMPT_CHARS) return reply(400, 'bad_request', 'Pedido inválido.')

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: MAX_TOKENS, stream: true, messages: [{ role: 'user', content: prompt }] }),
    })
    if (!upstream.ok || !upstream.body) {
      // No se reenvía el detalle de Anthropic: puede nombrar la cuenta o el saldo.
      const code = upstream.status === 429 ? 'rate_limited' : 'api_error'
      return reply(upstream.status === 429 ? 429 : 502, code, 'Claude no respondió.')
    }
    return new Response(upstream.body, { status: 200, headers: { ...cors, 'content-type': 'text/event-stream', 'cache-control': 'no-store' } })
  },
}
