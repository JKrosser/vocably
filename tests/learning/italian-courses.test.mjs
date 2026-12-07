import test from 'node:test'
import assert from 'node:assert/strict'
import { italianCourses } from '../../src/features/learning/content/it-courses.ts'
import { germanCourses } from '../../src/features/learning/content/de-courses.ts'
import { portugueseCourses } from '../../src/features/learning/content/pt-courses.ts'
import { getLearningCourse } from '../../src/features/learning/content/catalog.ts'
import { evaluateExercise } from '../../src/features/learning/assessment.ts'

test('Italian, German and Portuguese have a course from A1 to B2, each with four lessons', () => {
  for (const [id, variant] of [['it', 'it-IT'], ['de', 'de-DE'], ['pt-BR', 'pt-BR']]) for (const level of ['A1', 'A2', 'B1', 'B2']) {
    const course = getLearningCourse(id, variant, level)
    assert.ok(course, level)
    assert.equal(course.lessons.length, 4, level)
  }
})

test('every Italian, German and Portuguese exercise accepts its own correct answer', async () => {
  for (const course of [...italianCourses, ...germanCourses, ...portugueseCourses]) for (const lesson of course.lessons) {
    assert.equal(new Set(lesson.exercises.map((exercise) => exercise.id)).size, lesson.exercises.length, lesson.id)
    for (const exercise of lesson.exercises) {
      const response = exercise.type === 'choice' ? exercise.correctOptionId
        : exercise.type === 'fill' ? exercise.acceptedAnswers[0]
          : exercise.expectedOrder.join('\u001f')
      assert.equal((await evaluateExercise(exercise, response)).status, 'correct', lesson.id + ' ' + exercise.id)
      if (exercise.type === 'order') assert.notDeepEqual([...exercise.items], [...exercise.expectedOrder], exercise.id)
    }
  }
})
