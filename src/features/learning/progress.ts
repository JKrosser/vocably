import type { ExerciseAnswer, LearningSession, LanguageId, RegionalVariantId, StudyLevel } from '../languages/types.ts'
import type { LearningExercise } from './content/types.ts'

type StartSessionRequest = Readonly<{
  sessionId: string; courseId: string; lessonId: string; languageId: LanguageId; variantId: RegionalVariantId
  level: StudyLevel; exerciseIds: readonly string[]; mode?: 'full' | 'review'; now: string
}>
export function startOrResumeSession(sessions: readonly LearningSession[], request: StartSessionRequest): LearningSession {
  if (request.mode !== 'review') {
    const active = [...sessions].reverse().find((session) => session.lessonId === request.lessonId && session.status === 'in-progress')
    if (active) return active
  }
  return {
    id: request.sessionId, courseId: request.courseId, lessonId: request.lessonId,
    languageId: request.languageId, variantId: request.variantId, level: request.level,
    mode: request.mode ?? 'full', exerciseIds: [...request.exerciseIds], currentExerciseIndex: 0,
    status: 'in-progress', answers: [], startedAt: request.now, updatedAt: request.now,
  }
}

export function upsertSession(sessions: readonly LearningSession[], session: LearningSession): LearningSession[] {
  const index = sessions.findIndex((entry) => entry.id === session.id)
  if (index < 0) return [...sessions, session]
  return sessions.map((entry, entryIndex) => entryIndex === index ? session : entry)
}

export function latestAnswer(session: LearningSession, exerciseId: string): ExerciseAnswer | undefined {
  return [...session.answers].reverse().find((answer) => answer.exerciseId === exerciseId)
}

export function recordExerciseAnswer(session: LearningSession, answer: ExerciseAnswer, now: string): LearningSession {
  if (session.status !== 'in-progress' || !session.exerciseIds.includes(answer.exerciseId)) return session
  return { ...session, answers: [...session.answers, answer], draftResponse: undefined, updatedAt: now }
}

export function saveExerciseDraft(session: LearningSession, response: string, now: string): LearningSession {
  if (session.status !== 'in-progress') return session
  return { ...session, draftResponse: response, updatedAt: now }
}

export function advanceSession(session: LearningSession, exercises: readonly LearningExercise[], now: string): LearningSession {
  if (session.status !== 'in-progress') return session
  if (session.exerciseIds.length === 0 || session.currentExerciseIndex < 0 || session.currentExerciseIndex >= session.exerciseIds.length) return session
  const currentExerciseId = session.exerciseIds[session.currentExerciseIndex]
  if (!currentExerciseId || !latestAnswer(session, currentExerciseId)) return session
  if (session.currentExerciseIndex < session.exerciseIds.length - 1) {
    return { ...session, currentExerciseIndex: session.currentExerciseIndex + 1, draftResponse: '', updatedAt: now }
  }
  if (session.exerciseIds.some((id) => !latestAnswer(session, id))) return session
  const latest = new Map<string, ExerciseAnswer>()
  for (const answer of session.answers) latest.set(answer.exerciseId, answer)
  const evaluableIds = session.exerciseIds.filter((id) => ['correct', 'incorrect'].includes(latest.get(id)?.status ?? ''))
  const earnedScore = evaluableIds.reduce((score, id) => score + (latest.get(id)?.score ?? 0), 0)
  const evaluableScore = evaluableIds.reduce((score, id) => score + (exercises.find((exercise) => exercise.id === id)?.points ?? 0), 0)
  const unresolvedCount = session.exerciseIds.filter((id) => ['ambiguous', 'not-evaluable'].includes(latest.get(id)?.status ?? '')).length
  return { ...session, status: 'completed', updatedAt: now, completedAt: now, earnedScore, evaluableScore, unresolvedCount }
}

export function incorrectExerciseIds(session: LearningSession): string[] {
  return session.exerciseIds.filter((id) => latestAnswer(session, id)?.status === 'incorrect')
}
