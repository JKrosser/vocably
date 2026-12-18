import type { LanguageEngine } from './contract.ts'
import type { LanguageId } from '../types.ts'
import type { RegionalVariantId } from '../types.ts'
import { languageProfiles } from '../catalog.ts'
import { engine as esArEngine } from './es-ar/index.ts'
import { engine as englishEngine } from './en/index.ts'
import { engine as germanEngine } from './de/index.ts'
import { engine as italianEngine } from './it/index.ts'
import { engine as brazilianPortugueseEngine } from './pt-br/index.ts'
import { engine as frenchEngine } from './fr/index.ts'

export const languageEngines: Readonly<Record<LanguageId, LanguageEngine>> = Object.freeze({
  'es-AR': esArEngine,
  en: englishEngine,
  de: germanEngine,
  it: italianEngine,
  'pt-BR': brazilianPortugueseEngine,
  fr: frenchEngine,
})

export const regionalVariantEngines: Readonly<Record<RegionalVariantId, LanguageEngine>> = Object.freeze(
  Object.fromEntries(languageProfiles.flatMap((profile) => profile.variants.map((variant) => [variant.id, languageEngines[profile.id]]))) as Record<RegionalVariantId, LanguageEngine>,
)

export function getLanguageEngine(id: LanguageId): LanguageEngine {
  return languageEngines[id]
}

export function getEngineForVariant(id: RegionalVariantId): LanguageEngine { return regionalVariantEngines[id] }
