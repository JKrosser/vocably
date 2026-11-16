import type { AppData, LanguageId, LanguageWorkspace, LibraryResource, LearningModule } from './types.ts'
import { defaultVariantForLanguage, isVariantForLanguage, languageIdFromSlot, languageProfiles, getLanguageProfile, getLanguageVariant } from './catalog.ts'

export const STORAGE_KEY = 'vocably.app.v2'
export const LEGACY_STORAGE_KEY = 'vocably.app.v1'
type LegacyWorkspace = { id?: unknown; slot?: unknown; name?: unknown; locale?: unknown; modules?: unknown; resources?: unknown }
type LegacyAppData = { activeLanguageId?: unknown; workspaces?: unknown }

export const createDefaultWorkspaces = (): LanguageWorkspace[] => languageProfiles.map(({ id }) => ({ id, variantId: defaultVariantForLanguage(id), modules: [], resources: [] }))
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value))
const normalizeModules = (value: unknown, languageId: LanguageId): LearningModule[] => {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.title !== 'string' || typeof entry.createdAt !== 'string') return []
    return [{ id: entry.id, title: entry.title, createdAt: entry.createdAt, languageId }]
  })
}
const normalizeResources = (value: unknown, languageId: LanguageId): LibraryResource[] => {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.title !== 'string' || typeof entry.createdAt !== 'string' || typeof entry.url !== 'string') return []
    return [{ id: entry.id, title: entry.title, createdAt: entry.createdAt, url: entry.url, languageId }]
  })
}
function normalizeWorkspace(value: unknown, id: LanguageId): LanguageWorkspace {
  const saved = isRecord(value) ? value : {}
  const legacyName = typeof saved.alias === 'string' ? saved.alias : typeof saved.name === 'string' ? saved.name : ''
  const isDefaultName = legacyName === '' || legacyName === `Idioma ${getLanguageProfile(id).slot}` || legacyName === getLanguageProfile(id).name
  return {
    id,
    variantId: isVariantForLanguage(saved.variantId, id) ? saved.variantId : isVariantForLanguage(saved.locale, id) ? saved.locale : defaultVariantForLanguage(id),
    ...(isDefaultName ? {} : { alias: legacyName }),
    ...(typeof saved.previousLocale === 'string' ? { previousLocale: saved.previousLocale } : typeof saved.locale === 'string' && saved.locale ? { previousLocale: saved.locale } : {}),
    modules: normalizeModules(saved.modules, id),
    resources: normalizeResources(saved.resources, id),
  }
}
function activeIdFromLegacy(value: unknown, workspaces: readonly LegacyWorkspace[]): LanguageId {
  const active = workspaces.find((item) => item.id === value)
  const id = languageIdFromSlot(typeof active?.slot === 'number' ? active.slot : Number(String(active?.id ?? '').match(/\d+$/)?.[0]))
  return id ?? languageProfiles[0].id
}
function migrateLegacy(value: unknown): AppData | null {
  if (!isRecord(value) || !Array.isArray((value as LegacyAppData).workspaces)) return null
  const legacy = value as LegacyAppData
  const legacyWorkspaces = legacy.workspaces as LegacyWorkspace[]
  const workspaces = languageProfiles.map((profile) => {
    const saved = legacyWorkspaces.find((entry) => {
      const slot = typeof entry.slot === 'number' ? entry.slot : Number(String(entry.id ?? '').match(/\d+$/)?.[0])
      return slot === profile.slot
    })
    return normalizeWorkspace(saved, profile.id)
  })
  return { activeLanguageId: activeIdFromLegacy(legacy.activeLanguageId, legacyWorkspaces), workspaces }
}
function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) as unknown : null
  } catch { return null }
}
export function loadAppData(): AppData {
  const defaults = createDefaultWorkspaces()
  const current = readJson(STORAGE_KEY)
  if (isRecord(current) && Array.isArray(current.workspaces)) {
    const savedWorkspaces = current.workspaces as unknown[]
    const workspaces = languageProfiles.map((profile) => {
      const saved = savedWorkspaces.find((entry) => isRecord(entry) && entry.id === profile.id)
      return normalizeWorkspace(saved, profile.id)
    })
    const activeLanguageId = workspaces.some((item) => item.id === current.activeLanguageId)
      ? current.activeLanguageId as LanguageId
      : defaults[0].id
    return { activeLanguageId, workspaces }
  }
  const migrated = migrateLegacy(readJson(LEGACY_STORAGE_KEY))
  return migrated ?? { activeLanguageId: defaults[0].id, workspaces: defaults }
}
export function saveAppData(data: AppData) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)) } catch { /* Session remains usable when storage is unavailable. */ }
}
export function displayLanguageName(workspace: LanguageWorkspace) {
  const canonical = getLanguageProfile(workspace.id).name
  return workspace.alias ? `${canonical} · ${workspace.alias}` : canonical
}
export function displayLanguageLocale(id: LanguageId, variantId?: LanguageWorkspace['variantId']) { return getLanguageVariant(variantId ?? defaultVariantForLanguage(id)).locale }
export function displayLanguageSlot(id: LanguageId) { return getLanguageProfile(id).slot }
