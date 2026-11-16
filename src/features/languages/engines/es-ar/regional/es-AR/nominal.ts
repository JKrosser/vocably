export type GrammaticalGender = 'masculine' | 'feminine'
export type GrammaticalNumber = 'singular' | 'plural'
export type NominalPluralParadigmId = 'vowel-plus-s' | 'consonant-plus-es'

export type RegularNominalLexeme = Readonly<{
  lemma: string
  gender: GrammaticalGender
  pluralParadigm: NominalPluralParadigmId
  source: 'RAE-El-buen-uso'
}>

export type ExceptionalNominalLexeme = Readonly<{
  lemma: string
  gender: GrammaticalGender
  plural: string
  exception: 'stress-shift'
  source: 'FundéuRAE-regimen'
}>

/** Closed audit inventory. These entries do not claim to cover all nouns in either class. */
export const regularNominalLexemes: readonly RegularNominalLexeme[] = Object.freeze([
  { lemma: 'casa', gender: 'feminine', pluralParadigm: 'vowel-plus-s', source: 'RAE-El-buen-uso' },
  { lemma: 'papel', gender: 'masculine', pluralParadigm: 'consonant-plus-es', source: 'RAE-El-buen-uso' },
])

export const exceptionalNominalLexemes: readonly ExceptionalNominalLexeme[] = Object.freeze([
  { lemma: 'régimen', gender: 'masculine', plural: 'regímenes', exception: 'stress-shift', source: 'FundéuRAE-regimen' },
])

export type NominalAnalysis = Readonly<{
  lemma: string
  form: string
  partOfSpeech: 'noun'
  gender: GrammaticalGender
  number: GrammaticalNumber
  formation: 'regular' | 'lexical-exception'
}>

const regularPlurals: Readonly<Record<NominalPluralParadigmId, (lemma: string) => string>> = Object.freeze({
  'vowel-plus-s': (lemma) => `${lemma}s`,
  'consonant-plus-es': (lemma) => `${lemma}es`,
})

const nounForms = new Map<string, NominalAnalysis>()
for (const lexeme of regularNominalLexemes) {
  const plural = regularPlurals[lexeme.pluralParadigm](lexeme.lemma)
  nounForms.set(lexeme.lemma, { lemma: lexeme.lemma, form: lexeme.lemma, partOfSpeech: 'noun', gender: lexeme.gender, number: 'singular', formation: 'regular' })
  nounForms.set(plural, { lemma: lexeme.lemma, form: plural, partOfSpeech: 'noun', gender: lexeme.gender, number: 'plural', formation: 'regular' })
}
for (const lexeme of exceptionalNominalLexemes) {
  nounForms.set(lexeme.lemma, { lemma: lexeme.lemma, form: lexeme.lemma, partOfSpeech: 'noun', gender: lexeme.gender, number: 'singular', formation: 'lexical-exception' })
  nounForms.set(lexeme.plural, { lemma: lexeme.lemma, form: lexeme.plural, partOfSpeech: 'noun', gender: lexeme.gender, number: 'plural', formation: 'lexical-exception' })
}

export function analyzeNominalForm(form: string): NominalAnalysis | undefined {
  return nounForms.get(form.toLocaleLowerCase('es-AR'))
}
