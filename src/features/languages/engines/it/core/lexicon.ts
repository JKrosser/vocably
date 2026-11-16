/** Bounded, reviewed inventory. This is intentionally not a general Italian dictionary. */
export type Gender = 'masculine' | 'feminine'
export type NumberValue = 'singular' | 'plural'
export type NominalEntry = Readonly<{
  lemma: string
  gender: Gender
  plural: string
  pluralClass: 'masculine-o-i' | 'masculine-a-i' | 'feminine-a-e' | 'feminine-ca-che' | 'e-i' | 'lexical'
  formation: 'regular' | 'lexical-exception'
  onset: 'vowel' | 'ordinary' | 's-cluster' | 'z' | 'gn' | 'ps' | 'pn' | 'x' | 'y'
}>
export type AdjectiveEntry = Readonly<{ lemma: string; gender: Gender | 'common'; number: NumberValue; formation: 'regular' }>

export const nouns: readonly NominalEntry[] = Object.freeze([
  { lemma: 'libro', gender: 'masculine', plural: 'libri', pluralClass: 'masculine-o-i', formation: 'regular', onset: 'ordinary' },
  { lemma: 'ragazzo', gender: 'masculine', plural: 'ragazzi', pluralClass: 'masculine-o-i', formation: 'regular', onset: 'ordinary' },
  { lemma: 'studente', gender: 'masculine', plural: 'studenti', pluralClass: 'e-i', formation: 'regular', onset: 's-cluster' },
  { lemma: 'amico', gender: 'masculine', plural: 'amici', pluralClass: 'masculine-o-i', formation: 'regular', onset: 'vowel' },
  { lemma: 'zaino', gender: 'masculine', plural: 'zaini', pluralClass: 'masculine-o-i', formation: 'regular', onset: 'z' },
  { lemma: 'psicologo', gender: 'masculine', plural: 'psicologi', pluralClass: 'masculine-o-i', formation: 'regular', onset: 'ps' },
  { lemma: 'pneumatico', gender: 'masculine', plural: 'pneumatici', pluralClass: 'masculine-o-i', formation: 'regular', onset: 'pn' },
  { lemma: 'albero', gender: 'masculine', plural: 'alberi', pluralClass: 'masculine-o-i', formation: 'regular', onset: 'vowel' },
  { lemma: 'casa', gender: 'feminine', plural: 'case', pluralClass: 'feminine-a-e', formation: 'regular', onset: 'ordinary' },
  { lemma: 'ragazza', gender: 'feminine', plural: 'ragazze', pluralClass: 'feminine-a-e', formation: 'regular', onset: 'ordinary' },
  { lemma: 'notte', gender: 'feminine', plural: 'notti', pluralClass: 'e-i', formation: 'regular', onset: 'ordinary' },
  { lemma: 'amica', gender: 'feminine', plural: 'amiche', pluralClass: 'feminine-ca-che', formation: 'regular', onset: 'vowel' },
  { lemma: 'mano', gender: 'feminine', plural: 'mani', pluralClass: 'lexical', formation: 'lexical-exception', onset: 'ordinary' },
  { lemma: 'uomo', gender: 'masculine', plural: 'uomini', pluralClass: 'lexical', formation: 'lexical-exception', onset: 'vowel' },
  { lemma: 'problema', gender: 'masculine', plural: 'problemi', pluralClass: 'masculine-a-i', formation: 'regular', onset: 'ordinary' },
])

export const adjectives: readonly AdjectiveEntry[] = Object.freeze([
  { lemma: 'rosso', gender: 'masculine', number: 'singular', formation: 'regular' },
  { lemma: 'rossa', gender: 'feminine', number: 'singular', formation: 'regular' },
  { lemma: 'rossi', gender: 'masculine', number: 'plural', formation: 'regular' },
  { lemma: 'rosse', gender: 'feminine', number: 'plural', formation: 'regular' },
  { lemma: 'grande', gender: 'common', number: 'singular', formation: 'regular' },
  { lemma: 'grandi', gender: 'common', number: 'plural', formation: 'regular' },
])

export function nominalForms(entry: NominalEntry): readonly Readonly<{ form: string; number: NumberValue }>[] {
  return [{ form: entry.lemma, number: 'singular' }, { form: pluralizeRegisteredNoun(entry), number: 'plural' }]
}

export function pluralizeRegisteredNoun(entry: NominalEntry): string {
  if (entry.pluralClass === 'lexical') return entry.plural
  const suffix = entry.pluralClass === 'masculine-o-i' ? ['o', 'i']
    : entry.pluralClass === 'masculine-a-i' ? ['a', 'i']
      : entry.pluralClass === 'feminine-ca-che' ? ['ca', 'che']
      : entry.pluralClass === 'feminine-a-e' ? ['a', 'e'] : ['e', 'i']
  if (!entry.lemma.endsWith(suffix[0]!)) throw new Error(`Lexical class does not match lemma: ${entry.lemma}`)
  const plural = `${entry.lemma.slice(0, -suffix[0]!.length)}${suffix[1]}`
  if (plural !== entry.plural) throw new Error(`Recorded plural disagrees with the declared class: ${entry.lemma}`)
  return plural
}
