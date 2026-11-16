const explanations: Readonly<Record<string, string>> = Object.freeze({
  'PTBR-NOMINAL-ARTICLE-AGREEMENT': 'No inventário deste motor, o artigo definido ou indefinido concorda em gênero e número com o substantivo registrado. A verificação não analisa determinantes nem sentidos que não estejam cadastrados.',
  'PTBR-CONTRACTION-AGREEMENT': 'A forma contraída combina uma preposição coberta com um artigo definido ou indefinido e preserva a concordância de gênero e número com o substantivo. O motor confere apenas as combinações explicitamente listadas.',
  'PTBR-NOMINAL-ADJECTIVE-AGREEMENT': 'Nas estruturas nominais cobertas, o adjetivo registrado concorda com o substantivo em gênero e número; adjetivos invariáveis em gênero mantêm essa propriedade no inventário.',
  'PTBR-VERB-PRESENT-AGREEMENT': 'O presente do indicativo deve concordar com o sujeito na estrutura registrada. Você/vocês e a gente selecionam formas de terceira pessoa; o inventário também inclui o paradigma de tu.',
  'PTBR-TU-VARIANT-AGREEMENT': 'Estudos sobre o português brasileiro registram, em certas variedades, o uso de tu com forma verbal de terceira pessoa. Por não haver localização dialetal selecionada, o motor assinala a variação sem classificá-la como erro.',
})
export function explainPortugueseIssue(code: string): string | undefined { return explanations[code] }
