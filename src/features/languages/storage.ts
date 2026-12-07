import type { AppData, ExerciseAnswer, ExerciseAnswerStatus, LanguageId, LanguageWorkspace, LearningModule, LearningSession, LibraryResource, StudyLevel } from './types.ts'
import { defaultVariantForLanguage, isVariantForLanguage, languageIdFromSlot, languageProfiles, getLanguageProfile, getLanguageVariant } from './catalog.ts'
import { createGameProgress, normalizeGameProgress } from '../game/progression.ts'

export const STORAGE_KEY = 'vocably.app.v2'
export const LEGACY_STORAGE_KEY = 'vocably.app.v1'
type LegacyWorkspace = { id?: unknown; slot?: unknown; name?: unknown; locale?: unknown; modules?: unknown; resources?: unknown }
type LegacyAppData = { activeLanguageId?: unknown; workspaces?: unknown }

export const studyLevels: readonly StudyLevel[] = Object.freeze(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
export const createDefaultWorkspaces = (): LanguageWorkspace[] => languageProfiles.map(({ id }) => ({ id, variantId: defaultVariantForLanguage(id), studyLevel: 'A1', modules: [], resources: [], learningSessions: [], gameProgress: createGameProgress(id) }))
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
const answerStatuses: readonly ExerciseAnswerStatus[] = ['correct', 'incorrect', 'ambiguous', 'not-evaluable']
function normalizeSessions(value: unknown, languageId: LanguageId): LearningSession[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.courseId !== 'string' || typeof entry.lessonId !== 'string' || typeof entry.startedAt !== 'string' || typeof entry.updatedAt !== 'string' || !Array.isArray(entry.exerciseIds)) return []
    const status = entry.status === 'completed' ? 'completed' : entry.status === 'in-progress' ? 'in-progress' : undefined
    const variantId = isVariantForLanguage(entry.variantId, languageId) ? entry.variantId : defaultVariantForLanguage(languageId)
    const level = studyLevels.includes(entry.level as StudyLevel) ? entry.level as StudyLevel : 'A1'
    const answers: ExerciseAnswer[] = Array.isArray(entry.answers) ? entry.answers.flatMap((answer) => {
      if (!isRecord(answer) || typeof answer.id !== 'string' || typeof answer.exerciseId !== 'string' || typeof answer.response !== 'string' || typeof answer.feedback !== 'string' || typeof answer.answeredAt !== 'string' || !answerStatuses.includes(answer.status as ExerciseAnswerStatus) || typeof answer.score !== 'number') return []
      return [{ id: answer.id, exerciseId: answer.exerciseId, response: answer.response, feedback: answer.feedback, answeredAt: answer.answeredAt, score: answer.score, status: answer.status as ExerciseAnswerStatus }]
    }) : []
    if (!status) return []
    return [{
      id: entry.id, courseId: entry.courseId, lessonId: entry.lessonId, languageId, variantId, level,
      mode: entry.mode === 'review' ? 'review' as const : 'full' as const,
      exerciseIds: entry.exerciseIds.filter((id): id is string => typeof id === 'string'),
      currentExerciseIndex: typeof entry.currentExerciseIndex === 'number' ? Math.max(0, Math.floor(entry.currentExerciseIndex)) : 0,
      status, answers, startedAt: entry.startedAt, updatedAt: entry.updatedAt,
      ...(typeof entry.draftResponse === 'string' ? { draftResponse: entry.draftResponse } : {}),
      ...(typeof entry.completedAt === 'string' ? { completedAt: entry.completedAt } : {}),
      ...(typeof entry.earnedScore === 'number' ? { earnedScore: entry.earnedScore } : {}),
      ...(typeof entry.evaluableScore === 'number' ? { evaluableScore: entry.evaluableScore } : {}),
      ...(typeof entry.unresolvedCount === 'number' ? { unresolvedCount: entry.unresolvedCount } : {}),
    }]
  })
}
function normalizeWorkspace(value: unknown, id: LanguageId): LanguageWorkspace {
  const saved = isRecord(value) ? value : {}
  const legacyName = typeof saved.alias === 'string' ? saved.alias : typeof saved.name === 'string' ? saved.name : ''
  const isDefaultName = legacyName === '' || legacyName === `Idioma ${getLanguageProfile(id).slot}` || legacyName === getLanguageProfile(id).name
  return {
    id,
    variantId: isVariantForLanguage(saved.variantId, id) ? saved.variantId : isVariantForLanguage(saved.locale, id) ? saved.locale : defaultVariantForLanguage(id),
    studyLevel: studyLevels.includes(saved.studyLevel as StudyLevel) ? saved.studyLevel as StudyLevel : 'A1',
    ...(isDefaultName ? {} : { alias: legacyName }),
    ...(typeof saved.previousLocale === 'string' ? { previousLocale: saved.previousLocale } : typeof saved.locale === 'string' && saved.locale ? { previousLocale: saved.locale } : {}),
    modules: normalizeModules(saved.modules, id),
    resources: normalizeResources(saved.resources, id),
    learningSessions: normalizeSessions(saved.learningSessions, id),
    gameProgress: normalizeGameProgress(saved.gameProgress, id),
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
export function saveAppData(data: AppData): boolean {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true } catch { return false }
}
export function displayLanguageName(workspace: LanguageWorkspace) {
  const canonical = getLanguageProfile(workspace.id).name
  return workspace.alias ? `${canonical} · ${workspace.alias}` : canonical
}
export function displayLanguageLocale(id: LanguageId, variantId?: LanguageWorkspace['variantId']) { return getLanguageVariant(variantId ?? defaultVariantForLanguage(id)).locale }
export function displayLanguageSlot(id: LanguageId) { return getLanguageProfile(id).slot }
