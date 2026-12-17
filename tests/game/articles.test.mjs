import test from 'node:test'
import assert from 'node:assert/strict'

const { splitArticle, readArticle, indefiniteArticle, articleReason, joinArticle } = await import('../../src/features/languages/articles.ts')
const { basicLexemes } = await import('../../src/features/game/v39/content.ts')
const { buildV39Question } = await import('../../src/features/game/v39/questions.ts')
const { evaluateV39Response, articleNote } = await import('../../src/features/game/v39/evaluation.ts')

test('separa el artículo de cada idioma', () => {
  assert.deepEqual(splitArticle('de', 'der Apfel'), { article: 'der', noun: 'Apfel' })
  assert.deepEqual(splitArticle('it', 'l’arancia'), { article: "l'", noun: 'arancia' })
  assert.deepEqual(splitArticle('it', 'lo zenzero'), { article: 'lo', noun: 'zenzero' })
  assert.deepEqual(splitArticle('pt-BR', 'a maçã'), { article: 'a', noun: 'maçã' })
  assert.deepEqual(splitArticle('es-AR', 'el agua'), { article: 'el', noun: 'agua' })
  assert.deepEqual(splitArticle('en', 'apple'), { article: '', noun: 'apple' })
  assert.deepEqual(splitArticle('de', 'Apfel'), { article: '', noun: 'Apfel' })
})

test('género, indeterminado y reglas', () => {
  assert.deepEqual(readArticle('es-AR', 'el', 'agua'), { gender: 'f', plural: false })
  assert.equal(indefiniteArticle('es-AR', 'f', false, 'agua'), 'un')
  assert.equal(indefiniteArticle('it', 'm', false, 'zenzero'), 'uno')
  assert.equal(indefiniteArticle('it', 'f', false, 'arancia'), "un'")
  assert.equal(indefiniteArticle('de', 'n', false, 'Brot'), 'ein')
  assert.equal(joinArticle("l'", 'uovo'), "l'uovo")
  assert.match(articleReason('de', 'die', 'Zeitung'), /-ung/)
  assert.match(articleReason('de', 'das', 'Brötchen'), /-chen/)
  assert.match(articleReason('de', 'die', 'Wassermelone', false, [{ article: 'die', noun: 'Melone' }]), /compuesta/)
  assert.match(articleReason('it', 'lo', 'zenzero'), /lo/)
  assert.equal(articleReason('de', 'der', 'Apfel'), '')
})

test('en el juego básico la respuesta escrita lleva artículo', () => {
  const apple = basicLexemes('es-AR').find((word) => word.es.word === 'la manzana')
  const question = buildV39Question(apple, 'complete', 'de')
  assert.equal(question.expected, 'der Apfel')
  assert.equal(question.article, 'der')
  assert.match(question.hint, /mit Artikel/)
  assert.equal(evaluateV39Response(question, 'der Apfel', 'de').status, 'correct')
  assert.equal(evaluateV39Response(question, 'Der apfel', 'de').status, 'correct')
  assert.equal(evaluateV39Response(question, 'Apfel', 'de').status, 'incorrect')
  assert.match(articleNote(question, 'Apfel', 'de'), /fehlt/)
  assert.equal(evaluateV39Response(question, 'die Apfel', 'de').status, 'incorrect')
  assert.match(articleNote(question, 'die Apfel', 'de'), /Artikel nicht/)
  assert.equal(articleNote(question, 'der Apfel', 'de'), '')
  const italian = buildV39Question(basicLexemes('es-AR').find((word) => word.it.word === "l'arancia"), 'immersion', 'it')
  assert.equal(evaluateV39Response(italian, 'l’arancia', 'it').status, 'correct')
  assert.equal(evaluateV39Response(italian, 'arancia', 'it').status, 'incorrect')
  // En inglés no hay artículo que pedir.
  const english = buildV39Question(apple, 'complete', 'en')
  assert.equal(english.article, '')
  assert.equal(evaluateV39Response(english, 'apple', 'en').status, 'correct')
})

test('ordenar letras: el artículo es una sola ficha', () => {
  const apple = basicLexemes('es-AR').find((word) => word.es.word === 'la manzana')
  const question = buildV39Question(apple, 'scramble', 'de', () => 0.4)
  assert.ok(question.fragments.includes('der '))
  assert.equal(question.fragments.join('').length, 'der Apfel'.length)
  assert.equal(evaluateV39Response(question, 'der Apfel', 'de').status, 'correct')
})
