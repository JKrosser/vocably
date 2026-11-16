import type { GrammarRecord } from '../../core/dataContracts.ts'

/** Rule identifiers refer only to rules exercised by the bounded it-IT implementation. */
export const grammar: readonly GrammarRecord[] = Object.freeze([
  { id: 'IT-NOMINAL-ARTICLE-FORM', metadata: { domain: 'grammar', scope: 'article and registered noun gender/number/onset agreement', source: 'Treccani, Articoli determinativi; Articoli indeterminativi; Un o un?' } },
  { id: 'IT-NOMINAL-ADJECTIVE-AGREEMENT', metadata: { domain: 'grammar', scope: 'registered adjective forms agree with a registered noun', source: 'Treccani, Concordanza' } },
  { id: 'IT-VERB-PRESENT-AGREEMENT', metadata: { domain: 'grammar', scope: 'explicit subject pronoun followed immediately by registered present indicative form', source: 'Zanichelli Aula di lingue; Treccani, Paradigmi' } },
])
