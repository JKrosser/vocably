import test from 'node:test'
import assert from 'node:assert/strict'
import { esArA1Lesson } from '../../src/features/learning/content/es-ar-a1.ts'
import { esArA1GameNodes, esArA1Zones } from '../../src/features/game/content/es-ar-a1.ts'

test('the playable package is explicitly bounded to the es-AR A1 reviewed lesson', () => {
  assert.equal(esArA1Lesson.languageId, 'es-AR')
  assert.equal(esArA1Lesson.variantId, 'es-AR')
  assert.equal(esArA1GameNodes.length, 3)
  assert.deepEqual(esArA1Zones.map((zone) => zone.contentPending), [undefined, true])
  assert.ok(esArA1GameNodes.every((node) => node.zoneId === 'puerto-de-los-encuentros' && node.activities.length > 0))
  assert.equal(esArA1GameNodes.at(-1).boss, true)
})

test('game formats use only reviewed forms, definitions, pairs and sentences', () => {
  const activities = esArA1GameNodes.flatMap((node) => node.activities)
  assert.deepEqual(new Set(activities.map((activity) => activity.kind)), new Set(['definition', 'scramble', 'memory', 'sentence', 'grammar']))
  assert.equal(activities.find((item) => item.kind === 'definition').expectedAnswer, esArA1Lesson.exercises.find((item) => item.id === 'recognize-vos').correctOptionId)
  assert.deepEqual(activities.find((item) => item.kind === 'grammar').acceptedAnswers, esArA1Lesson.exercises.find((item) => item.id === 'fill-sos').acceptedAnswers)
  assert.deepEqual(activities.find((item) => item.kind === 'sentence').expectedOrder, esArA1Lesson.exercises.find((item) => item.id === 'order-vos-sos').expectedOrder)
  assert.deepEqual(activities.find((item) => item.kind === 'memory').pairs.map((pair) => pair.term), ['vos', 'sos'])
})
