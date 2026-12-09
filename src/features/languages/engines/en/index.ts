import type { CorrectionOutput, CorrectionRequest, TranslationOutput, TranslationRequest, AnalysisOutput, EngineCapabilities, EngineResult, ExplanationOutput, ExplanationRequest, LanguageEngine, TextRequest, ValidationOutput } from '../contract.ts'
import type { LanguageId, RegionalVariantId } from '../../types.ts'
import { createUnconfiguredEngine } from '../shared/unconfiguredEngine.ts'
import { analyzeNoun, analyzePresentParticiple, analyzePresentSimple, analyzePronoun, explainEnglishIssue, validateEnglishText } from './core/index.ts'
import { variantId as usVariant, regionalPairs as usPairs, presentParticipleOverrides as usOverrides } from './regional/en-US/index.ts'
import { variantId as gbVariant, regionalPairs as gbPairs, presentParticipleOverrides as gbOverrides } from './regional/en-GB/index.ts'

import { translateText } from '../../services/italianTranslation.ts'
import { correctEnglish } from './correction.ts'

const engineId: LanguageId = 'en'
const variants: readonly RegionalVariantId[] = [usVariant, gbVariant]
const regional = {
  'en-US': { pairs: usPairs, participles: usOverrides },
  'en-GB': { pairs: gbPairs, participles: gbOverrides },
} as const
const capabilities: EngineCapabilities = Object.freeze({ analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
const unconfigured = createUnconfiguredEngine(engineId, variants)
function config(variantId: RegionalVariantId) {
  if (!variants.includes(variantId)) throw new Error(`Variant ${variantId} is not supported by ${engineId}`)
  return regional[variantId as keyof typeof regional]
}

function analyze(request: TextRequest): Promise<EngineResult<AnalysisOutput>> {
  const selected = config(request.variantId)
  const annotations: AnalysisOutput['annotations'][number][] = []
  for (const match of request.text.matchAll(/[\p{L}\p{M}]+/gu)) {
    const form = match[0]
    const start = match.index ?? 0
    const end = start + form.length
    for (const reading of analyzeNoun(form) ? [analyzeNoun(form)!] : []) annotations.push({ start, end, category: 'noun', value: form, lemma: reading.lemma, features: { countability: reading.countability, number: reading.number } })
    for (const reading of analyzePronoun(form)) annotations.push({ start, end, category: 'pronoun', value: form, lemma: reading.lemma, features: { case: reading.grammaticalCase, person: String(reading.person), number: reading.number } })
    for (const reading of analyzePresentSimple(form)) annotations.push({ start, end, category: 'verb', value: form, lemma: reading.lemma, features: { person: String(reading.person), number: reading.number, tense: reading.tense, formation: reading.formation } })
    const participleLemma = analyzePresentParticiple(form, selected.participles)
    if (participleLemma) annotations.push({ start, end, category: 'verb', value: form, lemma: participleLemma, features: { form: 'present-participle', regionalVariant: request.variantId } })
  }
  return Promise.resolve({ status: 'ready', engineId, variantId: request.variantId, value: { annotations: annotations.sort((a, b) => a.start - b.start || a.end - b.end) } })
}

function validate(request: TextRequest): Promise<EngineResult<ValidationOutput>> {
  const selected = config(request.variantId)
  return Promise.resolve({ status: 'ready', engineId, variantId: request.variantId, value: { issues: validateEnglishText(request.text, selected.pairs, selected.participles) } })
}

function explain(request: ExplanationRequest): Promise<EngineResult<ExplanationOutput>> {
  const selected = config(request.variantId)
  const issueExists = validateEnglishText(request.text, selected.pairs, selected.participles).some((issue) => issue.code === request.issueCode)
  const explanation = issueExists ? explainEnglishIssue(request.issueCode) : undefined
  return explanation
    ? Promise.resolve({ status: 'ready', engineId, variantId: request.variantId, value: { explanation } })
    : unconfigured.explain(request)
}

export const engine: LanguageEngine = Object.freeze({
  ...unconfigured,
  translation: { async translate(request: TranslationRequest): Promise<EngineResult<TranslationOutput>> {
    const result = await translateText(request)
    if (result.status !== 'ready') return { status: 'not-configured', engineId, variantId: request.targetVariantId, capability: 'translation' }
    return { status: 'ready', engineId, variantId: request.targetVariantId, value: { text: result.text } }
  } },
  correction: { correct(request: CorrectionRequest): Promise<EngineResult<CorrectionOutput>> {
    config(request.variantId)
    return Promise.resolve({ status: 'ready', engineId, variantId: request.variantId, value: correctEnglish(request.text) })
  } },
  getCapabilities(variantId: RegionalVariantId) { config(variantId); return capabilities },
  analyze,
  validate,
  explain,
})
