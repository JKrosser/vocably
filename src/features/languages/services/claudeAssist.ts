/**
 * Acceso a Claude desde la página publicada como artifact (capacidad «sample»).
 * Fuera de Claude (por ejemplo, con `npm run dev`) no existe y todo devuelve null:
 * cada pantalla muestra entonces su alternativa sin conexión.
 */

export type SampleResult = { text: string; truncated?: boolean }
export type Sampler = (input: string, options?: { modelTier?: 'quick' | 'default' | 'complex'; cache?: boolean; signal?: AbortSignal; onText?: (update: { text: string; delta: string }) => void }) => Promise<SampleResult>
type ClaudeHost = { use?: (name: string) => Promise<unknown> }

let samplerPromise: Promise<Sampler | null> | undefined

function host(): ClaudeHost | undefined {
  return (globalThis as { claude?: ClaudeHost }).claude
}

/**
 * Espera a que el visor de Claude se presente (hasta 10 s, como indica el contrato de la página).
 * Un resultado sin Claude no se guarda: el próximo intento vuelve a probar.
 */
export function getSampler(): Promise<Sampler | null> {
  samplerPromise ??= (async () => {
    for (let waited = 0; !host()?.use && waited < 10000; waited += 200) await new Promise((resolve) => setTimeout(resolve, 200))
    const api = host()
    if (!api?.use) return null
    try {
      // Se llama como método para conservar «this» en el objeto que expone Claude.
      const sampler = await api.use.call(api, 'sample')
      return typeof sampler === 'function' ? (sampler as Sampler) : null
    } catch {
      return null
    }
  })()
  const pending = samplerPromise
  void pending.then((sampler) => { if (!sampler && samplerPromise === pending) samplerPromise = undefined })
  return pending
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
  if (code === 'rate_limited') return 'Se alcanzó el límite de consultas por ahora. Probá de nuevo en unos minutos.'
  return 'No se pudo consultar a Claude. Probá de nuevo.'
}
