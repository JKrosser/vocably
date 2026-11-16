import type { GrammarRecord } from '../../core/dataContracts.ts'

export const grammar: readonly GrammarRecord[] = Object.freeze([
  { id: 'PTBR-NOMINAL-ARTICLE-AGREEMENT', metadata: { domain: 'grammar', scope: 'article + registered noun or registered adjective + noun', source: 'Ciberdúvidas: pronomes, artigos, preposições e advérbios; ABL VOLP' } },
  { id: 'PTBR-CONTRACTION-AGREEMENT', metadata: { domain: 'grammar', scope: 'listed preposition-article forms + registered noun', source: 'MEC Portal do Professor; Secretaria da Educação da Bahia' } },
  { id: 'PTBR-NOMINAL-ADJECTIVE-AGREEMENT', metadata: { domain: 'grammar', scope: 'registered adjective adjacent to registered noun', source: 'Ciberdúvidas: um caso de concordância nominal' } },
  { id: 'PTBR-VERB-PRESENT-AGREEMENT', metadata: { domain: 'grammar', scope: 'registered explicit subject + registered present indicative form', source: 'Revista Leia Escola; Brazilian Portuguese paradigms' } },
  { id: 'PTBR-TU-VARIANT-AGREEMENT', metadata: { domain: 'register', scope: 'tu + registered third-person singular form, reported as documented Brazilian variation', source: 'UFRGS: Traços morfossintáticos do item de vocabulário você; UFRGS dissertation on Brazilian pronouns' } },
])
