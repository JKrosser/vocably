/** Inventário fechado revisto para pt-BR; não representa um dicionário completo. */
export type Gender = 'masculine' | 'feminine'
export type NumberValue = 'singular' | 'plural'
export type NounEntry = Readonly<{ lemma: string; gender: Gender; plural: string; pluralClass: 'vowel-s' | 'r-es' | 'z-es' | 'm-ns' | 'lexical'; formation: 'regular' | 'lexical-exception' }>
export type AdjectiveEntry = Readonly<{ lemma: string; gender: Gender | 'common'; number: NumberValue }>
export type PronounEntry = Readonly<{ form: string; role: 'subject' | 'object' | 'reflexive'; agreementPerson: 1 | 2 | 3; number: NumberValue; discoursePerson: 1 | 2 | 3 }>
export type RegularVerbEntry = Readonly<{ lemma: string; root: string; conjugation: 'ar' | 'er' | 'ir' }>
export type PresentParadigm = readonly [string, string, string, string, string]

export const nouns: readonly NounEntry[] = Object.freeze([
  { lemma: 'livro', gender: 'masculine', plural: 'livros', pluralClass: 'vowel-s', formation: 'regular' },
  { lemma: 'casa', gender: 'feminine', plural: 'casas', pluralClass: 'vowel-s', formation: 'regular' },
  { lemma: 'cidade', gender: 'feminine', plural: 'cidades', pluralClass: 'vowel-s', formation: 'regular' },
  { lemma: 'flor', gender: 'feminine', plural: 'flores', pluralClass: 'r-es', formation: 'regular' },
  { lemma: 'mulher', gender: 'feminine', plural: 'mulheres', pluralClass: 'r-es', formation: 'regular' },
  { lemma: 'luz', gender: 'feminine', plural: 'luzes', pluralClass: 'z-es', formation: 'regular' },
  { lemma: 'homem', gender: 'masculine', plural: 'homens', pluralClass: 'm-ns', formation: 'regular' },
  { lemma: 'pão', gender: 'masculine', plural: 'pães', pluralClass: 'lexical', formation: 'lexical-exception' },
  { lemma: 'mão', gender: 'feminine', plural: 'mãos', pluralClass: 'lexical', formation: 'lexical-exception' },
  { lemma: 'cão', gender: 'masculine', plural: 'cães', pluralClass: 'lexical', formation: 'lexical-exception' },
  { lemma: 'gente', gender: 'feminine', plural: 'gentes', pluralClass: 'vowel-s', formation: 'regular' },
])

export const adjectives: readonly AdjectiveEntry[] = Object.freeze([
  { lemma: 'bonito', gender: 'masculine', number: 'singular' },
  { lemma: 'bonita', gender: 'feminine', number: 'singular' },
  { lemma: 'bonitos', gender: 'masculine', number: 'plural' },
  { lemma: 'bonitas', gender: 'feminine', number: 'plural' },
  { lemma: 'novo', gender: 'masculine', number: 'singular' },
  { lemma: 'nova', gender: 'feminine', number: 'singular' },
  { lemma: 'novos', gender: 'masculine', number: 'plural' },
  { lemma: 'novas', gender: 'feminine', number: 'plural' },
  { lemma: 'grande', gender: 'common', number: 'singular' },
  { lemma: 'grandes', gender: 'common', number: 'plural' },
])

/** Address forms use third-person verbal agreement in the documented standard paradigms. */
export const personalPronouns: readonly PronounEntry[] = Object.freeze([
  { form: 'eu', role: 'subject', agreementPerson: 1, discoursePerson: 1, number: 'singular' },
  { form: 'tu', role: 'subject', agreementPerson: 2, discoursePerson: 2, number: 'singular' },
  { form: 'você', role: 'subject', agreementPerson: 3, discoursePerson: 2, number: 'singular' },
  { form: 'você', role: 'object', agreementPerson: 3, discoursePerson: 2, number: 'singular' },
  { form: 'ele', role: 'subject', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'ele', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'ela', role: 'subject', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'ela', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'nós', role: 'subject', agreementPerson: 1, discoursePerson: 1, number: 'plural' },
  { form: 'vocês', role: 'subject', agreementPerson: 3, discoursePerson: 2, number: 'plural' },
  { form: 'vocês', role: 'object', agreementPerson: 3, discoursePerson: 2, number: 'plural' },
  { form: 'eles', role: 'subject', agreementPerson: 3, discoursePerson: 3, number: 'plural' },
  { form: 'eles', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'plural' },
  { form: 'elas', role: 'subject', agreementPerson: 3, discoursePerson: 3, number: 'plural' },
  { form: 'elas', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'plural' },
  { form: 'me', role: 'object', agreementPerson: 1, discoursePerson: 1, number: 'singular' },
  { form: 'mim', role: 'object', agreementPerson: 1, discoursePerson: 1, number: 'singular' },
  { form: 'comigo', role: 'object', agreementPerson: 1, discoursePerson: 1, number: 'singular' },
  { form: 'te', role: 'object', agreementPerson: 2, discoursePerson: 2, number: 'singular' },
  { form: 'ti', role: 'object', agreementPerson: 2, discoursePerson: 2, number: 'singular' },
  { form: 'contigo', role: 'object', agreementPerson: 2, discoursePerson: 2, number: 'singular' },
  { form: 'se', role: 'reflexive', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'si', role: 'reflexive', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'consigo', role: 'reflexive', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'o', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'a', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'os', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'plural' },
  { form: 'as', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'plural' },
  { form: 'lhe', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'singular' },
  { form: 'lhes', role: 'object', agreementPerson: 3, discoursePerson: 3, number: 'plural' },
  { form: 'nos', role: 'object', agreementPerson: 1, discoursePerson: 1, number: 'plural' },
  { form: 'conosco', role: 'object', agreementPerson: 1, discoursePerson: 1, number: 'plural' },
])

export const regularVerbs: readonly RegularVerbEntry[] = Object.freeze([
  { lemma: 'falar', root: 'fal', conjugation: 'ar' },
  { lemma: 'estudar', root: 'estud', conjugation: 'ar' },
  { lemma: 'comer', root: 'com', conjugation: 'er' },
  { lemma: 'vender', root: 'vend', conjugation: 'er' },
  { lemma: 'partir', root: 'part', conjugation: 'ir' },
  { lemma: 'abrir', root: 'abr', conjugation: 'ir' },
])

export const irregularPresent: Readonly<Record<string, PresentParadigm>> = Object.freeze({
  ser: ['sou', 'és', 'é', 'somos', 'são'],
  estar: ['estou', 'estás', 'está', 'estamos', 'estão'],
  ter: ['tenho', 'tens', 'tem', 'temos', 'têm'],
  ir: ['vou', 'vais', 'vai', 'vamos', 'vão'],
  fazer: ['faço', 'fazes', 'faz', 'fazemos', 'fazem'],
})
