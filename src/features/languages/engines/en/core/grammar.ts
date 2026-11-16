import type { GrammarRecord } from '../../core/dataContracts.ts'

export const grammar: readonly GrammarRecord[] = Object.freeze([
  { id: 'EN-ARTICLE-COUNTABILITY', metadata: { domain: 'grammar', scope: 'a/an with registered singular count nouns and registered uncountable nouns', source: 'Cambridge English Grammar Today; British Council Count nouns' } },
  { id: 'EN-PRESENT-SIMPLE-AGREEMENT', metadata: { domain: 'grammar', scope: 'registered subject pronoun or noun immediately before a registered present-simple form', source: 'Cambridge English Grammar Today: Present simple; Verb agreement' } },
  { id: 'EN-PRESENT-CONTINUOUS-FORM', metadata: { domain: 'grammar', scope: 'registered subject + present be + registered -ing form, or missing be in that local frame', source: 'British Council LearnEnglish: Present continuous' } },
])
