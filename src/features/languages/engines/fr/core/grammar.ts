import type { GrammarRecord } from '../../core/dataContracts.ts'

export const grammar: readonly GrammarRecord[] = Object.freeze([
  { id: 'FR-NOMINAL-ARTICLE-AGREEMENT', metadata: { domain: 'grammar', scope: 'article + [registered adjective] + registered noun', source: 'Académie française; Grevisse, Le Bon Usage' } },
  { id: 'FR-ARTICLE-ELISION', metadata: { domain: 'orthography', scope: 'le/la + vowel-initial registered noun; je/me/te/se/ne + vowel-initial registered verb', source: 'Banque de dépannage linguistique (OQLF): élision' } },
  { id: 'FR-NOMINAL-ADJECTIVE-AGREEMENT', metadata: { domain: 'grammar', scope: 'registered adjective adjacent to registered noun', source: 'Banque de dépannage linguistique (OQLF): accord de l’adjectif' } },
  { id: 'FR-VERB-PRESENT-AGREEMENT', metadata: { domain: 'grammar', scope: 'subject pronoun + immediately following present indicative form of a listed verb', source: 'Bescherelle, La conjugaison pour tous' } },
])
