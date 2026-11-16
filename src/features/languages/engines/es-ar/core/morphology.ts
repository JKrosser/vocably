import { esArLexicon } from './lexicon.ts'
import { analyzeNominalForm, type NominalAnalysis } from '../regional/es-AR/nominal.ts'
import { regularPresentIndicativeEndings, regularVerbLexemes, type AddressTreatment, type VerbMood, type VerbNumber, type VerbPerson, type VerbTense } from '../regional/es-AR/verbs.ts'

const entryByForm = new Map(esArLexicon.map((entry) => [entry.form, entry]))
const regularVerbForms = new Map<string, RegularVerbAnalysis>()

export type RegularVerbAnalysis = Readonly<{
  lemma: string
  form: string
  partOfSpeech: 'verb'
  person: VerbPerson
  number: VerbNumber
  mood: 'indicative'
  tense: 'present'
  treatment: AddressTreatment | 'shared'
  formation: 'regular'
}>

export type VerbInflectionRequest = Readonly<{
  lemma: string
  person: VerbPerson
  number: VerbNumber
  mood: VerbMood
  tense: VerbTense
  treatment?: AddressTreatment
}>

for (const lexeme of regularVerbLexemes) {
  const ending = lexeme.conjugation
  if (!lexeme.infinitive.endsWith(ending) || `${lexeme.root}${ending}` !== lexeme.infinitive) continue
  for (const cell of regularPresentIndicativeEndings[lexeme.conjugation]) {
    const form = `${lexeme.root}${cell.ending}`
    regularVerbForms.set(form, {
      lemma: lexeme.lemma,
      form,
      partOfSpeech: 'verb',
      person: cell.person,
      number: cell.number,
      mood: 'indicative',
      tense: 'present',
      treatment: cell.treatment,
      formation: 'regular',
    })
  }
}

export function findKnownForm(token: string) {
  return entryByForm.get(token.toLocaleLowerCase('es-AR'))
}

export function findKnownNominalForm(token: string): NominalAnalysis | undefined {
  return analyzeNominalForm(token)
}

export function analyzeRegularVerbForm(token: string): RegularVerbAnalysis | undefined {
  return regularVerbForms.get(token.toLocaleLowerCase('es-AR'))
}

/** Returns undefined when a lemma or feature cell is outside the declared inventory. */
export function conjugateRegularVerb(request: VerbInflectionRequest): string | undefined {
  if (request.mood !== 'indicative' || request.tense !== 'present') return undefined
  const lexeme = regularVerbLexemes.find((entry) => entry.lemma === request.lemma)
  if (!lexeme) return undefined
  const cell = regularPresentIndicativeEndings[lexeme.conjugation].find((candidate) =>
    candidate.person === request.person && candidate.number === request.number &&
    (candidate.treatment === 'shared' || candidate.treatment === request.treatment),
  )
  if (!cell) return undefined
  return `${lexeme.root}${cell.ending}`
}
