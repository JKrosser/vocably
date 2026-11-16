export type Gender = 'masculine' | 'feminine' | 'neuter'
export type NounEntry = Readonly<{ lemma: string; gender: Gender; plural: string; pluralPattern: string }>
export type VerbEntry = Readonly<{ lemma: string; forms: readonly [string, string, string, string, string, string]; formation: 'regular' | 'irregular' }>

// Deliberately closed lexicon: plural forms are lexical records, not a productive guess.
export const nouns: readonly NounEntry[] = Object.freeze([
  { lemma: 'Mann', gender: 'masculine', plural: 'Männer', pluralPattern: 'umlaut-er' },
  { lemma: 'Tisch', gender: 'masculine', plural: 'Tische', pluralPattern: '-e' },
  { lemma: 'Hund', gender: 'masculine', plural: 'Hunde', pluralPattern: '-e' },
  { lemma: 'Frau', gender: 'feminine', plural: 'Frauen', pluralPattern: '-en' },
  { lemma: 'Stadt', gender: 'feminine', plural: 'Städte', pluralPattern: 'umlaut-e' },
  { lemma: 'Katze', gender: 'feminine', plural: 'Katzen', pluralPattern: '-n' },
  { lemma: 'Blume', gender: 'feminine', plural: 'Blumen', pluralPattern: '-n' },
  { lemma: 'Kind', gender: 'neuter', plural: 'Kinder', pluralPattern: '-er' },
  { lemma: 'Buch', gender: 'neuter', plural: 'Bücher', pluralPattern: 'umlaut-er' },
  { lemma: 'Auto', gender: 'neuter', plural: 'Autos', pluralPattern: '-s' },
  { lemma: 'Lehrer', gender: 'masculine', plural: 'Lehrer', pluralPattern: 'zero' },
  { lemma: 'Mädchen', gender: 'neuter', plural: 'Mädchen', pluralPattern: 'zero' },
])

export const irregularVerbs: Readonly<Record<string, readonly [string, string, string, string, string, string]>> = Object.freeze({
  sein: ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'],
  haben: ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'],
  werden: ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'],
  gehen: ['gehe', 'gehst', 'geht', 'gehen', 'geht', 'gehen'],
  machen: ['mache', 'machst', 'macht', 'machen', 'macht', 'machen'],
  sprechen: ['spreche', 'sprichst', 'spricht', 'sprechen', 'sprecht', 'sprechen'],
})
export const regularVerbs: readonly string[] = Object.freeze(['lernen', 'kaufen', 'wohnen', 'spielen'])
export const persons = Object.freeze(['1sg', '2sg', '3sg', '1pl', '2pl', '3pl'] as const)

export function verbParadigm(lemma: string): VerbEntry | undefined {
  const irregular = irregularVerbs[lemma]
  if (irregular) return { lemma, forms: irregular, formation: 'irregular' }
  if (!regularVerbs.includes(lemma) || !lemma.endsWith('en')) return undefined
  const stem = lemma.slice(0, -2)
  return { lemma, forms: [`${stem}e`, `${stem}st`, `${stem}t`, `${stem}en`, `${stem}t`, `${stem}en`], formation: 'regular' }
}

export type PronounReading = Readonly<{ form: string; person: number; number: 'singular' | 'plural'; gender?: Gender; case: 'nominative' | 'accusative' }>
export const pronouns: readonly PronounReading[] = Object.freeze([
  { form: 'ich', person: 1, number: 'singular', case: 'nominative' }, { form: 'mich', person: 1, number: 'singular', case: 'accusative' },
  { form: 'du', person: 2, number: 'singular', case: 'nominative' }, { form: 'dich', person: 2, number: 'singular', case: 'accusative' },
  { form: 'er', person: 3, number: 'singular', gender: 'masculine', case: 'nominative' }, { form: 'ihn', person: 3, number: 'singular', gender: 'masculine', case: 'accusative' },
  { form: 'sie', person: 3, number: 'singular', gender: 'feminine', case: 'nominative' }, { form: 'sie', person: 3, number: 'singular', gender: 'feminine', case: 'accusative' },
  { form: 'es', person: 3, number: 'singular', gender: 'neuter', case: 'nominative' }, { form: 'es', person: 3, number: 'singular', gender: 'neuter', case: 'accusative' },
  { form: 'wir', person: 1, number: 'plural', case: 'nominative' }, { form: 'uns', person: 1, number: 'plural', case: 'accusative' },
  { form: 'ihr', person: 2, number: 'plural', case: 'nominative' }, { form: 'euch', person: 2, number: 'plural', case: 'accusative' },
  { form: 'sie', person: 3, number: 'plural', case: 'nominative' }, { form: 'sie', person: 3, number: 'plural', case: 'accusative' },
  { form: 'Sie', person: 3, number: 'plural', case: 'nominative' }, { form: 'Sie', person: 3, number: 'plural', case: 'accusative' },
])
