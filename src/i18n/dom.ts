import { getBaseLanguage } from '../features/onboarding/baseLanguage.ts'
import { ROWS_A } from './dict-a.ts'
import { ROWS_B } from './dict-b.ts'
import { ROWS_C } from './dict-c.ts'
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
for (const line of (ROWS_A + '\n' + ROWS_B + '\n' + ROWS_C).split('\n')) {
  const cells = line.split(' || ').map((cell) => cell.trim())
  if (cells.length === 6 && cells[0]) dict.set(norm(cells[0]), cells)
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
  let out: string | undefined = row?.[col]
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
  const nativeConfirm = window.confirm.bind(window)
  window.confirm = (message?: string) => nativeConfirm(message ? t(message) : message)
  refresh()
}
