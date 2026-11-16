import type { SyntaxRecord } from '../../core/dataContracts.ts'

export const syntax: readonly SyntaxRecord[] = Object.freeze([
  { id: 'PTBR-SYNTAX-NOMINAL', metadata: { pattern: 'article or listed contraction + [registered adjective] + registered noun; or noun + registered adjective', coverage: 'adjacent local agreement only' } },
  { id: 'PTBR-SYNTAX-SUBJECT-VERB', metadata: { pattern: 'registered personal pronoun or a gente + immediately following registered present indicative form', coverage: 'no clauses, negation or coordination' } },
])
