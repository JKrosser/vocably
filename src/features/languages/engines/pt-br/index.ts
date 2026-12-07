import type { CorrectionOutput, CorrectionRequest, TranslationOutput, TranslationRequest, AnalysisOutput, EngineCapabilities, EngineResult, ExplanationOutput, ExplanationRequest, LanguageEngine, TextRequest, ValidationOutput } from '../contract.ts'
import type { LanguageId, RegionalVariantId } from '../../types.ts'
import { createUnconfiguredEngine } from '../shared/unconfiguredEngine.ts'
import { analyzeAdjective, analyzeNoun, analyzePronoun, analyzeVerb, explainPortugueseIssue, validatePortugueseText } from './core/index.ts'
import { articleForms, contractionForms } from './core/validators.ts'
import { variantId } from './regional/pt-BR/index.ts'
import { translateText } from '../../services/italianTranslation.ts'
import { correctPortuguese } from './correction.ts'

const languageId: LanguageId = 'pt-BR'
const supportedVariants: readonly RegionalVariantId[] = Object.freeze([variantId])
const capabilities: EngineCapabilities = Object.freeze({ analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
const unconfigured = createUnconfiguredEngine(languageId, supportedVariants)
function assertVariant(requested: RegionalVariantId) {
  if (!supportedVariants.includes(requested)) throw new Error(`Variant ${requested} is not supported by ${languageId}`)
}

function analyze(request: TextRequest): Promise<EngineResult<AnalysisOutput>> {
  assertVariant(request.variantId)
  const annotations: AnalysisOutput['annotations'][number][] = []
  const tokens = [...request.text.matchAll(/[\p{L}\p{M}]+/gu)]
  for (const match of tokens) {
    const form = match[0]
    const start = match.index ?? 0
    const end = start + form.length
    const noun = analyzeNoun(form)
    const adjective = analyzeAdjective(form)
    if (noun) annotations.push({ start, end, category: 'noun', value: form, lemma: noun.lemma, features: { gender: noun.gender, number: noun.number, formation: noun.formation } })
    if (adjective) annotations.push({ start, end, category: 'adjective', value: form, lemma: adjective.lemma, features: { gender: adjective.gender, number: adjective.number } })
    for (const reading of analyzePronoun(form)) annotations.push({ start, end, category: 'pronoun', value: form, lemma: form, features: { role: reading.role, discoursePerson: String(reading.discoursePerson), agreementPerson: String(reading.agreementPerson), number: reading.number } })
    for (const reading of analyzeVerb(form)) annotations.push({ start, end, category: 'verb', value: form, lemma: reading.lemma, features: { person: String(reading.person), number: reading.number, mood: 'indicative', tense: 'present', formation: reading.formation } })
    const contracted = contractionForms[form.toLocaleLowerCase('pt-BR')]
    const article = articleForms[form.toLocaleLowerCase('pt-BR')]
    if (contracted || article) {
      const entry = contracted ?? article!
      const combination = form.toLocaleLowerCase('pt-BR') === 'ao' || form.toLocaleLowerCase('pt-BR') === 'aos'
      annotations.push({ start, end, category: contracted ? combination ? 'preposition-article-combination' : 'preposition-article-contraction' : 'article', value: form, features: { gender: entry.gender, number: entry.number, definiteness: entry.kind, ...(entry.family ? { preposition: entry.family } : {}) } })
    }
  }
  for (let index = 0; index < tokens.length - 1; index += 1) {
    if (tokens[index]![0].toLocaleLowerCase('pt-BR') === 'a' && tokens[index + 1]![0].toLocaleLowerCase('pt-BR') === 'gente' && /^\s*$/u.test(request.text.slice((tokens[index]!.index ?? 0) + tokens[index]![0].length, tokens[index + 1]!.index ?? 0))) {
      const start = tokens[index]!.index ?? 0
      const end = (tokens[index + 1]!.index ?? 0) + tokens[index + 1]![0].length
      annotations.push({ start, end, category: 'pronoun', value: request.text.slice(start, end), lemma: 'a gente', features: { role: 'subject', discoursePerson: '1', agreementPerson: '3', number: 'singular' } })
    }
  }
  annotations.sort((left, right) => left.start - right.start || left.end - right.end || left.category.localeCompare(right.category))
  return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { annotations } })
}

function validate(request: TextRequest): Promise<EngineResult<ValidationOutput>> {
  assertVariant(request.variantId)
  return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { issues: validatePortugueseText(request.text) } })
}

function explain(request: ExplanationRequest): Promise<EngineResult<ExplanationOutput>> {
  assertVariant(request.variantId)
  const present = validatePortugueseText(request.text).some((issue) => issue.code === request.issueCode)
  const explanation = present ? explainPortugueseIssue(request.issueCode) : undefined
  return explanation
    ? Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { explanation } })
    : unconfigured.explain(request)
}

export const engine: LanguageEngine = Object.freeze({
  ...unconfigured,
  getCapabilities(requested: RegionalVariantId) { assertVariant(requested); return capabilities },
  analyze,
  validate,
  explain,
  translation: { async translate(request: TranslationRequest): Promise<EngineResult<TranslationOutput>> {
    const result = await translateText(request)
    if (result.status !== 'ready') return { status: 'not-configured', engineId: languageId, variantId: request.targetVariantId, capability: 'translation' }
    return { status: 'ready', engineId: languageId, variantId: request.targetVariantId, value: { text: result.text } }
  } },
  correction: { correct(request: CorrectionRequest): Promise<EngineResult<CorrectionOutput>> {
    assertVariant(request.variantId)
    return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: correctPortuguese(request.text) })
  } },
})
