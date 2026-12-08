import test from 'node:test'
import assert from 'node:assert/strict'
import { placementQuestions, placementResult, placementFinished } from '../../src/features/learning/placement.ts'

const T = true, F = false
test('cada idioma tiene 20 preguntas, cinco por nivel, con cuatro opciones distintas', () => {
  for (const id of ['it', 'de', 'pt-BR', 'en', 'es-AR']) {
    const questions = placementQuestions(id)
    assert.equal(questions.length, 20, id)
    assert.deepEqual(questions.map((q) => q.level), ['A1', 'A2', 'B1', 'B2'].flatMap((level) => Array(5).fill(level)))
    assert.equal(new Set(questions.map((q) => q.prompt)).size, 20, id)
    for (const q of questions) { assert.equal(new Set([q.correct, ...q.wrong]).size, 4, id + ' ' + q.prompt); assert.ok(q.prompt.includes('___'), q.prompt) }
  }
})
test('un nivel se aprueba con 4 de 5; el nivel alcanzado es el último aprobado', () => {
  assert.deepEqual(placementResult([F, F]), { reached: null, course: 'A1', passedAll: false })
  assert.deepEqual(placementResult([T, T, T, T, F, T, F, F]), { reached: 'A1', course: 'A2', passedAll: false })
  assert.deepEqual(placementResult([...Array(15).fill(T), T, F, T, F, T]), { reached: 'B1', course: 'B2', passedAll: false })
  assert.deepEqual(placementResult(Array(20).fill(T)), { reached: 'B2', course: 'B2', passedAll: true })
})
test('el test corta apenas un nivel ya no se puede aprobar', () => {
  assert.equal(placementFinished([T, F]), false)
  assert.equal(placementFinished([T, F, F]), true)
  assert.equal(placementFinished([T, T, T, T, F]), false)
  assert.equal(placementFinished([T, T, T, T, F, F, F]), true)
  assert.equal(placementFinished(Array(20).fill(T)), true)
})
