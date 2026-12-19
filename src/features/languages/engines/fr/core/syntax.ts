import type { SyntaxRecord } from '../../core/dataContracts.ts'

export const syntax: readonly SyntaxRecord[] = Object.freeze([
  { id: 'FR-SYNTAX-NOMINAL', metadata: { pattern: 'article + [registered adjective] + registered noun; or noun + registered adjective', coverage: 'adjacent local agreement only' } },
  { id: 'FR-SYNTAX-SUBJECT-VERB', metadata: { pattern: 'subject pronoun + immediately following present indicative form', coverage: 'no clauses, negation or inversion' } },
])
