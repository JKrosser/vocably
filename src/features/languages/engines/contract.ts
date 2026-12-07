import type { LanguageId, RegionalVariantId } from '../types.ts'

export type EngineCapability = 'analysis' | 'validation' | 'explanation' | 'learning' | 'translation' | 'correction'
export type EngineCapabilities = Readonly<Record<EngineCapability, boolean>>
export type EngineResult<T> =
  | { status: 'ready'; engineId: LanguageId; variantId: RegionalVariantId; value: T }
  | { status: 'not-configured'; engineId: LanguageId; variantId: RegionalVariantId; capability: EngineCapability }

export type TextRequest = { text: string; variantId: RegionalVariantId }
export type AnalysisOutput = { annotations: readonly AnalysisAnnotation[] }
export type AnalysisAnnotation = { start: number; end: number; category: string; value: string; lemma?: string; features?: Readonly<Record<string, string>> }
export type ValidationOutput = { issues: readonly ValidationIssue[] }
export type ValidationIssue = { start: number; end: number; code: string; message: string; kind: 'error' | 'naturalness' | 'style'; domain?: 'orthography' | 'morphology' | 'syntax' | 'grammar' | 'register'; suggestion?: string }
export type ExplanationRequest = { text: string; variantId: RegionalVariantId; issueCode: string }
export type ExplanationOutput = { explanation: string }
export type LearningRequest = { moduleId: string; title: string; variantId: RegionalVariantId }
export type LearningOutput = { moduleId: string; activities: readonly LearningActivity[] }
export type LearningActivity = { id: string; title: string; content: string }
export type TranslationRequest = { sourceLanguageId: LanguageId; sourceVariantId: RegionalVariantId; targetLanguageId: LanguageId; targetVariantId: RegionalVariantId; text: string }
export type TranslationOutput = { text: string }
export type CorrectionRequest = TextRequest
export type CorrectionOutput = { correctedText: string; changes: readonly CorrectionChange[]; suggestions?: readonly CorrectionChange[] }
export type CorrectionChange = { start: number; end: number; replacement: string; explanation: string }

export interface LanguageEngine {
  readonly languageId: LanguageId
  readonly supportedVariants: readonly RegionalVariantId[]
  getCapabilities(variantId: RegionalVariantId): EngineCapabilities
  analyze(request: TextRequest): Promise<EngineResult<AnalysisOutput>>
  validate(request: TextRequest): Promise<EngineResult<ValidationOutput>>
  explain(request: ExplanationRequest): Promise<EngineResult<ExplanationOutput>>
  readonly learning: { prepare(request: LearningRequest): Promise<EngineResult<LearningOutput>> }
  readonly translation: { translate(request: TranslationRequest): Promise<EngineResult<TranslationOutput>> }
  readonly correction: { correct(request: CorrectionRequest): Promise<EngineResult<CorrectionOutput>> }
}
