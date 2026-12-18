import type { LanguageId } from './types.ts'
import { conjugateItalian, italianTenses, tensesForDifficulty, type ItalianTense } from './italianTenses.ts'
import { conjugateEnglish, englishTenses, englishTensesForDifficulty, type EnglishTense } from './englishTenses.ts'
import { conjugatePortuguese, portugueseTenses, portugueseTensesForDifficulty, type PortugueseTense } from './portugueseTenses.ts'
import { conjugateFrench, frenchTenses, frenchTensesForDifficulty, type FrenchTense } from './frenchTenses.ts'
import { conjugateGerman, germanTenses, germanTensesForDifficulty, type GermanTense } from './germanTenses.ts'

/** Idiomas con varios tiempos verbales: su lista de tiempos, la conjugación y qué tiempos entran por dificultad. */
export type TenseInfo = Readonly<{ id: string; label: string; note: string }>
export type TenseSystem = Readonly<{
  tenses: readonly TenseInfo[]
  conjugate: (lemma: string, tense: string) => readonly string[] | undefined
  forDifficulty: (difficulty: number) => readonly string[]
  /** Prefijo que se muestra delante de cada forma en el laboratorio (p. ej. «che» en el congiuntivo). */
  prefix?: (tense: string) => string
}>

const systems: Partial<Record<LanguageId, TenseSystem>> = {
  it: {
    tenses: italianTenses,
    conjugate: (lemma, tense) => conjugateItalian(lemma, tense as ItalianTense),
    forDifficulty: tensesForDifficulty,
    prefix: (tense) => tense === 'congiuntivo' ? 'che ' : '',
  },
  de: {
    tenses: germanTenses,
    conjugate: (lemma, tense) => conjugateGerman(lemma, tense as GermanTense),
    forDifficulty: germanTensesForDifficulty,
  },
  'pt-BR': {
    tenses: portugueseTenses,
    conjugate: (lemma, tense) => conjugatePortuguese(lemma, tense as PortugueseTense),
    forDifficulty: portugueseTensesForDifficulty,
    prefix: (tense) => tense === 'subjuntivo' ? 'que ' : '',
  },
  fr: {
    tenses: frenchTenses,
    conjugate: (lemma, tense) => conjugateFrench(lemma, tense as FrenchTense),
    forDifficulty: frenchTensesForDifficulty,
  },
  en: {
    tenses: englishTenses,
    conjugate: (lemma, tense) => conjugateEnglish(lemma, tense as EnglishTense),
    forDifficulty: englishTensesForDifficulty,
  },
}

export function tenseSystem(languageId: LanguageId): TenseSystem | undefined { return systems[languageId] }
