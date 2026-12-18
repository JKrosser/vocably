import test from 'node:test'
import assert from 'node:assert/strict'
import { topics, bareWord } from '../../src/features/words/topics.ts'

test('every topic word has an emoji, a level and all six languages', () => {
  const ids = new Set()
  for (const topic of topics) {
    assert.ok(topic.words.length >= 10, topic.id)
    const emojis = new Set()
    for (const word of topic.words) {
      assert.ok(!ids.has(word.id)); ids.add(word.id)
      assert.ok(word.emoji && !emojis.has(word.emoji), topic.id + ' ' + word.emoji); emojis.add(word.emoji)
      assert.ok([1, 2, 3].includes(word.level))
      for (const lang of ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr']) assert.ok(word.words[lang], word.id + ' ' + lang)
    }
  }
  assert.ok(ids.size > 200)
})

test('bareWord strips the article', () => {
  assert.equal(bareWord('der Apfel'), 'apfel')
  assert.equal(bareWord("l'arancia"), 'arancia')
  assert.equal(bareWord('la mela'), 'mela')
  assert.equal(bareWord("l'orange"), 'orange')
  assert.equal(bareWord('les haricots'), 'haricots')
})
