import { adjectives, irregularPresent, nouns, personalPronouns, regularVerbs, type AdjectiveEntry, type NounEntry, type PronounEntry } from './lexicon.ts'

export type NounAnalysis = Readonly<{ lemma: string; form: string; gender: NounEntry['gender']; number: 'singular' | 'plural'; formation: NounEntry['formation'] }>
export type AdjectiveAnalysis = Readonly<{ lemma: string; form: string; gender: AdjectiveEntry['gender']; number: AdjectiveEntry['number'] }>
export type PronounAnalysis = PronounEntry
export type VerbPerson = 1 | 2 | 3
export type VerbNumber = 'singular' | 'plural'
export type VerbAnalysis = Readonly<{ lemma: string; form: string; person: VerbPerson; number: VerbNumber; formation: 'regular' | 'lexical-exception' }>

const pluralForms = new Map<string, NounAnalysis>()
for (const entry of nouns) {
  pluralForms.set(entry.lemma, { lemma: entry.lemma, form: entry.lemma, gender: entry.gender, number: 'singular', formation: entry.formation })
  pluralForms.set(entry.plural, { lemma: entry.lemma, form: entry.plural, gender: entry.gender, number: 'plural', formation: entry.formation })
}
export function analyzeNoun(form: string): NounAnalysis | undefined { return pluralForms.get(form.toLocaleLowerCase('pt-BR')) }
export function pluralizeNoun(lemma: string): string | undefined {
  const entry = nouns.find(({ lemma: word }) => word === lemma.toLocaleLowerCase('pt-BR'))
  if (!entry) return undefined
  if (entry.pluralClass === 'lexical') return entry.plural
  const computed = entry.pluralClass === 'vowel-s' ? `${entry.lemma}s`
    : entry.pluralClass === 'r-es' || entry.pluralClass === 'z-es' ? `${entry.lemma}es`
      : `${entry.lemma.slice(0, -1)}ns`
  if (computed !== entry.plural) throw new Error(`Plural registrado não corresponde à classe: ${entry.lemma}`)
  return computed
}

const adjectiveForms = new Map(adjectives.map((entry) => [entry.lemma, { ...entry, form: entry.lemma }]))
export function analyzeAdjective(form: string): AdjectiveAnalysis | undefined { return adjectiveForms.get(form.toLocaleLowerCase('pt-BR')) }

const pronounsByForm = new Map<string, PronounEntry[]>()
for (const entry of personalPronouns) pronounsByForm.set(entry.form, [...(pronounsByForm.get(entry.form) ?? []), entry])
export function analyzePronoun(form: string): readonly PronounAnalysis[] { return pronounsByForm.get(form.toLocaleLowerCase('pt-BR')) ?? [] }

const cells = [
  { person: 1, number: 'singular' }, { person: 2, number: 'singular' }, { person: 3, number: 'singular' },
  { person: 1, number: 'plural' }, { person: 3, number: 'plural' },
] as const
const regularEndings = Object.freeze({
  ar: ['o', 'as', 'a', 'amos', 'am'],
  er: ['o', 'es', 'e', 'emos', 'em'],
  ir: ['o', 'es', 'e', 'imos', 'em'],
})
const verbForms = new Map<string, VerbAnalysis[]>()
function addVerb(form: string, lemma: string, cellIndex: number, formation: VerbAnalysis['formation']) {
  const cell = cells[cellIndex]!
  const reading: VerbAnalysis = { form, lemma, person: cell.person, number: cell.number, formation }
  verbForms.set(form, [...(verbForms.get(form) ?? []), reading])
}
for (const [lemma, forms] of Object.entries(irregularPresent)) forms.forEach((form, index) => addVerb(form, lemma, index, 'lexical-exception'))
for (const verb of regularVerbs) regularEndings[verb.conjugation].forEach((ending, index) => addVerb(`${verb.root}${ending}`, verb.lemma, index, 'regular'))
export function analyzeVerb(form: string): readonly VerbAnalysis[] { return verbForms.get(form.toLocaleLowerCase('pt-BR')) ?? [] }
export function conjugatePresent(lemma: string, person: VerbPerson, number: VerbNumber): string | undefined {
  const cellIndex = cells.findIndex((cell) => cell.person === person && cell.number === number)
  if (cellIndex < 0) return undefined
  const irregular = irregularPresent[lemma]
  if (irregular) return irregular[cellIndex]
  const entry = regularVerbs.find((verb) => verb.lemma === lemma)
  return entry ? `${entry.root}${regularEndings[entry.conjugation][cellIndex]}` : undefined
}

export const supportedPresentCells = Object.freeze(cells)
