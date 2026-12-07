import rawVocabulary from '../content/vocabulary-v39.json' with { type: 'json' }
import type { LanguageId, RegionalVariantId, VocabularyGameMode } from '../../languages/types.ts'

export type V39LanguageKey = 'es' | 'en' | 'de' | 'it' | 'pt'
export type V39Lexeme = Readonly<{
  id: string
  difficulty: 1 | 2 | 3 | 4 | 5
} & Record<V39LanguageKey, Readonly<{ word: string; definition: string; example: string; synonym: string; antonym: string }>>>

export const vocabularyV39 = rawVocabulary as readonly V39Lexeme[]
export const languageKey: Readonly<Record<LanguageId, V39LanguageKey>> = Object.freeze({ 'es-AR': 'es', en: 'en', de: 'de', it: 'it', 'pt-BR': 'pt' })

export const worldNames = Object.freeze([
  { id: 'forest', title: 'Bosque inicial', levelStart: 1, levelEnd: 12, icon: '🌲' },
  { id: 'mountain', title: 'Montaña', levelStart: 13, levelEnd: 24, icon: '⛰️' },
  { id: 'city', title: 'Ciudad', levelStart: 25, levelEnd: 36, icon: '🏙️' },
  { id: 'castle', title: 'Castillo', levelStart: 37, levelEnd: 48, icon: '🏰' },
])

export const modeSequence: readonly VocabularyGameMode[] = [
  'immersion', 'meaning', 'complete', 'synonym', 'memory', 'antonym', 'intruder', 'order', 'grammar', 'listening', 'scramble', 'meaning', 'conjugation',
]

export function modeForLevel(level: number): VocabularyGameMode { return modeSequence[(level - 1) % modeSequence.length] }
export function difficultyForLevel(level: number): number { return level <= 8 ? 1 : level <= 18 ? 2 : level <= 30 ? 3 : level <= 40 ? 4 : 5 }
export function questionCountForLevel(level: number): number { return level >= 41 ? 8 : level >= 31 ? 7 : level >= 19 ? 6 : 5 }
export function passThresholdForLevel(level: number): number { return level >= 41 ? 0.875 : level >= 31 ? 0.86 : level >= 19 ? 0.83 : 0.8 }
export function isBossLevel(level: number): boolean { return level % 6 === 0 }
export function wordsForLevel(level: number): readonly V39Lexeme[] {
  const difficulty = difficultyForLevel(level)
  return vocabularyV39.filter((word) => word.difficulty <= difficulty && (difficulty < 3 || word.difficulty >= 2))
}

export function wordById(id: string): V39Lexeme | undefined { return vocabularyV39.find((word) => word.id === id) }
export function voiceLocale(variantId: RegionalVariantId): string { return variantId }

const normalizeWord = (value: string) => value.normalize('NFC').toLocaleLowerCase()
export function wordByText(languageId: LanguageId, text: string): V39Lexeme | undefined {
  const value = normalizeWord(text.trim().replace(/[.,;:!?()[\]{}"'“”‘’«»]+$/gu, ''))
  if (!value) return undefined
  return vocabularyV39.find((item) => normalizeWord(item[languageKey[languageId]].word) === value)
}
