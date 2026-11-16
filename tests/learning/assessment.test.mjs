import test from 'node:test'
import assert from 'node:assert/strict'
import { getLanguageEngine } from '../../src/features/languages/engines/registry.ts'
import { esArA1Lesson } from '../../src/features/learning/content/es-ar-a1.ts'
import { evaluateExercise, serializeOrderResponse } from '../../src/features/learning/assessment.ts'

const exercise = (id) => esArA1Lesson.exercises.find((item) => item.id === id)
const analyze = async (text) => {
  const result = await getLanguageEngine('es-AR').analyze({ text, variantId: 'es-AR' })
  return result.status === 'ready' ? result.value.annotations : []
}

test('choice, fill and order activities evaluate correct and incorrect answers deterministically', async () => {
  assert.equal((await evaluateExercise(exercise('recognize-vos'), 'vos')).status, 'correct')
  assert.equal((await evaluateExercise(exercise('recognize-vos'), 'tu')).status, 'incorrect')
  assert.equal((await evaluateExercise(exercise('recognize-vos'), 'unknown')).status, 'not-evaluable')
  assert.equal((await evaluateExercise(exercise('fill-sos'), ' SOS. ')).status, 'correct')
  assert.equal((await evaluateExercise(exercise('fill-sos'), 'eres')).status, 'incorrect')
  assert.equal((await evaluateExercise(exercise('order-vos-sos'), serializeOrderResponse(['Vos', 'sos', 'Lucía.']))).status, 'correct')
  assert.equal((await evaluateExercise(exercise('order-vos-sos'), serializeOrderResponse(['sos', 'Vos', 'Lucía.']))).status, 'incorrect')
})

test('written form uses the es-AR engine and distinguishes unsupported and ambiguous responses', async () => {
  const written = exercise('write-sos')
  assert.equal((await evaluateExercise(written, 'sos', analyze)).status, 'correct')
  assert.equal((await evaluateExercise(written, 'cantás', analyze)).status, 'incorrect')
  assert.equal((await evaluateExercise(written, 'viví', analyze)).status, 'ambiguous')
  assert.equal((await evaluateExercise(written, 'soy', analyze)).status, 'not-evaluable')
  assert.equal((await evaluateExercise(written, 'sos')).status, 'not-evaluable')
})

test('engine-based written feedback is explicit and never treats no coverage as correctness', async () => {
  const result = await evaluateExercise(exercise('write-sos'), 'soy', analyze)
  assert.equal(result.score, 0)
  assert.match(result.feedback, /no tiene cobertura suficiente/)
})
