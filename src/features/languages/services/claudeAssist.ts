/**
 * Acceso a Claude. Hay dos caminos, en este orden:
 *  1. La cuenta de Claude de quien abre la página publicada como artifact (capacidad «sample»).
 *     El consumo va a los límites de esa persona, no a los de quien creó la app.
 *  2. Fuera de Claude (APK, archivo HTML, `npm run dev`), una clave de API propia guardada en el dispositivo.
 *  3. En la demo pública (GitHub Pages), el mini servidor de demo (worker/): usa la clave de quien hizo la app,
 *     con límites de uso, sin que el visitante tenga que configurar nada.
 * Sin ninguno, todo devuelve null y cada pantalla muestra su alternativa sin conexión.
 */

export type SampleResult = { text: string; truncated?: boolean }
export type Sampler = (input: string, options?: { modelTier?: 'quick' | 'default' | 'complex'; cache?: boolean; signal?: AbortSignal; onText?: (update: { text: string; delta: string }) => void }) => Promise<SampleResult>
/**
 * 'guest': la página está abierta dentro de Claude, pero esta persona no tiene habilitado usar Claude en ella.
 * 'demo': la demo pública consulta a Claude a través del mini servidor de demo.
 */
export type ClaudeConnection = 'account' | 'key' | 'demo' | 'guest' | 'none'
export type ApiModel = 'haiku' | 'sonnet'
type ClaudeHost = { use?: (name: string) => Promise<unknown> }

const KEY_STORE = 'vocably.claude.apiKey'
const MODEL_STORE = 'vocably.claude.model'
/** Aviso para que las pantallas vuelvan a consultar el estado cuando se guarda o se quita la clave. */
export const CLAUDE_CHANGED = 'vocably:claude'
/** Pide abrir la ventana «Conectar con Claude» desde cualquier pantalla. */
export const CLAUDE_OPEN = 'vocably:claude-open'
export const openClaudeConnection = () => { globalThis.dispatchEvent?.(new Event(CLAUDE_OPEN)) }
/** Dirección de Vocably dentro de Claude: ahí se usa con la cuenta de cada persona. */
export const VOCABLY_IN_CLAUDE = 'https://claude.ai/artifact/8ruw9Aj1FG1DEzFLQpnCzN'
const MODEL_IDS: Readonly<Record<ApiModel, string>> = { haiku: 'claude-haiku-5-5', sonnet: 'claude-sonnet-5-5' }
/** Dirección del mini servidor de demo. Se define al armar la app (variable VITE_CLAUDE_PROXY); vacía, no se usa. */
const DEMO_PROXY = (import.meta.env?.VITE_CLAUDE_PROXY ?? '').trim()
/** true en la demo pública: la versión armada con el mini servidor de demo. */
export const IS_PUBLIC_DEMO = DEMO_PROXY !== ''
/** Dirección del mini servidor (también transcribe el dictado), o '' si esta versión no lo usa. */
export const demoProxyUrl = (): string => DEMO_PROXY
/** Modelo de la demo pública: el económico, para que los créditos rindan. */
const DEMO_MODEL: ApiModel = 'haiku'

let samplerPromise: Promise<Sampler | null> | undefined
let connection: ClaudeConnection = 'none'

/** false solo si se sabe que la app no corre dentro de otra página (así se muestra un artifact en Claude). */
function insideFrame(): boolean {
  try { return globalThis.window === undefined || window.self !== window.top } catch { return true }
}

function host(): ClaudeHost | undefined {
  return (globalThis as { claude?: ClaudeHost }).claude
}
const read = (key: string) => { try { return globalThis.localStorage?.getItem(key) ?? '' } catch { return '' } }

export function getApiKey(): string { return read(KEY_STORE).trim() }
export function getApiModel(): ApiModel { return read(MODEL_STORE) === 'sonnet' ? 'sonnet' : 'haiku' }

/** Guarda (o quita, con una cadena vacía) la clave de API. Queda solo en este dispositivo. */
export function setApiKey(key: string): void {
  try { if (key.trim()) localStorage.setItem(KEY_STORE, key.trim()); else localStorage.removeItem(KEY_STORE) } catch { /* sin almacenamiento local */ }
  samplerPromise = undefined
  globalThis.dispatchEvent?.(new Event(CLAUDE_CHANGED))
}
export function setApiModel(model: ApiModel): void {
  try { localStorage.setItem(MODEL_STORE, model) } catch { /* sin almacenamiento local */ }
}

/** Sampler que llama a la API de Anthropic con la clave de la persona, con la respuesta en streaming. */
function keySampler(apiKey: string): Sampler {
  return streamSampler((input, options) => fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST', signal: options.signal,
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: options.modelTier === 'quick' ? MODEL_IDS.haiku : MODEL_IDS[getApiModel()], max_tokens: 3000, stream: true, messages: [{ role: 'user', content: input }] }),
  }))
}

/** Sampler de la demo pública: le manda el texto al mini servidor, que agrega la clave y devuelve el mismo stream. */
function demoSampler(url: string): Sampler {
  return streamSampler((input, options) => fetch(url, {
    method: 'POST', signal: options.signal,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model: DEMO_MODEL, prompt: input }),
  }))
}

type SampleOptions = NonNullable<Parameters<Sampler>[1]>
/** Lee la respuesta en streaming de la API de Anthropic (directa o pasada por el mini servidor). */
function streamSampler(send: (input: string, options: SampleOptions) => Promise<Response>): Sampler {
  return async (input, options = {}) => {
    let response: Response
    try {
      response = await send(input, options)
    } catch (error) {
      if ((error as { name?: string } | null)?.name === 'AbortError') throw error
      throw { code: 'network', message: 'Sin conexión con la API.' }
    }
    if (!response.ok || !response.body) {
      const detail = await response.text().catch(() => '')
      const code = response.status === 401 ? 'bad_key' : response.status === 403 ? (/forbidden/u.test(detail) ? 'api_error' : 'bad_key') : response.status === 429 ? 'rate_limited' : /credit|billing|balance/iu.test(detail) ? 'no_credit' : 'api_error'
      throw { code, message: detail.slice(0, 300) }
    }
    const reader = response.body.getReader(), decoder = new TextDecoder()
    let buffer = '', text = '', truncated = false
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      for (const line of lines) {
        if (!line.startsWith('data:')) continue
        let event: { type?: string; delta?: { type?: string; text?: string; stop_reason?: string }; error?: { type?: string; message?: string } }
        try { event = JSON.parse(line.slice(5)) } catch { continue }
        if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta' && event.delta.text) {
          text += event.delta.text
          options.onText?.({ text, delta: event.delta.text })
        } else if (event.type === 'message_delta' && event.delta?.stop_reason === 'max_tokens') truncated = true
        else if (event.type === 'error') throw { code: event.error?.type === 'rate_limit_error' ? 'rate_limited' : 'api_error', message: event.error?.message ?? '', text }
      }
    }
    return { text, truncated }
  }
}

/**
 * Devuelve cómo consultar a Claude, o null si no hay forma.
 * Dentro de Claude espera al visor hasta 10 s, como indica el contrato de la página; si hay una clave guardada,
 * espera mucho menos antes de usarla. Un resultado sin Claude no se guarda: el próximo intento vuelve a probar.
 */
export function getSampler(): Promise<Sampler | null> {
  samplerPromise ??= (async () => {
    const key = getApiKey()
    // El visor de Claude se presenta, a lo sumo, 10 s después de cargar la página: pasado ese plazo no se espera más.
    // Fuera de un marco (la demo pública, el APK) no hay visor que esperar.
    const sinceLoad = globalThis.performance?.now() ?? 0
    const patience = insideFrame() ? Math.max(0, (key ? 1500 : 10000) - sinceLoad) : 0
    for (let waited = 0; !host()?.use && waited < patience; waited += 200) await new Promise((resolve) => setTimeout(resolve, 200))
    const api = host()
    if (api?.use) {
      try {
        // Se llama como método para conservar «this» en el objeto que expone Claude.
        const sampler = await api.use.call(api, 'sample')
        if (typeof sampler === 'function') { connection = 'account'; return sampler as Sampler }
      } catch { /* sigue con la clave, si hay */ }
    }
    if (key) { connection = 'key'; return keySampler(key) }
    if (DEMO_PROXY && !api?.use) { connection = 'demo'; return demoSampler(DEMO_PROXY) }
    connection = api?.use ? 'guest' : 'none'
    return null
  })()
  const pending = samplerPromise
  void pending.then((sampler) => { if (!sampler && samplerPromise === pending) samplerPromise = undefined })
  return pending
}

/** Con qué se está consultando a Claude: la cuenta de quien abrió la app, una clave propia, la demo o nada. */
export async function getClaudeConnection(): Promise<ClaudeConnection> {
  await getSampler()
  return connection
}

/** Prueba una clave con una consulta mínima. Devuelve '' si anda, o el mensaje de error. */
export async function testApiKey(key: string): Promise<string> {
  try {
    const result = await keySampler(key.trim())('Respondé solo con la palabra: ok', { modelTier: 'quick' })
    return result.text.trim() ? '' : 'La API respondió vacío. Probá de nuevo.'
  } catch (error) {
    return describeSampleError(error)
  }
}

/** Extrae el primer objeto JSON de una respuesta (tolera texto o bloques de código alrededor). */
export function parseJsonObject<T>(text: string): T | undefined {
  const start = text.indexOf('{'), end = text.lastIndexOf('}')
  if (start < 0 || end <= start) return undefined
  try { return JSON.parse(text.slice(start, end + 1)) as T } catch { return undefined }
}

/** Mensaje legible para los rechazos de la capacidad (sin permiso, límite de uso, etc.). */
export function describeSampleError(error: unknown): string {
  const code = (error as { code?: string } | null)?.code
  if (code === 'not_granted') return 'Claude no tiene permiso en esta página. Volvé a intentarlo y aceptá el aviso de permiso.'
  if (code === 'rate_limited') return connection === 'demo' ? 'La demo tiene un límite de consultas por minuto. Probá de nuevo en un rato.' : 'Se alcanzó el límite de consultas por ahora. Probá de nuevo en unos minutos.'
  if (code === 'bad_key') return 'La clave de API no es válida o fue revocada. Revisala en «Conexión con Claude».'
  if (code === 'no_credit') return 'Tu cuenta de la API no tiene saldo. Cargá crédito en la consola de Anthropic.'
  if (code === 'network') return 'No hay conexión a internet o la API no respondió.'
  return 'No se pudo consultar a Claude. Probá de nuevo.'
}
