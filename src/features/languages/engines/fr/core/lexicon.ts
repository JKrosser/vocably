/** Inventario cerrado y revisado para fr-FR; no es un diccionario completo del francés. */
export type Gender = 'masculine' | 'feminine'
export type NumberValue = 'singular' | 'plural'
/** vowel: empieza con vocal o h muda (l'ami, l'homme); aspirated-h: h aspirada (le héros); consonant: el resto. */
export type Onset = 'vowel' | 'aspirated-h' | 'consonant'
export type NounEntry = Readonly<{ lemma: string; gender: Gender; plural: string; pluralClass: 's' | 'x' | 'invariable' | 'al-aux' | 'lexical'; formation: 'regular' | 'lexical-exception'; onset: Onset }>
export type AdjectiveEntry = Readonly<{ lemma: string; gender: Gender | 'common'; number: NumberValue }>
export type PronounEntry = Readonly<{ form: string; person: 1 | 2 | 3; number: NumberValue }>

export const nouns: readonly NounEntry[] = Object.freeze([
  { lemma: 'livre', gender: 'masculine', plural: 'livres', pluralClass: 's', formation: 'regular', onset: 'consonant' },
  { lemma: 'maison', gender: 'feminine', plural: 'maisons', pluralClass: 's', formation: 'regular', onset: 'consonant' },
  { lemma: 'ami', gender: 'masculine', plural: 'amis', pluralClass: 's', formation: 'regular', onset: 'vowel' },
  { lemma: 'amie', gender: 'feminine', plural: 'amies', pluralClass: 's', formation: 'regular', onset: 'vowel' },
  { lemma: 'école', gender: 'feminine', plural: 'écoles', pluralClass: 's', formation: 'regular', onset: 'vowel' },
  { lemma: 'homme', gender: 'masculine', plural: 'hommes', pluralClass: 's', formation: 'regular', onset: 'vowel' },
  { lemma: 'femme', gender: 'feminine', plural: 'femmes', pluralClass: 's', formation: 'regular', onset: 'consonant' },
  { lemma: 'héros', gender: 'masculine', plural: 'héros', pluralClass: 'invariable', formation: 'regular', onset: 'aspirated-h' },
  { lemma: 'voiture', gender: 'feminine', plural: 'voitures', pluralClass: 's', formation: 'regular', onset: 'consonant' },
  { lemma: 'bateau', gender: 'masculine', plural: 'bateaux', pluralClass: 'x', formation: 'regular', onset: 'consonant' },
  { lemma: 'jeu', gender: 'masculine', plural: 'jeux', pluralClass: 'x', formation: 'regular', onset: 'consonant' },
  { lemma: 'journal', gender: 'masculine', plural: 'journaux', pluralClass: 'al-aux', formation: 'regular', onset: 'consonant' },
  { lemma: 'cheval', gender: 'masculine', plural: 'chevaux', pluralClass: 'al-aux', formation: 'regular', onset: 'consonant' },
  { lemma: 'prix', gender: 'masculine', plural: 'prix', pluralClass: 'invariable', formation: 'regular', onset: 'consonant' },
  { lemma: 'œil', gender: 'masculine', plural: 'yeux', pluralClass: 'lexical', formation: 'lexical-exception', onset: 'vowel' },
  { lemma: 'travail', gender: 'masculine', plural: 'travaux', pluralClass: 'lexical', formation: 'lexical-exception', onset: 'consonant' },
  { lemma: 'problème', gender: 'masculine', plural: 'problèmes', pluralClass: 's', formation: 'regular', onset: 'consonant' },
  { lemma: 'ville', gender: 'feminine', plural: 'villes', pluralClass: 's', formation: 'regular', onset: 'consonant' },
])

export const adjectives: readonly AdjectiveEntry[] = Object.freeze([
  { lemma: 'petit', gender: 'masculine', number: 'singular' }, { lemma: 'petite', gender: 'feminine', number: 'singular' },
  { lemma: 'petits', gender: 'masculine', number: 'plural' }, { lemma: 'petites', gender: 'feminine', number: 'plural' },
  { lemma: 'grand', gender: 'masculine', number: 'singular' }, { lemma: 'grande', gender: 'feminine', number: 'singular' },
  { lemma: 'grands', gender: 'masculine', number: 'plural' }, { lemma: 'grandes', gender: 'feminine', number: 'plural' },
  { lemma: 'noir', gender: 'masculine', number: 'singular' }, { lemma: 'noire', gender: 'feminine', number: 'singular' },
  { lemma: 'noirs', gender: 'masculine', number: 'plural' }, { lemma: 'noires', gender: 'feminine', number: 'plural' },
  { lemma: 'rouge', gender: 'common', number: 'singular' }, { lemma: 'rouges', gender: 'common', number: 'plural' },
])

/** Pronombres sujeto; «on» concuerda en tercera del singular. */
export const subjectPronouns: readonly PronounEntry[] = Object.freeze([
  { form: 'je', person: 1, number: 'singular' }, { form: "j'", person: 1, number: 'singular' }, { form: 'tu', person: 2, number: 'singular' },
  { form: 'il', person: 3, number: 'singular' }, { form: 'elle', person: 3, number: 'singular' }, { form: 'on', person: 3, number: 'singular' },
  { form: 'nous', person: 1, number: 'plural' }, { form: 'vous', person: 2, number: 'plural' },
  { form: 'ils', person: 3, number: 'plural' }, { form: 'elles', person: 3, number: 'plural' },
])
