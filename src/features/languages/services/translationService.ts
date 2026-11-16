import { getEngineForVariant } from '../engines/registry.ts'
import type { EngineResult, TranslationOutput, TranslationRequest } from '../engines/contract.ts'
export function translateText(request: TranslationRequest): Promise<EngineResult<TranslationOutput>> {
  return getEngineForVariant(request.targetVariantId).translation.translate(request)
}
