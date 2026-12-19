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

test('una palabra escrita en otro idioma se explica en vez de decir solo «no evaluable»', async () => {
  const { languageOfAnswer } = await import('../../src/features/game/v39/questions.ts')
  const { explainUnknownAnswer } = await import('../../src/features/game/v39/ui.ts')
  assert.equal(languageOfAnswer('enfermo', 'it'), 'es-AR')
  assert.equal(languageOfAnswer('zzzz', 'it'), undefined)
  assert.equal(explainUnknownAnswer('it', 'enfermo', 'es-AR'), '«enfermo» è spagnolo. Qui serve la parola in italiano.')
  assert.match(explainUnknownAnswer('es-AR', 'zzzz'), /«zzzz» no está entre las palabras de este juego en español/u)
})

test('el intruso siempre tiene 4 opciones distintas y nunca la palabra de la consigna', async () => {
  const { buildV39Question } = await import('../../src/features/game/v39/questions.ts')
  const { vocabularyV39 } = await import('../../src/features/game/v39/content.ts')
  for (const languageId of ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr']) for (const item of vocabularyV39) {
    const question = buildV39Question(item, 'intruder', languageId)
    const texts = question.options.map((option) => option.text.trim().toLocaleLowerCase())
    assert.equal(new Set(texts).size, 4, item.id + ' ' + languageId)
    assert.ok(!texts.includes(question.prompt.trim().toLocaleLowerCase()), item.id + ' ' + languageId)
    assert.ok(question.options.some((option) => option.text === question.expected))
  }
})
test('ordenar la frase usa el ejemplo de la palabra y la gramática varía entre palabras', async () => {
  const { buildV39Question } = await import('../../src/features/game/v39/questions.ts')
  const { vocabularyV39 } = await import('../../src/features/game/v39/content.ts')
  const order = buildV39Question(vocabularyV39[0], 'order', 'it')
  assert.equal(order.expected, vocabularyV39[0].it.example)
  assert.ok(order.fragments.length >= 3)
  const grammar = new Set(vocabularyV39.slice(0, 60).map((item) => buildV39Question(item, 'grammar', 'it').expected))
  assert.ok(grammar.size >= 6)
})

test('los primeros 12 niveles usan vocabulario básico con la consigna en el idioma base', async () => {
  const { wordsForLevel, modeForLevel, basicModes, isBasicId, wordById, basicLexemes } = await import('../../src/features/game/v39/content.ts')
  const { buildV39Question } = await import('../../src/features/game/v39/questions.ts')
  for (let level = 1; level <= 12; level++) {
    assert.ok(level % 6 === 0 ? modeForLevel(level) === 'conversation' : basicModes.includes(modeForLevel(level)), 'nivel ' + level)
    const words = wordsForLevel(level)
    assert.ok(words.length >= 40 && words.every((word) => isBasicId(word.id)), 'nivel ' + level)
  }
  assert.ok(wordsForLevel(1).length < wordsForLevel(12).length)
  assert.ok(wordsForLevel(13).every((word) => !isBasicId(word.id)))
  const apple = basicLexemes('es-AR').find((word) => word.es.word === 'la manzana')
  assert.equal(apple.de.word, 'der Apfel')
  assert.equal(apple.de.definition, '🍎 la manzana')
  assert.equal(wordById(apple.id).id, apple.id)
  const meaning = buildV39Question(apple, 'meaning', 'de')
  assert.equal(meaning.options.length, 4)
  assert.ok(meaning.options.every((option) => /^\p{Extended_Pictographic}/u.test(option.text)), 'las opciones son otras palabras básicas')
  assert.equal(buildV39Question(apple, 'memory', 'de').pairs.length, 4)
})

test('memory feedback lists the pairs on the board, not an unrelated definition', async () => {
  const { buildV39Question } = await import('../../src/features/game/v39/questions.ts')
  const { basicLexemes } = await import('../../src/features/game/v39/content.ts')
  const item = basicLexemes()[0]
  const question = buildV39Question(item, 'memory', 'it', () => 0.3)
  assert.ok(question.pairs.length > 0)
  assert.equal(question.explanation, question.pairs.map((pair) => pair.word + ' = ' + pair.synonym).join(' · '))
  for (const pair of question.pairs) assert.ok(question.explanation.includes(pair.word))
  assert.match(question.prompt, /traduzione/)
})

test('«Significado»: las opciones equivocadas son de la misma clase de palabra y hay una sola correcta', async () => {
  const { buildV39Question } = await import('../../src/features/game/v39/questions.ts')
  const { vocabularyV39, basicLexemes } = await import('../../src/features/game/v39/content.ts')
  const byDefinition = new Map(vocabularyV39.map((item) => [item.es.definition, item]))
  const norm = (value) => value.trim().normalize('NFC').toLocaleLowerCase()
  for (const item of vocabularyV39.filter((word) => word.pos !== 'adv')) {
    for (let seed = 0; seed < 3; seed++) {
      let state = seed + 1
      const random = () => (state = (state * 16807) % 2147483647) / 2147483647
      const question = buildV39Question(item, 'meaning', 'es-AR', random)
      assert.equal(question.options.length, 4)
      assert.equal(question.options.filter((option) => option.text === item.es.definition).length, 1, item.es.word)
      for (const option of question.options) {
        const other = byDefinition.get(option.text)
        assert.ok(other, option.text)
        assert.equal(other.pos, item.pos, item.es.word + ' → ' + other.es.word)
        if (other.id !== item.id) assert.notEqual(norm(other.es.word), norm(item.es.synonym), 'el sinónimo también sería correcto')
      }
    }
  }
  // Vocabulario básico: las otras opciones salen del mismo tema (fruta con fruta).
  const apple = basicLexemes('es-AR').find((word) => word.es.word === 'la manzana')
  const fruits = new Set(basicLexemes('es-AR').filter((word) => word.topic === apple.topic).map((word) => word.de.definition))
  const meaning = buildV39Question(apple, 'meaning', 'de')
  assert.ok(meaning.options.every((option) => fruits.has(option.text)), 'otras frutas')
})

test('jefes: cada uno es una conversación de 5 turnos en los 6 idiomas, con una sola respuesta adecuada', async () => {
  const { conversations, conversationTurnId } = await import('../../src/features/game/v39/conversations.ts')
  const { buildConversationQuestion } = await import('../../src/features/game/v39/questions.ts')
  const { modeForLevel, isBossLevel } = await import('../../src/features/game/v39/content.ts')
  const bosses = Array.from({ length: 48 }, (_, i) => i + 1).filter(isBossLevel)
  assert.deepEqual(conversations.map((item) => item.level), bosses)
  for (const level of bosses) assert.equal(modeForLevel(level), 'conversation')
  const languages = { es: 'es-AR', en: 'en', de: 'de', it: 'it', pt: 'pt-BR', fr: 'fr' }
  for (const conversation of conversations) {
    for (const [key, languageId] of Object.entries(languages)) {
      assert.ok(conversation.setting[key], conversation.level + ' ' + key)
      const turns = conversation.turns[key]
      assert.equal(turns.length, 5, conversation.level + ' ' + key)
      turns.forEach((line, turn) => {
        const parts = line.split('|')
        assert.equal(parts.length, 4, line)
        assert.equal(new Set(parts.map((part) => part.trim().toLocaleLowerCase())).size, 4, 'opciones repetidas: ' + line)
        const question = buildConversationQuestion(conversationTurnId(conversation.level, turn), languageId, () => 0.3)
        assert.equal(question.options.length, 3)
        assert.equal(question.options.filter((option) => option.text === question.expected).length, 1)
        assert.equal(question.transcript.length, turn)
      })
    }
  }
})
