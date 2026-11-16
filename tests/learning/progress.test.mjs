import test from 'node:test'
import assert from 'node:assert/strict'
import { esArA1Lesson, esArA1Course } from '../../src/features/learning/content/es-ar-a1.ts'
import { advanceSession, incorrectExerciseIds, latestAnswer, recordExerciseAnswer, saveExerciseDraft, startOrResumeSession, upsertSession } from '../../src/features/learning/progress.ts'

const start = (exerciseIds = esArA1Lesson.exercises.map((exercise) => exercise.id)) => startOrResumeSession([], {
  sessionId: 'session-1', courseId: esArA1Course.id, lessonId: esArA1Lesson.id,
  languageId: 'es-AR', variantId: 'es-AR', level: 'A1', exerciseIds, now: '2026-01-01T00:00:00.000Z',
})
const answer = (exerciseId, status, score = status === 'correct' ? 1 : 0, id = `answer-${exerciseId}`) => ({ id, exerciseId, status, score, response: `response-${id}`, feedback: 'feedback', answeredAt: '2026-01-01T00:00:01.000Z' })

test('starting an unfinished lesson resumes the same session without duplicating it', () => {
  const first = start()
  const resumed = startOrResumeSession([first], { sessionId: 'unused-id', courseId: esArA1Course.id, lessonId: esArA1Lesson.id, languageId: 'es-AR', variantId: 'es-AR', level: 'A1', exerciseIds: [], now: '2026-01-02T00:00:00.000Z' })
  assert.equal(resumed.id, first.id)
  assert.deepEqual(upsertSession([first], resumed), [first])
})

test('drafts, current position and submitted answers persist, while answer history is keyed by exercise', () => {
  const firstExerciseId = esArA1Lesson.exercises[0].id
  const drafted = saveExerciseDraft(start(), 'vos', '2026-01-01T00:00:01.000Z')
  assert.equal(drafted.draftResponse, 'vos')
  const submitted = recordExerciseAnswer(drafted, answer(firstExerciseId, 'incorrect'), '2026-01-01T00:00:02.000Z')
  assert.equal(latestAnswer(submitted, firstExerciseId)?.status, 'incorrect')
  const next = advanceSession(submitted, esArA1Lesson.exercises, '2026-01-01T00:00:03.000Z')
  assert.equal(next.currentExerciseIndex, 1)
  assert.equal(next.draftResponse, '')
  assert.equal(submitted.answers.length, 1)
})

test('completion scores only determinate answers and preserves ambiguous and uncovered states', () => {
  const ids = esArA1Lesson.exercises.slice(0, 4).map((exercise) => exercise.id)
  let session = start(ids)
  session = recordExerciseAnswer(session, answer(ids[0], 'correct'), '2026-01-01T00:00:01.000Z')
  session = recordExerciseAnswer(session, answer(ids[1], 'incorrect', 0), '2026-01-01T00:00:02.000Z')
  session = recordExerciseAnswer(session, answer(ids[2], 'ambiguous'), '2026-01-01T00:00:03.000Z')
  session = recordExerciseAnswer(session, answer(ids[3], 'not-evaluable'), '2026-01-01T00:00:04.000Z')
  const completed = advanceSession({ ...session, currentExerciseIndex: 3 }, esArA1Lesson.exercises, '2026-01-01T00:00:05.000Z')
  assert.equal(completed.status, 'completed')
  assert.equal(completed.earnedScore, 1)
  assert.equal(completed.evaluableScore, 2)
  assert.equal(completed.unresolvedCount, 2)
  assert.equal(completed.completedAt, '2026-01-01T00:00:05.000Z')
})

test('cannot advance or complete an unanswered or empty session', () => {
  const incomplete = start(esArA1Lesson.exercises.slice(0, 2).map((exercise) => exercise.id))
  assert.equal(advanceSession(incomplete, esArA1Lesson.exercises, '2026-01-01T00:00:01.000Z'), incomplete)
  const noExercises = start([])
  assert.equal(advanceSession(noExercises, esArA1Lesson.exercises, '2026-01-01T00:00:01.000Z'), noExercises)
})

test('incorrect exercises can be started in a separate review session without overwriting the original result', () => {
  const session = start()
  const wrong = recordExerciseAnswer(session, answer(session.exerciseIds[0], 'incorrect'), '2026-01-01T00:00:02.000Z')
  assert.deepEqual(incorrectExerciseIds(wrong), [session.exerciseIds[0]])
  const review = startOrResumeSession([wrong], { sessionId: 'review-1', courseId: esArA1Course.id, lessonId: esArA1Lesson.id, languageId: 'es-AR', variantId: 'es-AR', level: 'A1', exerciseIds: incorrectExerciseIds(wrong), mode: 'review', now: '2026-01-01T00:00:03.000Z' })
  assert.equal(review.mode, 'review')
  assert.deepEqual(review.exerciseIds, [session.exerciseIds[0]])
  assert.equal(wrong.answers[0].status, 'incorrect')
})
