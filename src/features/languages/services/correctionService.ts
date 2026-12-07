import { getLanguageEngine } from '../engines/registry.ts'
import type { CorrectionOutput, CorrectionRequest, EngineResult } from '../engines/contract.ts'
import type { LanguageId, RegionalVariantId } from '../types.ts'
export function correctText(languageId: LanguageId, variantId: RegionalVariantId, request: Omit<CorrectionRequest, 'variantId'>): Promise<EngineResult<CorrectionOutput>> {
  return getLanguageEngine(languageId).correction.correct({ ...request, variantId })
}
