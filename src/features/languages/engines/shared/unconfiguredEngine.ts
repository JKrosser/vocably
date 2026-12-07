import type { AnalysisOutput, CorrectionOutput, CorrectionRequest, EngineCapability, EngineCapabilities, EngineResult, ExplanationOutput, ExplanationRequest, LanguageEngine, LearningOutput, LearningRequest, TextRequest, TranslationOutput, TranslationRequest, ValidationOutput } from '../contract.ts'
import type { LanguageId, RegionalVariantId } from '../../types.ts'

const capabilities: EngineCapabilities = Object.freeze({ analysis: false, validation: false, explanation: false, learning: false, translation: false, correction: false })

export function createUnconfiguredEngine(languageId: LanguageId, variants: readonly RegionalVariantId[]): LanguageEngine {
  const supportedVariants = Object.freeze([...variants])
  const unavailable = <T>(variantId: RegionalVariantId, capability: EngineCapability): Promise<EngineResult<T>> => {
    if (!supportedVariants.includes(variantId)) throw new Error(`Variant ${variantId} is not supported by ${languageId}`)
    return Promise.resolve({ status: 'not-configured', engineId: languageId, variantId, capability })
  }
  return Object.freeze({
    languageId,
    supportedVariants,
    getCapabilities(variantId: RegionalVariantId) {
      if (!supportedVariants.includes(variantId)) throw new Error(`Variant ${variantId} is not supported by ${languageId}`)
      return capabilities
    },
    analyze: (request: TextRequest) => unavailable<AnalysisOutput>(request.variantId, 'analysis'),
    validate: (request: TextRequest) => unavailable<ValidationOutput>(request.variantId, 'validation'),
    explain: (request: ExplanationRequest) => unavailable<ExplanationOutput>(request.variantId, 'explanation'),
    learning: Object.freeze({ prepare: (request: LearningRequest) => unavailable<LearningOutput>(request.variantId, 'learning') }),
    translation: Object.freeze({ translate: (request: TranslationRequest) => unavailable<TranslationOutput>(request.targetVariantId, 'translation') }),
    correction: Object.freeze({ correct: (request: CorrectionRequest) => unavailable<CorrectionOutput>(request.variantId, 'correction') }),
  })
}
