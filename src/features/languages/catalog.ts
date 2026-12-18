import type { LanguageId, RegionalVariantId } from './types.ts'

export type LanguageVariant = { id: RegionalVariantId; locale: string; label: string }
export type LanguageProfile = { id: LanguageId; slot: number; name: string; nativeName: string; variants: readonly LanguageVariant[] }

export const languageProfiles: readonly LanguageProfile[] = [
  { id: 'es-AR', slot: 1, name: 'Español rioplatense', nativeName: 'Español rioplatense', variants: [{ id: 'es-AR', locale: 'es-AR', label: 'Español (Argentina)' }] },
  { id: 'en', slot: 2, name: 'Inglés', nativeName: 'English', variants: [{ id: 'en-US', locale: 'en-US', label: 'English (United States)' }, { id: 'en-GB', locale: 'en-GB', label: 'English (United Kingdom)' }] },
  { id: 'de', slot: 3, name: 'Alemán', nativeName: 'Deutsch', variants: [{ id: 'de-DE', locale: 'de-DE', label: 'Deutsch (Deutschland)' }] },
  { id: 'it', slot: 4, name: 'Italiano', nativeName: 'Italiano', variants: [{ id: 'it-IT', locale: 'it-IT', label: 'Italiano (Italia)' }] },
  { id: 'pt-BR', slot: 5, name: 'Portugués brasileño', nativeName: 'Português brasileiro', variants: [{ id: 'pt-BR', locale: 'pt-BR', label: 'Português (Brasil)' }] },
  { id: 'fr', slot: 6, name: 'Francés', nativeName: 'Français', variants: [{ id: 'fr-FR', locale: 'fr-FR', label: 'Français (France)' }] },
]

const profileById = new Map(languageProfiles.map((profile) => [profile.id, profile]))

export function getLanguageProfile(id: LanguageId): LanguageProfile {
  const profile = profileById.get(id)
  if (!profile) throw new Error(`Unknown language profile: ${id}`)
  return profile
}

export function languageIdFromSlot(slot: number): LanguageId | undefined {
  return languageProfiles.find((profile) => profile.slot === slot)?.id
}

const variantById = new Map(languageProfiles.flatMap((profile) => profile.variants.map((variant) => [variant.id, { ...variant, languageId: profile.id }] as const)))
export function getLanguageVariant(id: RegionalVariantId) {
  const variant = variantById.get(id)
  if (!variant) throw new Error(`Unknown regional variant: ${id}`)
  return variant
}
export function defaultVariantForLanguage(id: LanguageId): RegionalVariantId { return getLanguageProfile(id).variants[0].id }
export function isVariantForLanguage(variantId: unknown, languageId: LanguageId): variantId is RegionalVariantId {
  return getLanguageProfile(languageId).variants.some((variant) => variant.id === variantId)
}
