import { topics } from '../../words/topics.ts'
import { getBaseLanguage } from '../../onboarding/baseLanguage.ts'
import rawVocabulary from '../content/vocabulary-v39.json' with { type: 'json' }
import type { LanguageId, RegionalVariantId, VocabularyGameMode } from '../../languages/types.ts'

export type V39LanguageKey = 'es' | 'en' | 'de' | 'it' | 'pt' | 'fr'
/** Clase de palabra: sirve para que las opciones equivocadas sean del mismo tipo que la correcta. */
export type V39PartOfSpeech = 'noun' | 'verb' | 'adj' | 'adv'
export type V39Lexeme = Readonly<{
  id: string
  difficulty: 1 | 2 | 3 | 4 | 5
  pos: V39PartOfSpeech
  /** Solo en el vocabulario básico: el tema de «Temas» del que sale (frutas, ropa…). */
  topic?: string
} & Record<V39LanguageKey, Readonly<{ word: string; definition: string; example: string; synonym: string; antonym: string }>>>

export const vocabularyV39 = rawVocabulary as readonly V39Lexeme[]
export const languageKey: Readonly<Record<LanguageId, V39LanguageKey>> = Object.freeze({ 'es-AR': 'es', en: 'en', de: 'de', it: 'it', 'pt-BR': 'pt', fr: 'fr' })

export const worldNames = Object.freeze([
  { id: 'forest', title: 'Bosque inicial', levelStart: 1, levelEnd: 12, icon: '🌲' },
  { id: 'mountain', title: 'Montaña', levelStart: 13, levelEnd: 24, icon: '⛰️' },
  { id: 'city', title: 'Ciudad', levelStart: 25, levelEnd: 36, icon: '🏙️' },
  { id: 'castle', title: 'Castillo', levelStart: 37, levelEnd: 48, icon: '🏰' },
])

export const modeSequence: readonly VocabularyGameMode[] = [
  'immersion', 'meaning', 'complete', 'synonym', 'memory', 'antonym', 'intruder', 'order', 'grammar', 'listening', 'scramble', 'meaning', 'conjugation',
]

/** Modalidades que funcionan con vocabulario básico (palabra + traducción): sin sinónimos, antónimos ni frases. */
export const basicModes: readonly VocabularyGameMode[] = ['meaning', 'memory', 'immersion', 'complete', 'listening', 'scramble']
/** El primer mundo (niveles 1 a 12) es de vocabulario básico; después empieza el vocabulario avanzado. */
export const BASIC_LEVELS = 12

/** Los jefes (cada 6 niveles) son conversaciones de varios turnos (conversations.ts). */
export function modeForLevel(level: number): VocabularyGameMode {
  if (isBossLevel(level)) return 'conversation'
  return level <= BASIC_LEVELS ? basicModes[(level - 1) % basicModes.length] : modeSequence[(level - 1) % modeSequence.length]
}
export function difficultyForLevel(level: number): number { return level <= 18 ? 1 : level <= 24 ? 2 : level <= 32 ? 3 : level <= 40 ? 4 : 5 }
export function questionCountForLevel(level: number): number { return level >= 41 ? 8 : level >= 31 ? 7 : level >= 19 ? 6 : 5 }
export function passThresholdForLevel(level: number): number { return level >= 41 ? 0.875 : level >= 31 ? 0.86 : level >= 19 ? 0.83 : 0.8 }
export function isBossLevel(level: number): boolean { return level % 6 === 0 }

/**
 * Vocabulario básico para empezar: objetos cotidianos de «Temas». La «definición» es el dibujo más la palabra
 * en el idioma base de la persona, así la consigna se entiende sin saber todavía el idioma que se estudia.
 */
const BASIC_PREFIX = 'basic-'
export const isBasicId = (id: string) => id.startsWith(BASIC_PREFIX)
const basicCache = new Map<string, readonly V39Lexeme[]>()
const languageIds = Object.keys(languageKey) as LanguageId[]
export function basicLexemes(base: LanguageId = getBaseLanguage() ?? 'es-AR'): readonly V39Lexeme[] {
  const cached = basicCache.get(base)
  if (cached) return cached
  const seen = new Set<string>()
  const list: V39Lexeme[] = []
  for (const topic of topics) for (const word of topic.words) {
    const entries = {} as Record<V39LanguageKey, V39Lexeme[V39LanguageKey]>
    for (const id of languageIds) {
      // Si se estudia el propio idioma base, la pista va en otro idioma para que no sea la respuesta.
      const hintId: LanguageId = base !== id ? base : id === 'en' ? 'es-AR' : 'en'
      // La palabra va con su artículo (der Apfel, la mela): si el idioma lo marca, la respuesta también lo lleva.
      entries[languageKey[id]] = { word: word.words[id], definition: word.emoji + ' ' + word.words[hintId], example: '', synonym: word.words[hintId], antonym: '' }
    }
    // Una misma palabra puede estar en dos temas: se usa una sola vez.
    const key = entries.es.word.toLocaleLowerCase()  // con artículo: «la banana» y «el banana» no se confunden
    if (seen.has(key)) continue
    seen.add(key)
    list.push({ id: BASIC_PREFIX + word.id, difficulty: word.level as 1 | 2 | 3, pos: 'noun', topic: topic.id, ...entries } as V39Lexeme)
  }
  basicCache.set(base, list)
  return list
}

export function wordsForLevel(level: number): readonly V39Lexeme[] {
  // Niveles 1 a 6: solo lo más básico. 7 a 12: se suman las palabras intermedias y avanzadas de «Temas».
  if (level <= BASIC_LEVELS) return basicLexemes().filter((word) => word.difficulty <= (level <= 6 ? 1 : level <= 9 ? 2 : 3))
  const difficulty = difficultyForLevel(level)
  return vocabularyV39.filter((word) => word.difficulty <= difficulty && (difficulty < 3 || word.difficulty >= 2))
}

export function wordById(id: string): V39Lexeme | undefined {
  return isBasicId(id) ? basicLexemes().find((word) => word.id === id) : vocabularyV39.find((word) => word.id === id)
}
export function voiceLocale(variantId: RegionalVariantId): string { return variantId }

const normalizeWord = (value: string) => value.normalize('NFC').toLocaleLowerCase()
export function wordByText(languageId: LanguageId, text: string): V39Lexeme | undefined {
  const value = normalizeWord(text.trim().replace(/[.,;:!?()[\]{}"'“”‘’«»]+$/gu, ''))
  if (!value) return undefined
  return vocabularyV39.find((item) => normalizeWord(item[languageKey[languageId]].word) === value)
}
