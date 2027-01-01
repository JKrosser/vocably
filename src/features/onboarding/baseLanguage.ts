import type { LanguageId } from '../languages/types.ts'

/**
 * Idioma base: el de la persona. En él aparecen las traducciones y las ayudas de la Aventura y de Palabras.
 * Se elige la primera vez que se abre la app y queda guardado en el dispositivo.
 */
const STORE = 'vocably.baseLanguage'
export const BASE_LANGUAGE_OPEN = 'vocably:base-language-open'
export const baseLanguageOrder: readonly LanguageId[] = ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr']

export function getBaseLanguage(): LanguageId | null {
  try {
    const value = globalThis.localStorage?.getItem(STORE)
    return baseLanguageOrder.includes(value as LanguageId) ? value as LanguageId : null
  } catch { return null }
}
export function setBaseLanguage(id: LanguageId): void {
  try { localStorage.setItem(STORE, id) } catch { /* sin almacenamiento local */ }
  try { globalThis.dispatchEvent?.(new Event('vocably:ui-language')) } catch { /* fuera del navegador */ }
}

/** Nombre, en español, del idioma en que Claude le explica las cosas a la persona: se usa dentro de los pedidos. */
export function explanationLanguage(base: LanguageId = getBaseLanguage() ?? 'es-AR'): string {
  return ({ 'es-AR': 'español rioplatense', en: 'inglés', de: 'alemán', it: 'italiano', 'pt-BR': 'portugués de Brasil', fr: 'francés' } satisfies Record<LanguageId, string>)[base]
}

/** Idioma en el que se muestran las traducciones de un espacio: el base, salvo que sea el mismo que se estudia. */
export function translationTargetFor(studied: LanguageId, base: LanguageId): LanguageId {
  if (studied !== base) return base
  return base === 'es-AR' ? 'en' : 'es-AR'
}
/** Si el idioma activo es el base, se pasa al primero distinto: no tiene sentido estudiar el propio. */
export function studyLanguageFor(active: LanguageId, base: LanguageId): LanguageId {
  if (active !== base) return active
  return (['it', 'en', 'de', 'pt-BR', 'fr', 'es-AR'] as LanguageId[]).find((id) => id !== base)!
}

export const baseLanguageCopy: Readonly<Record<LanguageId, Readonly<{ name: string; code: string; title: string; hint: string; confirm: string; later: string }>>> = {
  'es-AR': { name: 'Español', code: 'ES', title: '¿Cuál es tu idioma?', hint: 'Las traducciones y las ayudas van a aparecer en español.', confirm: 'Empezar en español', later: 'Lo podés cambiar después desde el inicio.' },
  en: { name: 'English', code: 'EN', title: 'What’s your language?', hint: 'Translations and hints will appear in English.', confirm: 'Start in English', later: 'You can change it later from the home screen.' },
  de: { name: 'Deutsch', code: 'DE', title: 'Was ist deine Sprache?', hint: 'Übersetzungen und Hilfen erscheinen auf Deutsch.', confirm: 'Auf Deutsch starten', later: 'Du kannst das später auf der Startseite ändern.' },
  it: { name: 'Italiano', code: 'IT', title: 'Qual è la tua lingua?', hint: 'Le traduzioni e gli aiuti appariranno in italiano.', confirm: 'Inizia in italiano', later: 'Puoi cambiarla dopo dalla schermata iniziale.' },
  'pt-BR': { name: 'Português', code: 'PT', title: 'Qual é o seu idioma?', hint: 'As traduções e as dicas vão aparecer em português.', confirm: 'Começar em português', later: 'Dá pra mudar depois na tela inicial.' },
  fr: { name: 'Français', code: 'FR', title: 'Quelle est ta langue ?', hint: 'Les traductions et les aides apparaîtront en français.', confirm: 'Commencer en français', later: 'Tu pourras la changer plus tard depuis l’accueil.' },
}
