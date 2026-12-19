import test from 'node:test'
import assert from 'node:assert/strict'
import { expressionsFor } from '../../src/features/words/expressions.ts'

test('expressions are complete for Spanish, Italian, German, Portuguese, French and English', () => {
  for (const [id, min] of [['es-AR', 130], ['it', 130], ['de', 130], ['pt-BR', 130], ['fr', 130], ['en', 100]]) {
    const list = expressionsFor(id)
    assert.ok(list.length >= min, id + ' ' + list.length)
    assert.equal(new Set(list.map((item) => item.text)).size, list.length, id + ' duplicates')
    for (const item of list) {
      for (const field of ['text', 'meaning', 'example', 'exampleEs', 'equivalent']) assert.ok(item[field], `${id} ${item.text} ${field}`)
      assert.ok(['coloquial', 'slang', 'modismo', 'refrán', 'flirt'].includes(item.kind), item.text)
    }
  }
})

test('every expression has a situation, and the situation lists point at real expressions', async () => {
  const { situationOverrides, expressionSituations } = await import('../../src/features/words/expressionSituations.ts')
  for (const [id, overrides] of Object.entries(situationOverrides)) {
    const list = expressionsFor(id)
    const seen = new Set()
    for (const [situation, positions] of Object.entries(overrides)) {
      assert.ok(expressionSituations.includes(situation), situation)
      for (const position of positions) {
        assert.ok(position >= 1 && position <= list.length, `${id} ${situation} ${position}`)
        assert.ok(!seen.has(position), `${id} ${position} is in two situations`)
        seen.add(position)
      }
    }
    for (const situation of expressionSituations) assert.ok(list.some((item) => item.situation === situation), `${id} has no ${situation}`)
    for (const item of list) {
      if (item.kind === 'refrán') assert.equal(item.situation, 'refranes', item.text)
      if (item.kind === 'flirt') assert.equal(item.situation, 'amor', item.text)
    }
  }
})
