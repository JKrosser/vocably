// Texto que llega desde otra app: en Android, al seleccionar texto en cualquier app aparecen
// «Traducir con Vocably» y «Corregir con Vocably». La app abre …/vocably/#traducir=<texto> o #corregir=<texto>.

export type IncomingKind = 'traducir' | 'corregir'
export type Incoming = { kind: IncomingKind; text: string }

const MAX = 2000

/** Lee el hash; null si no es un texto entrante o está vacío. */
export function readIncoming(hash: string): Incoming | null {
  const match = /^#(traducir|corregir)=(.*)$/s.exec(hash)
  if (!match) return null
  let text: string
  try { text = decodeURIComponent(match[2]).trim() } catch { return null }
  if (!text) return null
  return { kind: match[1] as IncomingKind, text: text.slice(0, MAX) }
}

/** «#traducir=» o «#corregir=» sin texto: abrir esa pantalla vacía (el botón «Escribir» del widget). */
export function readEmptyIncoming(hash: string): IncomingKind | null {
  const match = /^#(traducir|corregir)=\s*$/.exec(hash)
  return match ? match[1] as IncomingKind : null
}

let pending: Incoming | null = null

/** Guarda el texto para que lo tome el traductor o el corrector al abrirse. */
export function holdIncoming(incoming: Incoming) { pending = incoming }

/** El traductor o el corrector lo toman una sola vez. */
export function takeIncoming(kind: IncomingKind): string | null {
  if (!pending || pending.kind !== kind) return null
  const { text } = pending
  pending = null
  return text
}

// Lo que se abre desde el widget o desde «Corregir con Vocably» se revisa con Claude sin tener que pedirlo:
// quien llega desde afuera de la app espera la corrección completa, no solo la de reglas.
let reviewWithClaude = false
export function requestClaudeReview() { reviewWithClaude = true }
/** El corrector lo toma una sola vez al abrirse. */
export function takeClaudeReview(): boolean {
  const wanted = reviewWithClaude
  reviewWithClaude = false
  return wanted
}
