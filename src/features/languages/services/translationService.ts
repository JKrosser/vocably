import { getEngineForVariant } from '../engines/registry.ts'
import type { EngineResult, TranslationOutput, TranslationRequest } from '../engines/contract.ts'
export function translateText(request: TranslationRequest): Promise<EngineResult<TranslationOutput>> {
  // Los pares con italiano o alemán los resuelve ese motor, sea origen o destino.
  const engineVariant = ['it', 'de'].includes(request.sourceLanguageId) ? request.sourceVariantId : request.targetVariantId
  return getEngineForVariant(engineVariant).translation.translate(request)
}
