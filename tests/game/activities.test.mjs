import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateActivity, evaluateMemoryPair } from '../../src/features/game/activities/evaluate.ts'
import { esArA1GameNodes } from '../../src/features/game/content/es-ar-a1.ts'

const activity = (id) => esArA1GameNodes.flatMap((node) => node.activities).find((item) => item.id === id)

test('definition discovery accepts the reviewed form, rejects known distractors, and leaves unknown answers uncovered', () => {
  const item = activity('find-vos-by-definition')
  assert.equal(evaluateActivity(item, ' VOS ').status, 'correct')
  assert.equal(evaluateActivity(item, 'tú').status, 'incorrect')
  assert.equal(evaluateActivity(item, 'voseo').status, 'not-evaluable')
})

test('letter scramble evaluates only the recorded letters and exact arrangement', () => {
  const item = activity('unscramble-sos')
  assert.equal(evaluateActivity(item, 'sos').status, 'correct')
  assert.equal(evaluateActivity(item, 'oss').status, 'incorrect')
  assert.equal(evaluateActivity(item, 'sol').status, 'not-evaluable')
})

test('memory pairs distinguish actual matches, wrong pairs, and malformed selections', () => {
  const item = activity('memory-voseo-pairs')
  assert.equal(evaluateMemoryPair(item, 'pair-vos:term', 'pair-vos:meaning').status, 'correct')
  assert.equal(evaluateMemoryPair(item, 'pair-vos:term', 'pair-sos:meaning').status, 'incorrect')
  assert.equal(evaluateMemoryPair(item, 'invalid', 'pair-sos:meaning').status, 'not-evaluable')
})

test('sentence reconstruction and grammar challenge use only lesson-backed answers', () => {
  const sentence = activity('rebuild-presentation')
  assert.equal(evaluateActivity(sentence, 'Vos\u001fsos\u001fLucía.').status, 'correct')
  assert.equal(evaluateActivity(sentence, 'sos\u001fVos\u001fLucía.').status, 'incorrect')
  const grammar = activity('boss-sos')
  assert.equal(evaluateActivity(grammar, 'sos').status, 'correct')
  assert.equal(evaluateActivity(grammar, 'eres').status, 'incorrect')
  assert.equal(evaluateActivity(grammar, 'fuimos').status, 'not-evaluable')
})
