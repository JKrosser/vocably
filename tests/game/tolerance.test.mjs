import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateV39Response, toleranceNote, allowedTypos, editDistance } from '../../src/features/game/v39/evaluation.ts'
import { buildV39Question } from '../../src/features/game/v39/questions.ts'
import { vocabularyV39 } from '../../src/features/game/v39/content.ts'
import { conjugatePresent } from '../../src/features/languages/conjugation.ts'

const byWord = (key, word) => vocabularyV39.find((item) => item[key].word === word)
const complete = (key, languageId, word) => buildV39Question(byWord(key, word), 'complete', languageId, () => 0.3)

test('typo margin grows with word length', () => {
  assert.equal(allowedTypos('sol'), 0)
  assert.equal(allowedTypos('fuerte'), 1)
  assert.equal(allowedTypos('meticuloso'), 2)
  assert.equal(editDistance('tabel', 'table'), 1)
})

test('missing accents are accepted with a note', () => {
  const question = complete('es', 'es-AR', 'rápido')
  assert.equal(evaluateV39Response(question, 'rapido', 'es-AR').status, 'correct')
  assert.match(toleranceNote(question, 'rapido', 'es-AR'), /tildes/u)
  assert.equal(toleranceNote(question, 'rápido', 'es-AR'), '')
})

test('German umlauts can be typed as ae/oe/ue', () => {
  const question = complete('de', 'de', 'schön')
  assert.equal(evaluateV39Response(question, 'schoen', 'de').status, 'correct')
})

test('one slip is tolerated in medium words and two in long words', () => {
  assert.equal(evaluateV39Response(complete('es', 'es-AR', 'meticuloso'), 'meticulsoo', 'es-AR').status, 'correct')
  assert.equal(evaluateV39Response(complete('it', 'it', 'pulito'), 'pultio', 'it').status, 'correct')
})

test('short words get no margin and a different real word is never accepted as a typo', () => {
  const short = complete('es', 'es-AR', 'paz')
  assert.notEqual(evaluateV39Response(short, 'pas', 'es-AR').status, 'correct')
  const tired = complete('es', 'es-AR', 'cansado')
  assert.equal(evaluateV39Response(tired, 'casado', 'es-AR').status, 'incorrect')
})

test('conjugation questions use the shared present-tense tables', () => {
  const item = vocabularyV39.find((entry) => entry.difficulty === 1)
  for (const languageId of ['es-AR', 'en', 'de', 'it', 'pt-BR']) {
    const question = buildV39Question(item, 'conjugation', languageId, () => 0.42)
    assert.ok(question.expected, languageId)
    assert.ok(question.paradigm.includes(question.expected), languageId)
    assert.equal(evaluateV39Response(question, question.expected, languageId).status, 'correct')
  }
})

test('conjugation rejects the form of another person but accepts a pronoun and missing accents', () => {
  const forms = conjugatePresent('es-AR', 'cantar')
  assert.deepEqual(forms, ['canto', 'cantás', 'canta', 'cantamos', 'cantan'])
  const question = { id: 'q', itemId: 'x', mode: 'conjugation', prompt: 'cantar · vos', hint: '', expected: 'cantás', options: [], fragments: [], pairs: [], correctFeedback: '', explanation: '', paradigm: forms, alternatives: [], person: 1 }
  assert.equal(evaluateV39Response(question, 'canta', 'es-AR').status, 'incorrect')
  assert.equal(evaluateV39Response(question, 'cantas', 'es-AR').status, 'correct')
  assert.equal(evaluateV39Response(question, 'vos cantás', 'es-AR').status, 'correct')
  assert.deepEqual(conjugatePresent('it', 'capire'), ['capisco', 'capisci', 'capisce', 'capiamo', 'capite', 'capiscono'])
  assert.deepEqual(conjugatePresent('de', 'arbeiten'), ['arbeite', 'arbeitest', 'arbeitet', 'arbeiten', 'arbeitet', 'arbeiten'])
})
