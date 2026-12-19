import test from 'node:test'
import assert from 'node:assert/strict'
import { frequentWordsFor } from '../../src/features/words/frequentWords.ts'

const languages = ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr']

test('each language has its 1000 most used words, ranked and without repeats', () => {
  for (const id of languages) {
    const list = frequentWordsFor(id)
    assert.equal(list.length, 1000, id)
    assert.deepEqual(list.map((item) => item.rank), Array.from({ length: 1000 }, (_, index) => index + 1), id + ' ranks')
    assert.equal(new Set(list.map((item) => item.id)).size, 1000, id + ' ids')
    assert.equal(new Set(list.map((item) => item.word.toLocaleLowerCase())).size, 1000, id + ' duplicated words')
  }
})

test('every word has a translation into the other five languages', () => {
  for (const id of languages) for (const item of frequentWordsFor(id)) {
    for (const other of languages) assert.ok(item.translations[other]?.trim(), `${id} ${item.word} → ${other}`)
    assert.ok(!item.word.includes('|'), item.word)
  }
})

test('the ranking starts with the everyday basics', () => {
  const top = (id, n = 30) => frequentWordsFor(id).slice(0, n).map((item) => item.word)
  assert.ok(top('es-AR').includes('ser') && top('es-AR').includes('estar'))
  assert.ok(top('en').includes('be') && top('en').includes('have'))
  assert.ok(top('de').includes('sein') && top('de').includes('haben'))
  assert.ok(top('it').includes('essere') && top('it').includes('avere'))
  assert.ok(top('pt-BR').includes('ser') && top('pt-BR').includes('ter'))
  assert.ok(top('fr').includes('être') && top('fr').includes('avoir'))
})

test('words already taught elsewhere in «Palabras» are flagged', () => {
  for (const id of languages) assert.ok(frequentWordsFor(id).some((item) => item.inApp), id)
})
