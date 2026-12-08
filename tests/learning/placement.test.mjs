import test from 'node:test'
import assert from 'node:assert/strict'
import { placementQuestions, placementResult, placementFinished } from '../../src/features/learning/placement.ts'

test('cada idioma tiene 12 preguntas, tres por nivel, con cuatro opciones distintas', () => {
  for (const id of ['it', 'de', 'pt-BR', 'en', 'es-AR']) {
    const questions = placementQuestions(id)
    assert.equal(questions.length, 12, id)
    assert.deepEqual(questions.map((q) => q.level), ['A1', 'A1', 'A1', 'A2', 'A2', 'A2', 'B1', 'B1', 'B1', 'B2', 'B2', 'B2'])
    for (const q of questions) { assert.equal(new Set([q.correct, ...q.wrong]).size, 4, id + ' ' + q.prompt); assert.ok(q.prompt.includes('___'), q.prompt) }
  }
})
test('el nivel es el primero que no se aprueba y el test corta ahí', () => {
  assert.equal(placementResult([false, false, true]), 'A1')
  assert.equal(placementResult([true, true, false, true, false, false]), 'A2')
  assert.equal(placementResult([true, true, true, true, true, false, false, true, false]), 'B1')
  assert.equal(placementResult(Array(12).fill(true)), 'B2')
  assert.equal(placementFinished([true, false]), false)
  assert.equal(placementFinished([true, false, false]), true)
  assert.equal(placementFinished([true, true, false]), false)
  assert.equal(placementFinished(Array(12).fill(true)), true)
})
