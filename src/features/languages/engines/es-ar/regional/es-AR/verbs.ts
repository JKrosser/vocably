import { voseoLexicon } from './data.ts'

export type VerbConjugation = 'ar' | 'er' | 'ir'
export type VerbPerson = 1 | 2 | 3
export type VerbNumber = 'singular' | 'plural'
export type VerbMood = 'indicative' | 'subjunctive' | 'imperative'
export type VerbTense = 'present' | 'preterite' | 'imperfect' | 'future' | 'conditional'
export type AddressTreatment = 'voseo' | 'tuteo'
export type VerbCell = Readonly<{
  person: VerbPerson
  number: VerbNumber
  mood: VerbMood
  tense: VerbTense
  treatment: AddressTreatment | 'shared'
}>

export type RegularVerbLexeme = Readonly<{
  lemma: string
  infinitive: string
  root: string
  conjugation: VerbConjugation
  source: 'RAE-model-conjugations' | 'DPD-voseo'
}>

export type LexicalVerbException = Readonly<{
  lemma: string
  form: string
  cell: VerbCell
  source: 'DPD-voseo'
}>

/** Only these explicitly listed regular lexemes use the regular present-indicative paradigm. */
export const regularVerbLexemes: readonly RegularVerbLexeme[] = Object.freeze([
  { lemma: 'cantar', infinitive: 'cantar', root: 'cant', conjugation: 'ar', source: 'DPD-voseo' },
  { lemma: 'comer', infinitive: 'comer', root: 'com', conjugation: 'er', source: 'RAE-model-conjugations' },
  { lemma: 'vivir', infinitive: 'vivir', root: 'viv', conjugation: 'ir', source: 'RAE-model-conjugations' },
])

/** Exact irregular voseo cells are sourced from the existing attested lexicon; no other cells are inferred. */
const entriesByForm = new Map(voseoLexicon.map((entry) => [entry.form, entry]))
function existingVoseoException(form: string, lemma: string): LexicalVerbException {
  const entry = entriesByForm.get(form)
  if (!entry || entry.lemma !== lemma) throw new Error(`Missing documented lexical exception: ${lemma} ${form}`)
  return {
    lemma,
    form,
    cell: { person: 2, number: 'singular', mood: 'indicative', tense: 'present', treatment: 'voseo' },
    source: 'DPD-voseo',
  }
}

export const lexicalVerbExceptions: readonly LexicalVerbException[] = Object.freeze([
  existingVoseoException('sos', 'ser'),
  existingVoseoException('podés', 'poder'),
])

type PresentCell = Readonly<{ person: VerbPerson; number: VerbNumber; treatment: VerbCell['treatment']; ending: string }>
const freezePresentCells = (cells: PresentCell[]) => Object.freeze(cells)
export const regularPresentIndicativeEndings: Readonly<Record<VerbConjugation, readonly PresentCell[]>> = Object.freeze({
  ar: freezePresentCells([
    { person: 1, number: 'singular', treatment: 'shared', ending: 'o' },
    { person: 2, number: 'singular', treatment: 'tuteo', ending: 'as' },
    { person: 2, number: 'singular', treatment: 'voseo', ending: 'ás' },
    { person: 3, number: 'singular', treatment: 'shared', ending: 'a' },
    { person: 1, number: 'plural', treatment: 'shared', ending: 'amos' },
    { person: 3, number: 'plural', treatment: 'shared', ending: 'an' },
  ]),
  er: freezePresentCells([
    { person: 1, number: 'singular', treatment: 'shared', ending: 'o' },
    { person: 2, number: 'singular', treatment: 'tuteo', ending: 'es' },
    { person: 2, number: 'singular', treatment: 'voseo', ending: 'és' },
    { person: 3, number: 'singular', treatment: 'shared', ending: 'e' },
    { person: 1, number: 'plural', treatment: 'shared', ending: 'emos' },
    { person: 3, number: 'plural', treatment: 'shared', ending: 'en' },
  ]),
  ir: freezePresentCells([
    { person: 1, number: 'singular', treatment: 'shared', ending: 'o' },
    { person: 2, number: 'singular', treatment: 'tuteo', ending: 'es' },
    { person: 2, number: 'singular', treatment: 'voseo', ending: 'ís' },
    { person: 3, number: 'singular', treatment: 'shared', ending: 'e' },
    { person: 1, number: 'plural', treatment: 'shared', ending: 'imos' },
    { person: 3, number: 'plural', treatment: 'shared', ending: 'en' },
  ]),
})
