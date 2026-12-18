import type { AnalysisOutput, CorrectionOutput, CorrectionRequest, EngineCapabilities, EngineResult, ExplanationOutput, ExplanationRequest, LanguageEngine, TextRequest, TranslationOutput, TranslationRequest, ValidationOutput } from '../contract.ts'
import type { LanguageId, RegionalVariantId } from '../../types.ts'
import { createUnconfiguredEngine } from '../shared/unconfiguredEngine.ts'
import { analyzeAdjective, analyzeNoun, analyzeSubject, analyzeVerb, articleForms, explainFrenchIssue, validateFrenchText } from './core/index.ts'
import { variantId } from './regional/fr-FR/index.ts'
import { translateWithItalian } from '../../services/italianTranslation.ts'
import { correctFrench } from './correction.ts'

const languageId: LanguageId = 'fr'
const supportedVariants: readonly RegionalVariantId[] = Object.freeze([variantId])
const capabilities: EngineCapabilities = Object.freeze({ analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
const unconfigured = createUnconfiguredEngine(languageId, supportedVariants)
function assertVariant(requested: RegionalVariantId) {
  if (!supportedVariants.includes(requested)) throw new Error(`Variant ${requested} is not supported by ${languageId}`)
}

function analyze(request: TextRequest): Promise<EngineResult<AnalysisOutput>> {
  assertVariant(request.variantId)
  const annotations: AnalysisOutput['annotations'][number][] = []
  for (const match of request.text.replace(/’/gu, "'").matchAll(/[\p{L}\p{M}]+'?/gu)) {
    const form = match[0]
    const start = match.index ?? 0
    const end = start + form.length
    const noun = analyzeNoun(form)
    const adjective = analyzeAdjective(form)
    const subject = analyzeSubject(form)
    const article = articleForms[form.toLocaleLowerCase('fr-FR')]
    if (noun) annotations.push({ start, end, category: 'noun', value: form, lemma: noun.lemma, features: { gender: noun.gender, number: noun.number, formation: noun.formation } })
    if (adjective) annotations.push({ start, end, category: 'adjective', value: form, lemma: adjective.lemma, features: { gender: adjective.gender, number: adjective.number } })
    if (subject) annotations.push({ start, end, category: 'pronoun', value: form, lemma: subject.form, features: { role: 'subject', person: String(subject.person), number: subject.number } })
    if (article) annotations.push({ start, end, category: 'article', value: form, features: { gender: article.gender, number: article.number, definiteness: article.kind } })
    for (const verb of analyzeVerb(form)) annotations.push({ start, end, category: 'verb', value: form, lemma: verb.lemma, features: { person: String(verb.person), number: verb.number, mood: 'indicative', tense: 'present', formation: verb.formation } })
  }
  annotations.sort((left, right) => left.start - right.start || left.end - right.end || left.category.localeCompare(right.category))
  return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { annotations } })
}

function validate(request: TextRequest): Promise<EngineResult<ValidationOutput>> {
  assertVariant(request.variantId)
  return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { issues: validateFrenchText(request.text) } })
}

function explain(request: ExplanationRequest): Promise<EngineResult<ExplanationOutput>> {
  assertVariant(request.variantId)
  const present = validateFrenchText(request.text).some((issue) => issue.code === request.issueCode)
  const explanation = present ? explainFrenchIssue(request.issueCode) : undefined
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
    const result = await translateWithItalian(request)
    if (result.status !== 'ready') return { status: 'not-configured', engineId: languageId, variantId: request.targetVariantId, capability: 'translation' }
    return { status: 'ready', engineId: languageId, variantId: request.targetVariantId, value: { text: result.text } }
  } },
  correction: { correct(request: CorrectionRequest): Promise<EngineResult<CorrectionOutput>> {
    assertVariant(request.variantId)
    return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: correctFrench(request.text) })
  } },
})
