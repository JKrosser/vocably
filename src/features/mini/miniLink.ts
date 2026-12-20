// Ventanita del widget de Android: el widget «Traductor y corrector» abre una ventana chica encima del inicio
// que carga …/vocably/#mini=traducir (o #mini=corregir). Ahí se dicta, se traduce o corrige y se le devuelve
// el resultado al widget, sin abrir la app entera.
//
//   #mini=traducir                      dicta y traduce al idioma que estudiás
//   #mini=traducir&a=de&tono=formal     dicta y traduce al alemán; muestra el registro formal
//   #mini=traducir&a=it&texto=Hola      traduce ese texto, sin dictar (cuando el widget cambia de idioma)
//   #mini=traducir&a=it&texto=Hola&fondo=1   lo mismo, pero sin pantalla: el widget muestra que está cargando
//   #mini=corregir&de=de                dicta en alemán y corrige
//   #mini=corregir&texto=…&fondo=1&detectar=1   texto elegido en otra app: se mira en qué idioma está
//   #mini=auto&a=it&de=it&texto=…&fondo=1          botón flotante: corrige lo que está en otro idioma y traduce lo que está en el tuyo
//   #mini=corregir&texto=…&fondo=1&tonos=1      además de corregir, devuelve el texto corregido en los cuatro tonos
import type { LanguageId } from '../languages/types.ts'

export type MiniKind = 'traducir' | 'corregir'
export type MiniTone = 'slang' | 'chat' | 'neutral' | 'formal'
/** Pedido del botón flotante: todavía no se sabe si toca traducir o corregir. */
export type AutoRequest = { kind: 'auto'; text: string; tone: MiniTone; target?: LanguageId; review?: LanguageId; background?: true }
export type MiniRequest = { kind: MiniKind; language?: LanguageId; tone: MiniTone; text?: string; background?: true; detect?: true; tones?: true }

/** Código corto que usa el widget para cada idioma. */
export const miniTag: Record<LanguageId, string> = { 'es-AR': 'es', it: 'it', en: 'en', de: 'de', 'pt-BR': 'pt', fr: 'fr' }
const fromTag = Object.fromEntries(Object.entries(miniTag).map(([id, tag]) => [tag, id])) as Record<string, LanguageId>
const tones: readonly MiniTone[] = ['slang', 'chat', 'neutral', 'formal']
const MAX = 2000

function readParams(query: string | undefined): Map<string, string> | null {
  const params = new Map<string, string>()
  for (const part of (query ?? '').split('&')) {
    const cut = part.indexOf('=')
    if (cut < 1) continue
    try { params.set(part.slice(0, cut), decodeURIComponent(part.slice(cut + 1))) } catch { return null }
  }
  return params
}

/** Lee el pedido del botón flotante (#mini=auto…); null si no lo es o no trae texto. */
export function readAutoLink(hash: string): AutoRequest | null {
  const match = /^#mini=auto(?:&(.*))?$/s.exec(hash)
  const params = match ? readParams(match[1]) : null
  const text = params?.get('texto')?.trim().slice(0, MAX)
  if (!params || !text) return null
  const target = fromTag[params.get('a') ?? ''], review = fromTag[params.get('de') ?? '']
  const tone = tones.find((item) => item === params.get('tono')) ?? 'chat'
  return { kind: 'auto', text, tone, ...(target ? { target } : {}), ...(review ? { review } : {}), ...(params.get('fondo') === '1' ? { background: true as const } : {}) }
}

/**
 * Decide qué hace el botón flotante con un texto: si está en un idioma que el corrector revisa (y no es el tuyo)
 * lo corrige y pide los tonos; si está en el tuyo, o no se sabe, lo traduce.
 */
export function resolveAuto(request: AutoRequest, detected: LanguageId | undefined, base: LanguageId, reviewable: readonly LanguageId[]): MiniRequest {
  const common = { tone: request.tone, text: request.text, ...(request.background ? { background: true as const } : {}), detect: true as const }
  if (detected && detected !== base && reviewable.includes(detected)) return { kind: 'corregir', ...common, language: detected, tones: true }
  return { kind: 'traducir', ...common, ...(request.target ? { language: request.target } : {}) }
}

/** Lee el hash; null si no es un link de la ventanita. */
export function readMiniLink(hash: string): MiniRequest | null {
  const match = /^#mini=(traducir|corregir)(?:&(.*))?$/s.exec(hash)
  if (!match) return null
  const kind = match[1] as MiniKind
  const params = readParams(match[2])
  if (!params) return null
  const language = fromTag[params.get(kind === 'traducir' ? 'a' : 'de') ?? '']
  const tone = tones.find((item) => item === params.get('tono')) ?? 'chat'
  const text = params.get('texto')?.trim().slice(0, MAX)
  // Sin pantalla solo tiene sentido con un texto: no hay a quién escuchar.
  const background = params.get('fondo') === '1' && Boolean(text)
  // El texto viene de otra app y puede estar en cualquier idioma.
  const detect = params.get('detectar') === '1' && Boolean(text)
  // Además de corregir, se quieren las variantes de tono del texto corregido.
  const withTones = kind === 'corregir' && params.get('tonos') === '1' && Boolean(text)
  return { kind, tone, ...(language ? { language } : {}), ...(text ? { text } : {}), ...(background ? { background: true as const } : {}), ...(detect ? { detect: true as const } : {}), ...(withTones ? { tones: true as const } : {}) }
}

/**
 * De qué idioma a cuál se traduce un texto elegido en otra app: si está en otro idioma se pasa al tuyo
 * (lo querés entender); si está en el tuyo, o no se sabe, al idioma elegido.
 */
export function translationPair(detected: LanguageId | undefined, base: LanguageId, chosen: LanguageId): { source: LanguageId; target: LanguageId } {
  return detected && detected !== base ? { source: detected, target: base } : { source: base, target: chosen }
}

/** Lo que la ventanita le devuelve al widget. */
export type MiniResult =
  | { kind: 'traducir'; source: string; sourceLang: string; lang: string; registers: Record<MiniTone, string> }
  | { kind: 'corregir'; lang: string; original: string; corrected: string; changes: number }

/** Las cuatro versiones de un idioma para el widget; si falta alguna se usa la más parecida que haya. null si no hay ninguna. */
export function fourTones(found: Partial<Record<MiniTone, { text?: string } | undefined>> | undefined): Record<MiniTone, string> | null {
  const any = tones.map((tone) => found?.[tone]?.text?.trim()).find(Boolean)
  if (!any) return null
  return Object.fromEntries(tones.map((tone) => [tone, found?.[tone]?.text?.trim() || any])) as Record<MiniTone, string>
}

/** Puente con la app nativa: la ventanita (DictationActivity) y, en el APK, también la app (MainActivity). Fuera del APK no existe. */
type MiniBridge = { save?: (json: string) => void; close?: () => void; fail?: (message: string) => void; tones?: (json: string) => void }
const bridge = (): MiniBridge | undefined => (globalThis as { VocablyMini?: MiniBridge }).VocablyMini

/** Le pasa el resultado al widget. Devuelve false si no hay widget del otro lado. */
export function sendToWidget(result: MiniResult): boolean {
  const native = bridge()
  if (!native?.save) return false
  try { native.save(JSON.stringify(result)); return true } catch { return false }
}

/** Variantes de tono de un texto ya corregido, para quien las pidió (la ventanita de «Corregir con Vocably»). */
export function sendTones(source: string, lang: string, registers: Record<MiniTone, string>): void {
  try { bridge()?.tones?.(JSON.stringify({ source, lang, registers })) } catch { /* sin ventanita */ }
}

/** Avisa al widget que no se pudo (solo cuando trabaja sin pantalla, para que deje de mostrar que carga). */
export function failToWidget(message: string): void {
  try { bridge()?.fail?.(message) } catch { /* sin widget */ }
}

/** Cierra la ventanita. Fuera del APK vuelve a la app. */
export function closeMini(): void {
  const native = bridge()
  if (native?.close) { try { native.close(); return } catch { /* sigue con la web */ } }
  try { history.replaceState(null, '', location.pathname + location.search); location.reload() } catch { /* sin navegador */ }
}

/**
 * Corte por silencio del dictado: devuelve true cuando hay que dejar de grabar.
 * Se corta cuando la persona ya habló y pasaron `quietMs` de silencio, o si nunca se escuchó nada en `emptyMs`.
 */
export function silenceWatcher(options: { loud?: number; quietMs?: number; emptyMs?: number } = {}) {
  const loud = options.loud ?? 0.12, quietMs = options.quietMs ?? 1600, emptyMs = options.emptyMs ?? 12000
  let startedAt: number | null = null, lastLoud: number | null = null
  return (level: number, now: number): boolean => {
    startedAt ??= now
    if (level >= loud) { lastLoud = now; return false }
    if (lastLoud !== null) return now - lastLoud >= quietMs && now - startedAt >= 1200
    return now - startedAt >= emptyMs
  }
}
