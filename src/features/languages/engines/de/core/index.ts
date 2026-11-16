import type { ExceptionRecord, GrammarRecord, LexiconRecord, MorphologyRecord, SyntaxRecord, ValidatorDefinition } from '../../core/dataContracts.ts'
import { nouns, irregularVerbs, regularVerbs, verbParadigm } from './lexicon.ts'
export * from './lexicon.ts'
export * from './validators.ts'

export const lexicon: readonly LexiconRecord[] = Object.freeze([
  ...nouns.map((n) => ({ id: `DE-NOUN-${n.lemma}`, lemma: n.lemma, metadata: { gender: n.gender, plural: n.plural, pluralPattern: n.pluralPattern } })),
  ...regularVerbs.map((lemma) => ({ id: `DE-VERB-${lemma}`, lemma, metadata: { present: verbParadigm(lemma)?.forms, formation: 'regular' } })),
  ...Object.entries(irregularVerbs).map(([lemma, forms]) => ({ id: `DE-VERB-${lemma}`, lemma, metadata: { present: forms, formation: 'irregular' } })),
])
export const morphology: readonly MorphologyRecord[] = Object.freeze([
  { id: 'DE-NOUN-REGISTERED-PLURALS', metadata: { lexemes: nouns.map(({ lemma, plural, pluralPattern }) => ({ lemma, plural, pluralPattern })), productiveInference: false } },
  { id: 'DE-ARTICLE-NOM-ACC', metadata: { cases: ['nominative', 'accusative'], dative: false } },
  { id: 'DE-PRESENT-REGISTERED', metadata: { regularVerbs, irregularVerbs: Object.keys(irregularVerbs), persons: ['1sg','2sg','3sg','1pl','2pl','3pl'] } },
])
export const syntax: readonly SyntaxRecord[] = Object.freeze([{ id: 'DE-MAIN-CLAUSE-WORD-ORDER', metadata: { coverage: ['subject-initial declarative V2', 'simple yes/no V1', 'listed W-question with finite verb second'] } }])
export const grammar: readonly GrammarRecord[] = Object.freeze([
  { id: 'DE-NOMINAL-AGREEMENT', metadata: { domains: ['article', 'gender', 'number'], cases: ['nominative', 'accusative'], boundedFrames: true } },
  { id: 'DE-NEGATION', metadata: { kein: 'declined in registered nominal frames', nicht: 'recognized as uncovered text; no generalized position rule' } },
])
export const exceptions: readonly ExceptionRecord[] = Object.freeze([
  ...nouns.filter((n) => n.pluralPattern.includes('umlaut') || n.pluralPattern === 'zero').map((n) => ({ id: `DE-PLURAL-${n.lemma}`, metadata: { lemma: n.lemma, plural: n.plural, pattern: n.pluralPattern, explicitLexicalRecord: true } })),
  ...Object.entries(irregularVerbs).map(([lemma, forms]) => ({ id: `DE-VERB-${lemma}`, metadata: { lemma, forms } })),
])
export const validators: readonly ValidatorDefinition[] = Object.freeze([
  { id: 'DE-REGISTERED-NOUN-CAPITALIZATION', metadata: { function: 'validateGerman', scope: 'registered noun forms only' } },
  { id: 'DE-ARTICLE-AGREEMENT', metadata: { function: 'validateGerman', scope: 'bounded nominal subject/object frames' } },
  { id: 'DE-MAIN-CLAUSE-V2', metadata: { function: 'validateGerman', scope: 'subject-initial declarative clauses only' } },
])
