import type { LanguageId, RegionalVariantId, StudyLevel } from '../languages/types.ts'
import type { GameActivity, GameAnswer, GameAnswerStatus, GameNode, GameProgress, GameSession } from './types.ts'
import { createVocabularyProgress, normalizeVocabularyProgress } from './v39/progression.ts'

export const GAME_LIVES = 3
export const createGameProgress = (languageId: LanguageId = 'es-AR'): GameProgress => ({
  sessions: [], completedNodeIds: [], bestStarsByNode: {}, rewardClaimedNodeIds: [], academicCompletedLessonIds: [], academicRewardedLessonIds: [],
  experience: 0, coins: 0, currentStreak: 0, longestStreak: 0, totalCorrect: 0, totalIncorrect: 0, performanceRecordedActivityIds: [], soundEnabled: false,
  vocabulary: createVocabularyProgress(languageId),
})
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value))
const answerStatuses: readonly GameAnswerStatus[] = ['correct', 'incorrect', 'ambiguous', 'not-evaluable']

export function normalizeGameProgress(value: unknown, workspaceLanguageId: LanguageId = 'es-AR'): GameProgress {
  const empty = createGameProgress(workspaceLanguageId)
  if (!isRecord(value)) return empty
  const vocabulary = normalizeVocabularyProgress(value.vocabulary, workspaceLanguageId)
  if (workspaceLanguageId !== 'es-AR') return { ...empty, vocabulary }
  const sessions: GameSession[] = Array.isArray(value.sessions) ? value.sessions.flatMap((item) => {
    if (!isRecord(item) || typeof item.id !== 'string' || typeof item.nodeId !== 'string' || !['in-progress', 'completed', 'failed'].includes(String(item.status)) || !Array.isArray(item.answers)) return []
    const answers: GameAnswer[] = item.answers.flatMap((answer) => {
      if (!isRecord(answer) || typeof answer.id !== 'string' || typeof answer.activityId !== 'string' || typeof answer.response !== 'string' || typeof answer.feedback !== 'string' || typeof answer.answeredAt !== 'string' || !answerStatuses.includes(answer.status as GameAnswerStatus) || typeof answer.attempt !== 'number') return []
      return [{ id: answer.id, activityId: answer.activityId, response: answer.response, status: answer.status as GameAnswerStatus, attempt: answer.attempt, feedback: answer.feedback, answeredAt: answer.answeredAt }]
    })
    const status = item.status as GameSession['status']
    const numeric = (key: string, fallback: number) => typeof item[key] === 'number' && Number.isFinite(item[key]) ? Math.max(0, Math.floor(item[key] as number)) : fallback
    return [{
      id: item.id, nodeId: item.nodeId, languageId: 'es-AR' as LanguageId, variantId: 'es-AR' as RegionalVariantId,
      level: 'A1' as StudyLevel, status, activityIndex: numeric('activityIndex', 0), lives: Math.min(GAME_LIVES, numeric('lives', GAME_LIVES)), maxLives: GAME_LIVES,
      shieldUsed: Boolean(item.shieldUsed), matchedPairIds: Array.isArray(item.matchedPairIds) ? item.matchedPairIds.filter((id): id is string => typeof id === 'string').slice(0, 30) : [],
      ...(typeof item.draftResponse === 'string' ? { draftResponse: item.draftResponse.slice(0, 200) } : {}),
      ...(typeof item.draftSelectionId === 'string' ? { draftSelectionId: item.draftSelectionId.slice(0, 120) } : {}),
      answers, firstTryCorrect: numeric('firstTryCorrect', 0), startedAt: typeof item.startedAt === 'string' ? item.startedAt : new Date(0).toISOString(), updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date(0).toISOString(),
      ...(typeof item.completedAt === 'string' ? { completedAt: item.completedAt } : {}), ...(typeof item.stars === 'number' ? { stars: Math.min(3, Math.max(0, item.stars)) } : {}), ...(typeof item.accuracy === 'number' ? { accuracy: Math.min(1, Math.max(0, item.accuracy)) } : {}),
    }]
  }) : []
  const stars = isRecord(value.bestStarsByNode) ? Object.fromEntries(Object.entries(value.bestStarsByNode).filter(([, stars]) => typeof stars === 'number').map(([id, stars]) => [id, Math.min(3, Math.max(0, Math.floor(stars as number)))])) : {}
  const positive = (key: string) => typeof value[key] === 'number' && Number.isFinite(value[key]) ? Math.max(0, Math.floor(value[key] as number)) : 0
  const ids = (key: string) => Array.isArray(value[key]) ? [...new Set((value[key] as unknown[]).filter((id): id is string => typeof id === 'string'))] : []
  return {
    ...empty, sessions, completedNodeIds: ids('completedNodeIds'), bestStarsByNode: stars,
    rewardClaimedNodeIds: ids('rewardClaimedNodeIds'), academicCompletedLessonIds: ids('academicCompletedLessonIds'), academicRewardedLessonIds: ids('academicRewardedLessonIds'),
    experience: positive('experience'), coins: positive('coins'), lastActiveDay: typeof value.lastActiveDay === 'string' ? value.lastActiveDay : undefined,
    currentStreak: positive('currentStreak'), longestStreak: positive('longestStreak'), totalCorrect: positive('totalCorrect'), totalIncorrect: positive('totalIncorrect'), performanceRecordedActivityIds: ids('performanceRecordedActivityIds'), soundEnabled: value.soundEnabled === true,
    vocabulary,
  }
}

export function normalizeGameAnswer(activity: GameActivity, response: string): Readonly<{ status: GameAnswerStatus; feedback: string }> {
  const clean = response.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('es-AR')
  if (!clean) return { status: 'not-evaluable', feedback: 'Elegí una respuesta antes de continuar.' }
  if (activity.kind === 'definition') {
    if (clean === activity.expectedAnswer) return { status: 'correct', feedback: activity.feedback }
    if (activity.knownIncorrectAnswers.includes(clean)) return { status: 'incorrect', feedback: activity.feedback }
    return { status: 'not-evaluable', feedback: 'Esa respuesta queda fuera de las formas contempladas en esta actividad.' }
  }
  if (activity.kind === 'scramble') return [...clean].length === activity.letters.length && [...clean].sort().join('') === [...activity.expectedAnswer].sort().join('')
    ? clean === activity.expectedAnswer ? { status: 'correct', feedback: activity.feedback } : { status: 'incorrect', feedback: activity.feedback }
    : { status: 'not-evaluable', feedback: 'Usá únicamente las letras disponibles en el desafío.' }
  if (activity.kind === 'sentence') {
    const actual = response.split('\u001f').map((part) => part.trim().normalize('NFC').toLocaleLowerCase('es-AR'))
    const expected = activity.expectedOrder.map((part) => part.trim().normalize('NFC').toLocaleLowerCase('es-AR'))
    return actual.length === expected.length && actual.every((part, index) => part === expected[index]) ? { status: 'correct', feedback: activity.feedback } : { status: 'incorrect', feedback: activity.feedback }
  }
  if (activity.kind === 'grammar') {
    if (activity.acceptedAnswers.some((answer) => answer.toLocaleLowerCase('es-AR') === clean)) return { status: 'correct', feedback: activity.feedback }
    if (activity.knownIncorrectAnswers.includes(clean)) return { status: 'incorrect', feedback: activity.feedback }
    return { status: 'not-evaluable', feedback: 'La respuesta está fuera de las formas que esta actividad puede evaluar.' }
  }
  return { status: 'not-evaluable', feedback: 'Las parejas se evalúan al seleccionar dos tarjetas.' }
}

export function canEnterNode(node: GameNode, progress: GameProgress): boolean {
  if (!node.prerequisites.length) return true
  const prerequisiteComplete = node.prerequisites.every((id) => progress.completedNodeIds.includes(id))
  const academicUnlock = Boolean(node.academicUnlockLessonId && progress.academicCompletedLessonIds.includes(node.academicUnlockLessonId))
  return prerequisiteComplete || academicUnlock
}

export function startOrResumeGameSession(progress: GameProgress, node: GameNode, request: Readonly<{ id: string; languageId: LanguageId; variantId: RegionalVariantId; level: StudyLevel; now: string }>): GameSession {
  const active = [...progress.sessions].reverse().find((session) => session.nodeId === node.id && session.status === 'in-progress')
  if (active) return active
  return { id: request.id, nodeId: node.id, languageId: request.languageId, variantId: request.variantId, level: request.level, status: 'in-progress', activityIndex: 0, lives: GAME_LIVES, maxLives: GAME_LIVES, shieldUsed: false, matchedPairIds: [], answers: [], firstTryCorrect: 0, startedAt: request.now, updatedAt: request.now }
}

export function updateGameDraft(session: GameSession, fields: Pick<GameSession, 'draftResponse' | 'draftSelectionId' | 'matchedPairIds'>, now: string): GameSession {
  if (session.status !== 'in-progress') return session
  return { ...session, ...fields, updatedAt: now }
}

export function recordGameAttempt(session: GameSession, activity: GameActivity, response: string, status: GameAnswerStatus, feedback: string, id: string, now: string): GameSession {
  if (session.status !== 'in-progress' || activity.id === '') return session
  const previous = session.answers.filter((answer) => answer.activityId === activity.id)
  if (previous.at(-1)?.status === 'correct') return session
  const answer: GameAnswer = { id, activityId: activity.id, response, status, attempt: previous.length + 1, feedback, answeredAt: now }
  const firstTryCorrect = session.firstTryCorrect + (previous.length === 0 && status === 'correct' ? 1 : 0)
  const incorrect = status === 'incorrect'
  const shielded = incorrect && !session.shieldUsed
  const lives = incorrect && !shielded ? Math.max(0, session.lives - 1) : session.lives
  return {
    ...session, answers: [...session.answers, answer], firstTryCorrect, lives, shieldUsed: session.shieldUsed || shielded,
    status: incorrect && lives === 0 ? 'failed' : 'in-progress', draftResponse: undefined, draftSelectionId: undefined,
    updatedAt: now,
  }
}

export function upsertGameSession(progress: GameProgress, session: GameSession): GameProgress {
  const previous = progress.sessions.find((item) => item.id === session.id)
  const newAnswers = session.answers.slice(previous?.answers.length ?? 0)
  const recorded = new Set(progress.performanceRecordedActivityIds)
  let totalCorrect = 0
  let totalIncorrect = 0
  for (const answer of newAnswers) {
    if (answer.status !== 'correct' && answer.status !== 'incorrect') continue
    const key = `${session.nodeId}:${answer.activityId}`
    if (recorded.has(key)) continue
    recorded.add(key)
    if (answer.status === 'correct') totalCorrect += 1
    else totalIncorrect += 1
  }
  return {
    ...progress,
    sessions: previous ? progress.sessions.map((item) => item.id === session.id ? session : item) : [...progress.sessions, session],
    performanceRecordedActivityIds: [...recorded], totalCorrect: progress.totalCorrect + totalCorrect, totalIncorrect: progress.totalIncorrect + totalIncorrect,
  }
}

export function advanceGameSession(session: GameSession, node: GameNode, now: string): GameSession {
  if (session.status !== 'in-progress') return session
  const current = node.activities[session.activityIndex]
  if (!current || [...session.answers].reverse().find((answer) => answer.activityId === current.id)?.status !== 'correct') return session
  if (session.activityIndex + 1 < node.activities.length) return { ...session, activityIndex: session.activityIndex + 1, matchedPairIds: [], draftResponse: undefined, draftSelectionId: undefined, updatedAt: now }
  const accuracy = node.activities.length ? session.firstTryCorrect / node.activities.length : 0
  const stars = accuracy === 1 ? 3 : accuracy >= 0.75 ? 2 : 1
  return { ...session, status: 'completed', accuracy, stars, completedAt: now, updatedAt: now }
}

function streakOnDay(progress: GameProgress, day: string): Pick<GameProgress, 'lastActiveDay' | 'currentStreak' | 'longestStreak'> {
  if (progress.lastActiveDay === day) return { lastActiveDay: day, currentStreak: progress.currentStreak, longestStreak: progress.longestStreak }
  const previous = Date.parse(`${progress.lastActiveDay ?? ''}T00:00:00Z`)
  const current = Date.parse(`${day}T00:00:00Z`)
  const consecutive = Number.isFinite(previous) && Number.isFinite(current) && Math.round((current - previous) / 86_400_000) === 1
  const currentStreak = consecutive ? progress.currentStreak + 1 : 1
  return { lastActiveDay: day, currentStreak, longestStreak: Math.max(progress.longestStreak, currentStreak) }
}

export function applyNodeReward(progress: GameProgress, session: GameSession, node: GameNode, localDay: string): GameProgress {
  if (session.status !== 'completed' || !session.completedAt || !node.activities.length || node.activities.some((activity) => [...session.answers].reverse().find((answer) => answer.activityId === activity.id)?.status !== 'correct')) return progress
  const alreadyClaimed = progress.rewardClaimedNodeIds.includes(node.id)
  const bestStarsByNode = { ...progress.bestStarsByNode, [node.id]: Math.max(progress.bestStarsByNode[node.id] ?? 0, session.stars ?? 0) }
  const sessions = progress.sessions.some((item) => item.id === session.id) ? progress.sessions.map((item) => item.id === session.id ? session : item) : [...progress.sessions, session]
  if (alreadyClaimed) return { ...progress, sessions, completedNodeIds: progress.completedNodeIds.includes(node.id) ? [...progress.completedNodeIds] : [...progress.completedNodeIds, node.id], bestStarsByNode }
  return {
    ...progress, sessions, completedNodeIds: [...progress.completedNodeIds, node.id], bestStarsByNode,
    rewardClaimedNodeIds: [...progress.rewardClaimedNodeIds, node.id], experience: progress.experience + node.rewards.experience, coins: progress.coins + node.rewards.coins,
    ...streakOnDay(progress, localDay),
  }
}

export function recordAcademicCompletion(progress: GameProgress, lessonId: string, localDay: string): GameProgress {
  const completed = progress.academicCompletedLessonIds.includes(lessonId) ? [...progress.academicCompletedLessonIds] : [...progress.academicCompletedLessonIds, lessonId]
  if (progress.academicRewardedLessonIds.includes(lessonId)) return { ...progress, academicCompletedLessonIds: completed }
  return { ...progress, academicCompletedLessonIds: completed, academicRewardedLessonIds: [...progress.academicRewardedLessonIds, lessonId], experience: progress.experience + 20, coins: progress.coins + 3, ...streakOnDay(progress, localDay) }
}

export function getPlayerLevel(experience: number) { return Math.floor(Math.max(0, experience) / 100) + 1 }
export function localDayKey(isoDate: string) { const date = new Date(isoDate); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
