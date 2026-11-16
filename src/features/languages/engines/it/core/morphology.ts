import { adjectives, nominalForms, nouns, pluralizeRegisteredNoun, type Gender, type NumberValue } from './lexicon.ts'

export type NominalAnalysis = Readonly<{ lemma: string; form: string; partOfSpeech: 'noun'; gender: Gender; number: NumberValue; formation: 'regular' | 'lexical-exception' }>
export type AdjectiveAnalysis = Readonly<{ lemma: string; form: string; partOfSpeech: 'adjective'; gender: Gender | 'common'; number: NumberValue; formation: 'regular' }>
export type VerbPerson = 1 | 2 | 3
export type VerbNumber = 'singular' | 'plural'
export type VerbAnalysis = Readonly<{ lemma: string; form: string; partOfSpeech: 'verb'; person: VerbPerson; number: VerbNumber; mood: 'indicative'; tense: 'present'; formation: 'regular' | 'lexical-exception' }>

const nominalByForm = new Map(nouns.flatMap((entry) => nominalForms(entry).map(({ form, number }) => [form, { lemma: entry.lemma, form, partOfSpeech: 'noun' as const, gender: entry.gender, number, formation: entry.formation } satisfies NominalAnalysis])))
const adjectiveForms = new Map(adjectives.map((entry) => [entry.lemma, { ...entry, form: entry.lemma, partOfSpeech: 'adjective' as const } satisfies AdjectiveAnalysis]))

export function analyzeNoun(form: string): NominalAnalysis | undefined { return nominalByForm.get(form.toLocaleLowerCase('it-IT')) }
export function analyzeAdjective(form: string): AdjectiveAnalysis | undefined { return adjectiveForms.get(form.toLocaleLowerCase('it-IT')) }
export function pluralizeNoun(lemma: string): string | undefined {
  const entry = nouns.find((noun) => noun.lemma === lemma.toLocaleLowerCase('it-IT'))
  return entry ? pluralizeRegisteredNoun(entry) : undefined
}

export const regularPresentEndings = Object.freeze({
  are: [{ person: 1, number: 'singular', ending: 'o' }, { person: 2, number: 'singular', ending: 'i' }, { person: 3, number: 'singular', ending: 'a' }, { person: 1, number: 'plural', ending: 'iamo' }, { person: 2, number: 'plural', ending: 'ate' }, { person: 3, number: 'plural', ending: 'ano' }],
  ere: [{ person: 1, number: 'singular', ending: 'o' }, { person: 2, number: 'singular', ending: 'i' }, { person: 3, number: 'singular', ending: 'e' }, { person: 1, number: 'plural', ending: 'iamo' }, { person: 2, number: 'plural', ending: 'ete' }, { person: 3, number: 'plural', ending: 'ono' }],
  ire: [{ person: 1, number: 'singular', ending: 'o' }, { person: 2, number: 'singular', ending: 'i' }, { person: 3, number: 'singular', ending: 'e' }, { person: 1, number: 'plural', ending: 'iamo' }, { person: 2, number: 'plural', ending: 'ite' }, { person: 3, number: 'plural', ending: 'ono' }],
  'ire-isc': [{ person: 1, number: 'singular', ending: 'isco' }, { person: 2, number: 'singular', ending: 'isci' }, { person: 3, number: 'singular', ending: 'isce' }, { person: 1, number: 'plural', ending: 'iamo' }, { person: 2, number: 'plural', ending: 'ite' }, { person: 3, number: 'plural', ending: 'iscono' }],
} as const)

type RegularClass = keyof typeof regularPresentEndings
type RegularVerb = Readonly<{ lemma: string; root: string; conjugation: RegularClass }>
const regularVerbs: readonly RegularVerb[] = Object.freeze([
  { lemma: 'parlare', root: 'parl', conjugation: 'are' },
  { lemma: 'lavorare', root: 'lavor', conjugation: 'are' },
  { lemma: 'credere', root: 'cred', conjugation: 'ere' },
  { lemma: 'leggere', root: 'legg', conjugation: 'ere' },
  { lemma: 'dormire', root: 'dorm', conjugation: 'ire' },
  { lemma: 'partire', root: 'part', conjugation: 'ire' },
  { lemma: 'finire', root: 'fin', conjugation: 'ire-isc' },
  { lemma: 'capire', root: 'cap', conjugation: 'ire-isc' },
])
const personCells = [{ person: 1, number: 'singular' }, { person: 2, number: 'singular' }, { person: 3, number: 'singular' }, { person: 1, number: 'plural' }, { person: 2, number: 'plural' }, { person: 3, number: 'plural' }] as const
const irregularForms: readonly VerbAnalysis[] = Object.freeze([
  ...forms('essere', ['sono', 'sei', 'è', 'siamo', 'siete', 'sono']),
  ...forms('avere', ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno']),
  ...forms('fare', ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno']),
  ...forms('andare', ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno']),
  ...forms('stare', ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno']),
])
function forms(lemma: string, values: readonly string[]): VerbAnalysis[] { return values.map((form, i) => ({ lemma, form, partOfSpeech: 'verb', ...personCells[i]!, mood: 'indicative', tense: 'present', formation: 'lexical-exception' })) }
const verbByForm = new Map<string, VerbAnalysis[]>()
function addVerbForm(entry: VerbAnalysis) { verbByForm.set(entry.form, [...(verbByForm.get(entry.form) ?? []), entry]) }
for (const entry of irregularForms) addVerbForm(entry)
for (const verb of regularVerbs) for (const [index, cell] of regularPresentEndings[verb.conjugation].entries()) {
  const form = `${verb.root}${cell.ending}`
  addVerbForm({ lemma: verb.lemma, form, partOfSpeech: 'verb', ...personCells[index]!, mood: 'indicative', tense: 'present', formation: 'regular' })
}

export function analyzeVerb(form: string): readonly VerbAnalysis[] { return verbByForm.get(form.toLocaleLowerCase('it-IT')) ?? [] }
export function conjugatePresent(lemma: string, person: VerbPerson, number: VerbNumber): string | undefined {
  const irregular = irregularForms.find((entry) => entry.lemma === lemma && entry.person === person && entry.number === number)
  if (irregular) return irregular.form
  const verb = regularVerbs.find((entry) => entry.lemma === lemma)
  if (!verb) return undefined
  const cell = regularPresentEndings[verb.conjugation].find((entry) => entry.person === person && entry.number === number)
  return cell ? `${verb.root}${cell.ending}` : undefined
}
