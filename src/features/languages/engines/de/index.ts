import type { AnalysisOutput, EngineCapabilities, EngineResult, ExplanationOutput, ExplanationRequest, LanguageEngine, TextRequest, ValidationOutput } from '../contract.ts'
import type { LanguageId, RegionalVariantId } from '../../types.ts'
import { createUnconfiguredEngine } from '../shared/unconfiguredEngine.ts'
import { analyzeGerman, issueExplanations, validateGerman } from './core/index.ts'
import { variantId } from './regional/de-DE/index.ts'

const languageId: LanguageId = 'de'
const supportedVariants: readonly RegionalVariantId[] = Object.freeze([variantId])
const capabilities: EngineCapabilities = Object.freeze({ analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: false })
const unconfigured = createUnconfiguredEngine(languageId, supportedVariants)
function assertVariant(requested: RegionalVariantId) { if (!supportedVariants.includes(requested)) throw new Error(`Variant ${requested} is not supported by ${languageId}`) }
function analyze(request: TextRequest): Promise<EngineResult<AnalysisOutput>> { assertVariant(request.variantId); return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { annotations: analyzeGerman(request.text) } }) }
function validate(request: TextRequest): Promise<EngineResult<ValidationOutput>> { assertVariant(request.variantId); return Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { issues: validateGerman(request.text) } }) }
function explain(request: ExplanationRequest): Promise<EngineResult<ExplanationOutput>> {
  assertVariant(request.variantId)
  const present = validateGerman(request.text).some((item) => item.code === request.issueCode)
  return present && issueExplanations[request.issueCode]
    ? Promise.resolve({ status: 'ready', engineId: languageId, variantId: request.variantId, value: { explanation: issueExplanations[request.issueCode]! } })
    : unconfigured.explain(request)
}
export const engine: LanguageEngine = Object.freeze({ ...unconfigured, getCapabilities(requested: RegionalVariantId) { assertVariant(requested); return capabilities }, analyze, validate, explain })
