import { getBaseLanguage } from '../features/onboarding/baseLanguage.ts'
import { ROWS_A } from './dict-a.ts'
import { ROWS_B } from './dict-b.ts'
import { ROWS_C } from './dict-c.ts'
import { ROWS_D } from './dict-d.ts'
import { ROWS_E } from './dict-e.ts'
import { PATTERNS } from './patterns.ts'

/**
 * Interfaz en el idioma base. Los componentes están escritos en español; esta capa reemplaza cada texto
 * por su traducción cuando aparece en pantalla (nodos de texto y atributos), sin tocar los componentes.
 * Un texto que no está en el diccionario queda en español.
 */
export type UiLang = 'es' | 'en' | 'de' | 'it' | 'pt' | 'fr'
const COLS: UiLang[] = ['es', 'en', 'de', 'it', 'pt', 'fr']
const norm = (text: string) => text.replace(/\s+/g, ' ').trim()

const dict = new Map<string, string[]>()
/** Filas con partes variables ({1}, {t1}), de la más específica a la más general. */
const templates: { pattern: RegExp; slots: string[]; cells: string[]; weight: number }[] = []
const SLOT = /\{(t?\d)\}/g

function compileTemplate(cells: string[]) {
  const slots: string[] = []
  let source = '', cursor = 0
  for (const match of cells[0].matchAll(SLOT)) {
    source += escapeRegExp(cells[0].slice(cursor, match.index)) + '(.+?)'
    slots.push(match[1])
    cursor = match.index + match[0].length
  }
  source += escapeRegExp(cells[0].slice(cursor))
  templates.push({ pattern: new RegExp(`^${source}$`, 'u'), slots, cells, weight: cells[0].replace(SLOT, '').length })
}
function escapeRegExp(text: string) { return text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') }

for (const line of [ROWS_A, ROWS_B, ROWS_C, ROWS_D, ROWS_E].join('\n').split('\n')) {
  const cells = line.split(' || ').map((cell) => cell.trim())
  if (cells.length !== 6 || !cells[0]) continue
  cells[0] = norm(cells[0])
  if (/\{t?\d\}/.test(cells[0])) compileTemplate(cells)
  else dict.set(cells[0], cells)
}
templates.sort((a, b) => b.weight - a.weight)

/** Textos largos (lecciones) del idioma cargado: se traen aparte para no pesar en el arranque. */
let lessons: { lang: UiLang; texts: Map<string, string>; upper: Map<string, string> } | null = null
export function setLessonTexts(lang: UiLang, texts: Readonly<Record<string, string>>): void {
  const entries = Object.entries(texts).map(([es, out]) => [norm(es), out] as const)
  lessons = { lang, texts: new Map(entries), upper: new Map(entries.map(([es, out]) => [es.toUpperCase(), out.toUpperCase()])) }
}

/** Parte de una plantilla que también se traduce: «italiano», «femenino», «primera persona singular». */
function translatePart(part: string, lang: UiLang): string {
  const direct = t(part, lang)
  if (direct !== part || !part) return direct
  const capital = part[0].toUpperCase() + part.slice(1)
  const named = t(capital, lang)
  if (named === capital) return part
  // En italiano, portugués y francés los idiomas van en minúscula, igual que en español.
  return lang === 'en' || lang === 'de' ? named : named[0].toLowerCase() + named.slice(1)
}
function fromTemplate(key: string, lang: UiLang): string | undefined {
  const col = COLS.indexOf(lang)
  for (const { pattern, slots, cells } of templates) {
    const match = pattern.exec(key)
    if (!match) continue
    return cells[col].replace(SLOT, (_, slot: string) => {
      const part = match[slots.indexOf(slot) + 1] ?? ''
      return slot.startsWith('t') ? translatePart(part, lang) : part
    })
  }
  return undefined
}

export function uiLang(): UiLang {
  const base = getBaseLanguage()
  return base === 'en' ? 'en' : base === 'de' ? 'de' : base === 'it' ? 'it' : base === 'pt-BR' ? 'pt' : base === 'fr' ? 'fr' : 'es'
}

/** Traduce un texto de la interfaz. Devuelve el mismo texto si no hay traducción. */
export function t(text: string, lang: UiLang = uiLang()): string {
  if (lang === 'es') return text
  const key = norm(text)
  if (!key) return text
  const col = COLS.indexOf(lang)
  const row = dict.get(key)
  let out: string | undefined = row?.[col] ?? (lessons?.lang === lang ? lessons.texts.get(key) ?? lessons.upper.get(key) : undefined) ?? fromTemplate(key, lang)
  if (!out) for (const [pattern, forms] of PATTERNS) {
    const match = pattern.exec(key)
    if (!match) continue
    out = forms[col - 1].replace(/\$(\d)/g, (_, n) => { const part = match[Number(n)] ?? ''; return /^[\d.,\s]*$/.test(part) ? part : t(part, lang) })
    break
  }
  // Títulos en mayúsculas («PALABRAS»): se traduce la forma normal y se vuelve a pasar a mayúsculas.
  if (!out && key.length > 2 && key === key.toUpperCase() && key !== key.toLowerCase()) {
    const plain = key[0] + key.slice(1).toLowerCase()
    const translated = t(plain, lang)
    if (translated !== plain) out = translated.toUpperCase()
  }
  if (!out) return text
  // Se conservan los espacios de los bordes: React parte «Guardadas · {n}» en dos nodos.
  return (/^\s*/.exec(text)?.[0] ?? '') + out + (/\s*$/.exec(text)?.[0] ?? '')
}

const ATTRS = ['aria-label', 'placeholder', 'title'] as const
const textState = new WeakMap<Text, { src: string; out: string }>()
const attrState = new WeakMap<Element, Record<string, { src: string; out: string }>>()
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE'])

function applyText(node: Text, lang: UiLang) {
  const state = textState.get(node)
  // Si el texto es el que puso esta capa, la fuente sigue siendo la guardada; si no, React lo cambió.
  const src = state && node.data === state.out ? state.src : node.data
  const out = t(src, lang)
  textState.set(node, { src, out })
  if (node.data !== out) node.data = out
}
function applyAttrs(element: Element, lang: UiLang) {
  for (const name of ATTRS) {
    const value = element.getAttribute(name)
    if (value === null) continue
    const states = attrState.get(element) ?? {}
    const state = states[name]
    const src = state && value === state.out ? state.src : value
    const out = t(src, lang)
    states[name] = { src, out }
    attrState.set(element, states)
    if (value !== out) element.setAttribute(name, out)
  }
}
function walk(root: Node, lang: UiLang) {
  if (root.nodeType === Node.TEXT_NODE) { if (!SKIP.has(root.parentElement?.tagName ?? '')) applyText(root as Text, lang); return }
  if (root.nodeType !== Node.ELEMENT_NODE) return
  applyAttrs(root as Element, lang)
  if (SKIP.has((root as Element).tagName)) return
  for (const child of root.childNodes) walk(child, lang)
}

const LESSON_FILES: Record<Exclude<UiLang, 'es'>, () => Promise<{ default: Readonly<Record<string, string>> }>> = {
  en: () => import('./lessons/en.json'),
  de: () => import('./lessons/de.json'),
  it: () => import('./lessons/it.json'),
  pt: () => import('./lessons/pt.json'),
  fr: () => import('./lessons/fr.json'),
}

export const UI_LANGUAGE_CHANGED = 'vocably:ui-language'

/** Activa la traducción de la interfaz. Se llama una vez al iniciar la app. */
export function startUiTranslation(): void {
  if (typeof document === 'undefined') return
  let lang = uiLang()
  let touched = lang !== 'es'
  const refresh = () => {
    lang = uiLang()
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang === 'es' ? 'es-AR' : lang
    if (lang !== 'es') touched = true
    if (touched) walk(document.body, lang)
    if (lang !== 'es' && lessons?.lang !== lang) {
      const wanted = lang
      LESSON_FILES[wanted]().then((file) => {
        if (lang !== wanted) return
        setLessonTexts(wanted, file.default)
        walk(document.body, lang)
      }).catch(() => { /* sin conexión: las lecciones quedan en español y se reintenta al volver la conexión */ })
    }
  }
  new MutationObserver((records) => {
    if (!touched) return
    for (const record of records) {
      if (record.type === 'characterData') walk(record.target, lang)
      else if (record.type === 'attributes') applyAttrs(record.target as Element, lang)
      else for (const node of record.addedNodes) walk(node, lang)
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] })
  window.addEventListener(UI_LANGUAGE_CHANGED, refresh)
  window.addEventListener('online', refresh)
  const nativeConfirm = window.confirm.bind(window)
  window.confirm = (message?: string) => nativeConfirm(message ? t(message) : message)
  refresh()
}
