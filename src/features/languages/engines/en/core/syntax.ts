import type { SyntaxRecord } from '../../core/dataContracts.ts'

export const syntax: readonly SyntaxRecord[] = Object.freeze([
  { id: 'EN-SYNTAX-ARTICLE-NOUN', metadata: { pattern: 'a/an/the + immediately adjacent registered noun', coverage: 'local noun phrase; no general determiner parser' } },
  { id: 'EN-SYNTAX-SUBJECT-SIMPLE-VERB', metadata: { pattern: 'registered subject pronoun or noun + immediately adjacent registered present-simple verb', coverage: 'no clauses, auxiliaries, negation or coordination' } },
  { id: 'EN-SYNTAX-SUBJECT-BE-ING', metadata: { pattern: 'registered subject + present be + immediately adjacent registered -ing form', coverage: 'positive present-continuous frame only' } },
])
