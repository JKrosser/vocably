/** Closed, reviewed English inventory. It is not a complete lexicon. */
export type NounEntry = Readonly<{
  lemma: string
  countability: 'countable' | 'uncountable'
  plural?: string
  pluralRule?: 's' | 'es' | 'consonant-y' | 'lexical'
  initialSound: 'vowel' | 'consonant'
}>
export type PronounEntry = Readonly<{ form: string; grammaticalCase: 'subject' | 'object'; person: 1 | 2 | 3; number: 'singular' | 'plural' }>
export type RegularVerbEntry = Readonly<{
  lemma: string
  thirdPersonRule: 's' | 'es' | 'consonant-y' | 'lexical'
  thirdPersonForm?: string
  presentParticipleRule: 'ing' | 'drop-e' | 'double-final' | 'lexical'
  presentParticiple?: string
}>

export const nouns: readonly NounEntry[] = Object.freeze([
  { lemma: 'book', countability: 'countable', pluralRule: 's', initialSound: 'consonant' },
  { lemma: 'house', countability: 'countable', pluralRule: 's', initialSound: 'consonant' },
  { lemma: 'city', countability: 'countable', pluralRule: 'consonant-y', initialSound: 'consonant' },
  { lemma: 'class', countability: 'countable', pluralRule: 'es', initialSound: 'consonant' },
  { lemma: 'box', countability: 'countable', pluralRule: 'es', initialSound: 'consonant' },
  { lemma: 'bus', countability: 'countable', pluralRule: 'es', initialSound: 'consonant' },
  { lemma: 'child', countability: 'countable', plural: 'children', pluralRule: 'lexical', initialSound: 'consonant' },
  { lemma: 'man', countability: 'countable', plural: 'men', pluralRule: 'lexical', initialSound: 'consonant' },
  { lemma: 'woman', countability: 'countable', plural: 'women', pluralRule: 'lexical', initialSound: 'consonant' },
  { lemma: 'person', countability: 'countable', plural: 'people', pluralRule: 'lexical', initialSound: 'consonant' },
  { lemma: 'apple', countability: 'countable', pluralRule: 's', initialSound: 'vowel' },
  { lemma: 'hour', countability: 'countable', pluralRule: 's', initialSound: 'vowel' },
  { lemma: 'university', countability: 'countable', pluralRule: 'consonant-y', initialSound: 'consonant' },
  { lemma: 'advice', countability: 'uncountable', initialSound: 'vowel' },
  { lemma: 'information', countability: 'uncountable', initialSound: 'vowel' },
  { lemma: 'furniture', countability: 'uncountable', initialSound: 'consonant' },
  { lemma: 'water', countability: 'uncountable', initialSound: 'consonant' },
  { lemma: 'rice', countability: 'uncountable', initialSound: 'consonant' },
])

export const personalPronouns: readonly PronounEntry[] = Object.freeze([
  { form: 'i', grammaticalCase: 'subject', person: 1, number: 'singular' },
  { form: 'you', grammaticalCase: 'subject', person: 2, number: 'singular' },
  { form: 'you', grammaticalCase: 'subject', person: 2, number: 'plural' },
  { form: 'he', grammaticalCase: 'subject', person: 3, number: 'singular' },
  { form: 'she', grammaticalCase: 'subject', person: 3, number: 'singular' },
  { form: 'it', grammaticalCase: 'subject', person: 3, number: 'singular' },
  { form: 'we', grammaticalCase: 'subject', person: 1, number: 'plural' },
  { form: 'they', grammaticalCase: 'subject', person: 3, number: 'plural' },
  { form: 'me', grammaticalCase: 'object', person: 1, number: 'singular' },
  { form: 'you', grammaticalCase: 'object', person: 2, number: 'singular' },
  { form: 'you', grammaticalCase: 'object', person: 2, number: 'plural' },
  { form: 'him', grammaticalCase: 'object', person: 3, number: 'singular' },
  { form: 'her', grammaticalCase: 'object', person: 3, number: 'singular' },
  { form: 'it', grammaticalCase: 'object', person: 3, number: 'singular' },
  { form: 'us', grammaticalCase: 'object', person: 1, number: 'plural' },
  { form: 'them', grammaticalCase: 'object', person: 3, number: 'plural' },
])

export const regularVerbs: readonly RegularVerbEntry[] = Object.freeze([
  { lemma: 'work', thirdPersonRule: 's', presentParticipleRule: 'ing' },
  { lemma: 'play', thirdPersonRule: 's', presentParticipleRule: 'ing' },
  { lemma: 'study', thirdPersonRule: 'consonant-y', presentParticipleRule: 'ing' },
  { lemma: 'watch', thirdPersonRule: 'es', presentParticipleRule: 'ing' },
  { lemma: 'read', thirdPersonRule: 's', presentParticipleRule: 'ing' },
  { lemma: 'make', thirdPersonRule: 's', presentParticipleRule: 'drop-e' },
  { lemma: 'write', thirdPersonRule: 's', presentParticipleRule: 'drop-e' },
  { lemma: 'run', thirdPersonRule: 's', presentParticipleRule: 'double-final', presentParticiple: 'running' },
  { lemma: 'travel', thirdPersonRule: 's', presentParticipleRule: 'lexical', presentParticiple: 'traveling' },
])

/** High-frequency present-simple paradigms that do not use the regular verb rule. */
export const irregularPresent: Readonly<Record<string, Readonly<{ basePersons: readonly string[]; thirdPersonSingular: string }>>> = Object.freeze({
  be: { basePersons: ['am', 'are', 'are', 'are', 'are'], thirdPersonSingular: 'is' },
  have: { basePersons: ['have', 'have', 'have', 'have', 'have'], thirdPersonSingular: 'has' },
  do: { basePersons: ['do', 'do', 'do', 'do', 'do'], thirdPersonSingular: 'does' },
})

/** Supported frame nouns used by local subject–verb agreement; not a noun parser. */
export const countableSubjects: Readonly<Record<string, 'singular' | 'plural'>> = Object.freeze({
  book: 'singular', books: 'plural', house: 'singular', houses: 'plural', city: 'singular', cities: 'plural',
  class: 'singular', classes: 'plural', box: 'singular', boxes: 'plural', bus: 'singular', buses: 'plural',
  child: 'singular', children: 'plural', man: 'singular', men: 'plural', woman: 'singular', women: 'plural', person: 'singular', people: 'plural',
})
