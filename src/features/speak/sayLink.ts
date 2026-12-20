/** Link para escuchar una palabra: …/vocably/#escuchar=de:irgendwann (lo usa el widget del celu). */
export const SAY_PREFIX = '#escuchar='

/** Voz de cada idioma, igual que el traductor. */
export const SAY_VOICES: Record<string, string> = { es: 'es-AR', en: 'en-GB', de: 'de-DE', it: 'it-IT', pt: 'pt-BR', fr: 'fr-FR' }

export type SayRequest = { lang: string; voice: string; text: string }

/** Lee el hash; null si no es un link de escuchar, el idioma no existe o el texto está vacío o es muy largo. */
export function readSayLink(hash: string): SayRequest | null {
  if (!hash.startsWith(SAY_PREFIX)) return null
  const body = hash.slice(SAY_PREFIX.length), cut = body.indexOf(':')
  if (cut < 1) return null
  const lang = body.slice(0, cut).toLowerCase(), voice = SAY_VOICES[lang]
  let text: string
  try { text = decodeURIComponent(body.slice(cut + 1)).trim() } catch { return null }
  if (!voice || !text || text.length > 80) return null
  return { lang, voice, text }
}

export function sayLink(base: string, lang: string, text: string) {
  return base + SAY_PREFIX + lang + ':' + encodeURIComponent(text)
}
