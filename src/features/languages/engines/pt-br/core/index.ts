import type { ExceptionRecord, LexiconRecord, MorphologyRecord, ValidatorDefinition } from '../../core/dataContracts.ts'
import { adjectives, irregularPresent, nouns, personalPronouns, regularVerbs } from './lexicon.ts'
export * from './lexicon.ts'
export * from './morphology.ts'
export * from './validators.ts'
export * from './explanations.ts'
export { grammar } from './grammar.ts'
export { syntax } from './syntax.ts'

export const lexicon: readonly LexiconRecord[] = Object.freeze([
  ...nouns.map((entry) => ({ id: `PTBR-NOUN-${entry.lemma}`, lemma: entry.lemma, metadata: { gender: entry.gender, plural: entry.plural, pluralClass: entry.pluralClass, formation: entry.formation, coverage: 'registered entry' } })),
  ...adjectives.map((entry) => ({ id: `PTBR-ADJECTIVE-${entry.lemma}`, lemma: entry.lemma, metadata: { gender: entry.gender, number: entry.number, coverage: 'registered form' } })),
  ...personalPronouns.map((entry) => ({ id: `PTBR-PRONOUN-${entry.form}-${entry.role}`, lemma: entry.form, metadata: { role: entry.role, agreementPerson: entry.agreementPerson, discoursePerson: entry.discoursePerson, number: entry.number } })),
  ...regularVerbs.map((entry) => ({ id: `PTBR-VERB-${entry.lemma}`, lemma: entry.lemma, metadata: { root: entry.root, conjugation: entry.conjugation, present: true } })),
  ...Object.keys(irregularPresent).map((lemma) => ({ id: `PTBR-VERB-${lemma}`, lemma, metadata: { conjugation: 'irregular', explicitPresentParadigm: true } })),
])
export const morphology: readonly MorphologyRecord[] = Object.freeze([
  { id: 'PTBR-NOUN-PLURAL-CLASSES', metadata: { classes: ['vowel-s', 'r-es', 'z-es', 'm-ns'], onlyForRegisteredLexemes: true } },
  { id: 'PTBR-NOUN-PLURAL-LEXICAL', metadata: { examples: ['pão/pães', 'mão/mãos', 'cão/cães'], noProductiveSuffixInference: true } },
  { id: 'PTBR-PRESENT-REGULAR', metadata: { conjugations: ['-ar', '-er', '-ir'], tense: 'present indicative', onlyForRegisteredVerbs: true } },
  { id: 'PTBR-PRESENT-IRREGULAR', metadata: { verbs: Object.keys(irregularPresent), formsStoredExplicitly: true } },
])
export const exceptions: readonly ExceptionRecord[] = Object.freeze([
  { id: 'PTBR-PLURAL-LEXICAL-ÃO', metadata: { forms: ['pão/pães', 'mão/mãos', 'cão/cães'], handling: 'individual entries; no general suffix inference' } },
  ...Object.entries(irregularPresent).map(([lemma, forms]) => ({ id: `PTBR-PRESENT-IRREGULAR-${lemma}`, metadata: { lemma, forms } })),
])
export const validators: readonly ValidatorDefinition[] = Object.freeze([
  { id: 'PTBR-LOCAL-NOMINAL-AGREEMENT', metadata: { function: 'validatePortugueseText', domains: ['article', 'contraction', 'adjective'] } },
  { id: 'PTBR-LOCAL-PRESENT-AGREEMENT', metadata: { function: 'validatePortugueseText', domain: 'subject + present indicative' } },
])
