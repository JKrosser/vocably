import type { AnalysisOutput, EngineCapabilities, EngineResult, ExplanationOutput, ExplanationRequest, LanguageEngine, TextRequest, ValidationOutput } from '../contract.ts'
import type { LanguageId, RegionalVariantId } from '../../types.ts'
import { createUnconfiguredEngine } from '../shared/unconfiguredEngine.ts'
import { analyzeAdjective, analyzeNoun, analyzeVerb, explainItalianIssue, validateItalianText } from './core/index.ts'
import { variantId as itItVariant } from './regional/it-IT/index.ts'
import { correctItalian } from './correction.ts'
import type { CorrectionOutput, CorrectionRequest, TranslationOutput, TranslationRequest } from '../contract.ts'
import { translateWithItalian } from '../../services/italianTranslation.ts'

const languageId: LanguageId = 'it'
const supportedVariants: readonly RegionalVariantId[] = Object.freeze([itItVariant])
const capabilities: EngineCapabilities = Object.freeze({ analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
const unconfigured = createUnconfiguredEngine(languageId, supportedVariants)
function assertVariant(variantId: RegionalVariantId) { if (!supportedVariants.includes(variantId)) throw new Error(`Variant ${variantId} is not supported by ${languageId}`) }

function analyze(request: TextRequest): Promise<EngineResult<AnalysisOutput>> {
  assertVariant(request.variantId)
  const annotations: AnalysisOutput['annotations'][number][] = []
  for (const match of request.text.matchAll(/[\p{L}\p{M}]+/gu)) {
    const form = match[0]
    const start = match.index ?? 0
    const noun = analyzeNoun(form)
    const adjective = analyzeAdjective(form)
    const verbs = analyzeVerb(form)
    if (noun) annotations.push({ start, end: start + form.length, category: 'noun', value: form, lemma: noun.lemma, features: { gender: noun.gender, number: noun.number, formation: noun.formation } })
    else if (adjective) annotations.push({ start, end: start + form.length, category: 'adjective', value: form, lemma: adjective.lemma, features: { gender: adjective.gender, number: adjective.number, formation: adjective.formation } })
    else for (const verb of verbs) annotations.push({ start, end: start + form.length, category: 'verb', value: form, lemma: verb.lemma, features: { person: String(verb.person), number: verb.number, mood: verb.mood, tense: verb.tense, formation: verb.formation } })
  }
  return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { annotations } })
}

function validate(request: TextRequest): Promise<EngineResult<ValidationOutput>> {
  assertVariant(request.variantId)
  return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { issues: validateItalianText(request.text) } })
}

async function explain(request: ExplanationRequest): Promise<EngineResult<ExplanationOutput>> {
  assertVariant(request.variantId)
  const issuePresent = validateItalianText(request.text).some((issue) => issue.code === request.issueCode)
  const explanation = issuePresent ? explainItalianIssue(request.issueCode) : undefined
  if (!explanation) return unconfigured.explain(request)
  return { status: 'ready', engineId: languageId, variantId: request.variantId, value: { explanation } }
}

export const engine: LanguageEngine = Object.freeze({
  ...unconfigured,
  getCapabilities(variantId: RegionalVariantId) { assertVariant(variantId); return capabilities },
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
    return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: correctItalian(request.text) })
  } },
})
