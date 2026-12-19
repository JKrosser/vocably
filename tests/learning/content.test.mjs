import test from 'node:test'
import assert from 'node:assert/strict'
import { learningCourses, getLearningCourse } from '../../src/features/learning/content/catalog.ts'
import { esArA1Lesson } from '../../src/features/learning/content/es-ar-a1.ts'

test('the reviewed es-AR A1 and the Italian, German, Portuguese, English and French A1–B2 courses are advertised as available', () => {
  assert.equal(learningCourses.length, 25)
  assert.equal(getLearningCourse('es-AR', 'es-AR', 'A1')?.id, 'es-ar-a1')
  for (const [language, variant] of [['en','en-US'], ['en','en-GB']]) {
    for (const level of ['A1', 'A2', 'B1', 'B2']) assert.equal(getLearningCourse(language, variant, level)?.lessons.length, 4)
  }
  assert.equal(getLearningCourse('es-AR', 'es-AR', 'A2'), undefined)
})

test('lesson content has stable IDs, learning objectives, references and the required exercise formats', () => {
  assert.equal(esArA1Lesson.languageId, 'es-AR')
  assert.equal(esArA1Lesson.variantId, 'es-AR')
  assert.equal(esArA1Lesson.level, 'A1')
  assert.ok(esArA1Lesson.objectives.length >= 2)
  assert.ok(esArA1Lesson.examples.length >= 2)
  assert.ok(esArA1Lesson.references.some((reference) => reference.url.includes('rae.es')))
  assert.deepEqual(new Set(esArA1Lesson.exercises.map((exercise) => exercise.type)), new Set(['choice', 'fill', 'order', 'written']))
  assert.equal(new Set(esArA1Lesson.exercises.map((exercise) => exercise.id)).size, esArA1Lesson.exercises.length)
  for (const exercise of esArA1Lesson.exercises) assert.ok(exercise.points > 0 && exercise.explanation.length > 0)
})
