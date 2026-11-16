import { irregularPresent, nouns, personalPronouns, regularVerbs, type NounEntry, type PronounEntry, type RegularVerbEntry } from './lexicon.ts'

export type NounAnalysis = Readonly<{ lemma: string; form: string; partOfSpeech: 'noun'; countability: NounEntry['countability']; number: 'singular' | 'plural' }>
export type PronounAnalysis = Readonly<{ lemma: string; form: string; partOfSpeech: 'pronoun'; grammaticalCase: PronounEntry['grammaticalCase']; person: number; number: 'singular' | 'plural' }>
export type VerbAnalysis = Readonly<{ lemma: string; form: string; partOfSpeech: 'verb'; person: number; number: 'singular' | 'plural'; tense: 'present-simple'; formation: 'regular' | 'lexical-exception' }>
export type PresentCell = Readonly<{ person: number; number: 'singular' | 'plural' }>
export const presentCells: readonly PresentCell[] = Object.freeze([
  { person: 1, number: 'singular' }, { person: 2, number: 'singular' }, { person: 3, number: 'singular' },
  { person: 1, number: 'plural' }, { person: 2, number: 'plural' }, { person: 3, number: 'plural' },
])
const baseCells = [presentCells[0]!, presentCells[1]!, presentCells[3]!, presentCells[4]!, presentCells[5]!]

function regularPlural(entry: NounEntry): string | undefined {
  if (entry.countability !== 'countable') return undefined
  switch (entry.pluralRule) {
    case 's': return `${entry.lemma}s`
    case 'es': return `${entry.lemma}es`
    case 'consonant-y': return `${entry.lemma.slice(0, -1)}ies`
    case 'lexical': return entry.plural
  }
}
const nounForms = new Map<string, NounAnalysis>()
for (const entry of nouns) {
  nounForms.set(entry.lemma, { lemma: entry.lemma, form: entry.lemma, partOfSpeech: 'noun', countability: entry.countability, number: 'singular' })
  const plural = regularPlural(entry)
  if (plural) nounForms.set(plural, { lemma: entry.lemma, form: plural, partOfSpeech: 'noun', countability: entry.countability, number: 'plural' })
}
export function analyzeNoun(form: string): NounAnalysis | undefined { return nounForms.get(form.toLocaleLowerCase('en-US')) }
export function pluralizeNoun(lemma: string): string | undefined {
  const entry = nouns.find((noun) => noun.lemma === lemma.toLocaleLowerCase('en-US'))
  return entry ? regularPlural(entry) : undefined
}
export function nounEntry(lemma: string): NounEntry | undefined { return nouns.find((entry) => entry.lemma === lemma.toLocaleLowerCase('en-US')) }

const pronounsByForm = new Map<string, PronounAnalysis[]>()
for (const entry of personalPronouns) {
  const form = entry.form
  const reading: PronounAnalysis = { lemma: form, form, partOfSpeech: 'pronoun', grammaticalCase: entry.grammaticalCase, person: entry.person, number: entry.number }
  pronounsByForm.set(form, [...(pronounsByForm.get(form) ?? []), reading])
}
export function analyzePronoun(form: string): readonly PronounAnalysis[] { return pronounsByForm.get(form.toLocaleLowerCase('en-US')) ?? [] }

function thirdPersonForm(entry: RegularVerbEntry): string {
  if (entry.thirdPersonRule === 'lexical') return entry.thirdPersonForm!
  if (entry.thirdPersonRule === 'es') return `${entry.lemma}es`
  if (entry.thirdPersonRule === 'consonant-y') return `${entry.lemma.slice(0, -1)}ies`
  return `${entry.lemma}s`
}
function participleForm(entry: RegularVerbEntry): string {
  if (entry.presentParticipleRule === 'lexical') return entry.presentParticiple!
  if (entry.presentParticipleRule === 'drop-e') return `${entry.lemma.slice(0, -1)}ing`
  if (entry.presentParticipleRule === 'double-final') return entry.presentParticiple!
  return `${entry.lemma}ing`
}
const verbForms = new Map<string, VerbAnalysis[]>()
function addVerbForm(form: string, lemma: string, cells: readonly PresentCell[], formation: VerbAnalysis['formation']) {
  for (const cell of cells) {
    const reading: VerbAnalysis = { lemma, form, partOfSpeech: 'verb', person: cell.person, number: cell.number, tense: 'present-simple', formation }
    verbForms.set(form, [...(verbForms.get(form) ?? []), reading])
  }
}
for (const entry of regularVerbs) {
  const irr = irregularPresent[entry.lemma]
  if (irr) {
    irr.basePersons.forEach((form, index) => addVerbForm(form, entry.lemma, [baseCells[index]!], 'lexical-exception'))
    addVerbForm(irr.thirdPersonSingular, entry.lemma, [presentCells[2]!], 'lexical-exception')
    continue
  }
  addVerbForm(entry.lemma, entry.lemma, baseCells, 'regular')
  addVerbForm(thirdPersonForm(entry), entry.lemma, [presentCells[2]!], 'regular')
}
for (const [lemma, paradigm] of Object.entries(irregularPresent)) {
  if (regularVerbs.some((entry) => entry.lemma === lemma)) continue
  paradigm.basePersons.forEach((form, index) => addVerbForm(form, lemma, [baseCells[index]!], 'lexical-exception'))
  addVerbForm(paradigm.thirdPersonSingular, lemma, [presentCells[2]!], 'lexical-exception')
}
export function analyzePresentSimple(form: string): readonly VerbAnalysis[] { return verbForms.get(form.toLocaleLowerCase('en-US')) ?? [] }
export function conjugatePresentSimple(lemma: string, person: number, number: 'singular' | 'plural'): string | undefined {
  const paradigm = irregularPresent[lemma]
  if (paradigm) {
    if (person === 3 && number === 'singular') return paradigm.thirdPersonSingular
    const index = baseCells.findIndex((cell) => cell.person === person && cell.number === number)
    return index >= 0 ? paradigm.basePersons[index] : undefined
  }
  const entry = regularVerbs.find((verb) => verb.lemma === lemma)
  if (!entry) return undefined
  return person === 3 && number === 'singular' ? thirdPersonForm(entry) : entry.lemma
}
export function analyzePresentParticiple(form: string, regionalOverride: Readonly<Record<string, string>> = {}): string | undefined {
  const target = form.toLocaleLowerCase('en-US')
  for (const entry of regularVerbs) if (target === (regionalOverride[entry.lemma] ?? participleForm(entry))) return entry.lemma
  return undefined
}
export function presentParticiple(lemma: string, regionalOverride: Readonly<Record<string, string>> = {}): string | undefined {
  const entry = regularVerbs.find((verb) => verb.lemma === lemma)
  return entry ? regionalOverride[lemma] ?? participleForm(entry) : undefined
}
export function knownVerbLemma(lemma: string): boolean { return regularVerbs.some((entry) => entry.lemma === lemma) || lemma in irregularPresent }
