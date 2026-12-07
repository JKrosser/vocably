import { getLanguageEngine } from '../engines/registry.ts'
import type { EngineResult, LearningOutput } from '../engines/contract.ts'
import type { LanguageId, RegionalVariantId } from '../types.ts'
export function prepareLearningModule(languageId: LanguageId, variantId: RegionalVariantId, moduleId: string, title: string): Promise<EngineResult<LearningOutput>> {
  return getLanguageEngine(languageId).learning.prepare({ variantId, moduleId, title })
}
