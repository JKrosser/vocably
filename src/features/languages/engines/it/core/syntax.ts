import type { SyntaxRecord } from '../../core/dataContracts.ts'

/** Deliberately records the only local patterns checked by validators. */
export const syntax: readonly SyntaxRecord[] = Object.freeze([
  { id: 'IT-SYNTAX-NOMINAL-LOCAL', metadata: { pattern: 'article + [registered adjective] + registered noun, or article + registered noun + registered adjective', coverage: 'local agreement only; no full sentence parser' } },
  { id: 'IT-SYNTAX-SUBJECT-VERB-LOCAL', metadata: { pattern: 'registered subject pronoun + registered present indicative verb', coverage: 'immediate adjacency only' } },
])
