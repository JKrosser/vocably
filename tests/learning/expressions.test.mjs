import test from 'node:test'
import assert from 'node:assert/strict'
import { expressionsFor } from '../../src/features/words/expressions.ts'

test('expressions are complete for Italian, German, Portuguese and English', () => {
  for (const [id, min] of [['it', 130], ['de', 130], ['pt-BR', 130], ['en', 100]]) {
    const list = expressionsFor(id)
    assert.ok(list.length >= min, id + ' ' + list.length)
    assert.equal(new Set(list.map((item) => item.text)).size, list.length, id + ' duplicates')
    for (const item of list) {
      for (const field of ['text', 'meaning', 'example', 'exampleEs', 'equivalent']) assert.ok(item[field], `${id} ${item.text} ${field}`)
      assert.ok(['coloquial', 'slang', 'modismo', 'refrán', 'flirt'].includes(item.kind), item.text)
    }
  }
  assert.deepEqual(expressionsFor('es-AR'), [])
})
