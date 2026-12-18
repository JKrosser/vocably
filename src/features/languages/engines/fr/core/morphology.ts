import { conjugatePresent as conjugateTable, irregularVerbs, regularVerbs } from '../../../conjugation.ts'
import { adjectives, nouns, subjectPronouns, type AdjectiveEntry, type NounEntry, type PronounEntry } from './lexicon.ts'

export type NounAnalysis = Readonly<{ lemma: string; form: string; gender: NounEntry['gender']; number: 'singular' | 'plural'; formation: NounEntry['formation'] }>
export type AdjectiveAnalysis = Readonly<{ lemma: string; form: string; gender: AdjectiveEntry['gender']; number: AdjectiveEntry['number'] }>
export type VerbPerson = 1 | 2 | 3
export type VerbNumber = 'singular' | 'plural'
export type VerbAnalysis = Readonly<{ lemma: string; form: string; person: VerbPerson; number: VerbNumber; formation: 'regular' | 'lexical-exception' }>

const lower = (value: string) => value.normalize('NFC').toLocaleLowerCase('fr-FR').replace(/’/gu, "'")

export function pluralizeRegisteredNoun(entry: NounEntry): string {
  const computed = entry.pluralClass === 'lexical' ? entry.plural
    : entry.pluralClass === 'invariable' ? entry.lemma
      : entry.pluralClass === 'al-aux' ? entry.lemma.slice(0, -2) + 'aux'
        : entry.lemma + entry.pluralClass
  if (computed !== entry.plural) throw new Error(`Le pluriel enregistré ne correspond pas à la classe : ${entry.lemma}`)
  return computed
}
const nounForms = new Map<string, NounAnalysis[]>()
for (const entry of nouns) {
  const add = (form: string, number: 'singular' | 'plural') => nounForms.set(form, [...(nounForms.get(form) ?? []), { lemma: entry.lemma, form, gender: entry.gender, number, formation: entry.formation }])
  add(entry.lemma, 'singular')
  add(pluralizeRegisteredNoun(entry), 'plural')
}
/** Los invariables («le prix», «les prix») tienen dos lecturas: se devuelve la del singular salvo que se pida otra. */
export function analyzeNounReadings(form: string): readonly NounAnalysis[] { return nounForms.get(lower(form)) ?? [] }
export function analyzeNoun(form: string): NounAnalysis | undefined { return analyzeNounReadings(form)[0] }
export function pluralizeNoun(lemma: string): string | undefined {
  const entry = nouns.find((noun) => noun.lemma === lower(lemma))
  return entry ? pluralizeRegisteredNoun(entry) : undefined
}
export function nounEntry(lemma: string): NounEntry | undefined { return nouns.find((noun) => noun.lemma === lemma) }

const adjectiveForms = new Map(adjectives.map((entry) => [entry.lemma, { ...entry, form: entry.lemma }]))
export function analyzeAdjective(form: string): AdjectiveAnalysis | undefined { return adjectiveForms.get(lower(form)) }

const pronouns = new Map(subjectPronouns.map((entry) => [entry.form, entry]))
export function analyzeSubject(form: string): PronounEntry | undefined { return pronouns.get(lower(form)) }

const cells = [
  { person: 1, number: 'singular' }, { person: 2, number: 'singular' }, { person: 3, number: 'singular' },
  { person: 1, number: 'plural' }, { person: 2, number: 'plural' }, { person: 3, number: 'plural' },
] as const
/** Todas las formas de presente de los verbos de conjugation.ts, con su persona. */
const verbForms = new Map<string, VerbAnalysis[]>()
const irregular = new Set(irregularVerbs('fr'))
for (const lemma of [...regularVerbs('fr'), ...irregularVerbs('fr')]) {
  conjugateTable('fr', lemma)?.forEach((form, index) => {
    const reading: VerbAnalysis = { lemma, form, ...cells[index]!, formation: irregular.has(lemma) ? 'lexical-exception' : 'regular' }
    verbForms.set(form, [...(verbForms.get(form) ?? []), reading])
  })
}
export function analyzeVerb(form: string): readonly VerbAnalysis[] { return verbForms.get(lower(form)) ?? [] }
export function conjugatePresent(lemma: string, person: VerbPerson, number: VerbNumber): string | undefined {
  const index = cells.findIndex((cell) => cell.person === person && cell.number === number)
  return conjugateTable('fr', lemma)?.[index]
}
export const supportedPresentCells = Object.freeze(cells)
