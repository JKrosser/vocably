import test from 'node:test'
import assert from 'node:assert/strict'
import { engine } from '../../src/features/languages/engines/fr/index.ts'
import { correctFrench } from '../../src/features/languages/engines/fr/correction.ts'
import { conjugateFrench, frenchTenses, frenchTensesForDifficulty } from '../../src/features/languages/frenchTenses.ts'
import { availableVerbs } from '../../src/features/languages/conjugation.ts'
import { tenseSystem } from '../../src/features/languages/tenses.ts'
import { splitArticle, readArticle, indefiniteArticle, articleReason, frenchFeminine } from '../../src/features/languages/articles.ts'
import { rioplatensePhonetics } from '../../src/features/languages/phonetics.ts'
import { topics } from '../../src/features/words/topics.ts'
import { vocabularyV39 } from '../../src/features/game/v39/content.ts'

const fix = (text) => correctFrench(text).correctedText

test('fr: el motor declara lo que de verdad hace', () => {
  assert.equal(engine.languageId, 'fr')
  assert.deepEqual(engine.supportedVariants, ['fr-FR'])
  assert.deepEqual(engine.getCapabilities('fr-FR'), { analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
})

test('fr: contracciones y elisiones obligatorias', () => {
  assert.equal(fix('Je vais à le marché et je parle de le livre.'), 'Je vais au marché et je parle du livre.')
  assert.equal(fix('Le ami de la école.'), "L'ami de l'école.")
  assert.equal(fix('Ce est vrai.'), "C'est vrai.")
  assert.equal(fix('Elle a les clés.'), 'Elle a les clés.')
})

test('fr: negación y calcos del español', () => {
  assert.equal(fix('Je no aime pas le café.'), "Je n'aime pas le café.")
  assert.equal(fix('Je suis 20 ans.'), "J'ai 20 ans.")
})

test('fr: seis tiempos, seis personas y al menos 100 verbos', () => {
  assert.equal(frenchTenses.length, 6)
  const verbs = availableVerbs('fr')
  assert.ok(verbs.length >= 100, String(verbs.length))
  for (const verb of verbs) for (const tense of frenchTenses) {
    const forms = conjugateFrench(verb, tense.id)
    assert.ok(forms && forms.length === 6 && forms.every(Boolean), verb + ' ' + tense.id)
  }
  assert.deepEqual(conjugateFrench('être', 'present'), ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'])
  assert.deepEqual(conjugateFrench('manger', 'imparfait'), ['mangeais', 'mangeais', 'mangeait', 'mangions', 'mangiez', 'mangeaient'])
  assert.equal(conjugateFrench('aller', 'passe-compose')[0], 'suis allé(e)')
  assert.equal(conjugateFrench('avoir', 'futur')[3], 'aurons')
  assert.equal(conjugateFrench('faire', 'subjonctif')[0], 'fasse')
  assert.deepEqual(frenchTensesForDifficulty(1), ['present'])
  assert.ok(tenseSystem('fr'))
})

test('fr: artículos de «Temas» con su género', () => {
  assert.deepEqual(splitArticle('fr', "l'orange"), { article: "l'", noun: 'orange' })
  assert.deepEqual(splitArticle('fr', 'les haricots'), { article: 'les', noun: 'haricots' })
  assert.deepEqual(readArticle('fr', "l'", 'orange'), { gender: 'f', plural: false })
  assert.deepEqual(readArticle('fr', "l'", 'avion'), { gender: 'm', plural: false })
  assert.equal(indefiniteArticle('fr', 'f', false, 'orange'), 'une')
  assert.equal(indefiniteArticle('fr', 'm', true, 'haricots'), 'des')
  assert.match(articleReason('fr', 'la', 'natation'), /-tion/)
  let withArticle = 0
  for (const topic of topics) for (const word of topic.words) {
    const french = word.words.fr
    assert.ok(french, word.id)
    const { article, noun } = splitArticle('fr', french)
    if (!article) continue
    withArticle++
    // Delante de vocal o h muda va «l'», no «le» ni «la».
    if (article === 'le' || article === 'la') assert.ok(!/^[aeiouéèêâîôûœ]/iu.test(noun), french)
    if (article === "l'" || article === 'les') assert.ok(readArticle('fr', article, noun), french)
  }
  assert.ok(withArticle > 500, String(withArticle))
  assert.ok(frenchFeminine.has('eau'))
})

test('fr: fonética con ortografía rioplatense', () => {
  assert.equal(rioplatensePhonetics('fr', 'bonjour'), 'bonyur')
  assert.equal(rioplatensePhonetics('fr', 'beaucoup'), 'boku')
})

test('fr: las 695 palabras de la Aventura están en francés', () => {
  assert.ok(vocabularyV39.length >= 695)
  const words = new Set()
  for (const item of vocabularyV39) {
    const fr = item.fr
    assert.ok(fr && fr.word && fr.definition && fr.example && fr.synonym && fr.antonym, item.id)
    assert.ok(!words.has(fr.word), 'repetida: ' + fr.word); words.add(fr.word)
  }
})
