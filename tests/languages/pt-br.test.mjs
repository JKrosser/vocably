import test from 'node:test'
import assert from 'node:assert/strict'
import { engine } from '../../src/features/languages/engines/pt-br/index.ts'
import { analyzeAdjective, analyzeNoun, analyzePronoun, analyzeVerb, conjugatePresent, pluralizeNoun } from '../../src/features/languages/engines/pt-br/core/index.ts'

const variantId = 'pt-BR'

test('pt-BR advertises its implemented capabilities; guided learning stays with the course catalog', async () => {
  assert.deepEqual(engine.getCapabilities(variantId), { analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
  assert.equal((await engine.correction.correct({ text: 'livros', variantId })).status, 'ready')
  assert.equal((await engine.learning.prepare({ moduleId: 'pt-a', title: 'Presente', variantId })).status, 'not-configured')
  // Sin Claude disponible (tests), la traducción responde que no está configurada.
  assert.equal((await engine.translation.translate({ sourceLanguageId: 'en', sourceVariantId: 'en-US', targetLanguageId: 'pt-BR', targetVariantId: variantId, text: 'Hello' })).status, 'not-configured')
})

test('registered nouns preserve gender, number, regular plural classes and lexical exceptions', () => {
  assert.equal(analyzeNoun('livros')?.gender, 'masculine')
  assert.equal(analyzeNoun('casas')?.number, 'plural')
  assert.equal(analyzeNoun('homens')?.lemma, 'homem')
  assert.deepEqual(['livro', 'casa', 'cidade', 'flor', 'luz', 'homem'].map(pluralizeNoun), ['livros', 'casas', 'cidades', 'flores', 'luzes', 'homens'])
  assert.deepEqual(['pão', 'mão', 'cão'].map(pluralizeNoun), ['pães', 'mãos', 'cães'])
  assert.equal(analyzeNoun('pães')?.formation, 'lexical-exception')
  assert.equal(pluralizeNoun('limão'), undefined, 'the -ão endings are lexical, not generalized')
  assert.equal(pluralizeNoun('unregistered'), undefined)
  assert.equal(analyzeNoun('casasx'), undefined)
})

test('definite and indefinite articles agree with known noun gender and number', async () => {
  for (const text of ['o livro', 'a casa', 'os livros', 'as casas', 'um livro', 'uma casa', 'uns livros', 'umas casas', 'o bonito livro', 'a bonita casa']) {
    assert.deepEqual((await engine.validate({ text, variantId })).value.issues, [], text)
  }
  for (const [text, suggestion] of [['a livro', 'o'], ['o casas', 'as'], ['um casas', 'umas'], ['o bonita casa', undefined], ['casas bonito', undefined]]) {
    const issues = (await engine.validate({ text, variantId })).value.issues
    assert.ok(issues.some((issue) => issue.code === 'PTBR-NOMINAL-ARTICLE-AGREEMENT' || issue.code === 'PTBR-NOMINAL-ADJECTIVE-AGREEMENT'), text)
    if (suggestion) assert.ok(issues.some((issue) => issue.suggestion === suggestion), text)
  }
  assert.equal((await engine.validate({ text: 'o livro bonitas', variantId })).value.issues.filter((issue) => issue.code === 'PTBR-NOMINAL-ADJECTIVE-AGREEMENT').length, 1, 'one covered mismatch yields one finding')
  assert.deepEqual((await engine.validate({ text: 'o, bonitas livro', variantId })).value.issues, [], 'punctuation breaks the local determiner frame')
  assert.equal(analyzeAdjective('bonitas')?.gender, 'feminine')
})

test('listed preposition/article combinations and contractions keep noun agreement', async () => {
  for (const text of ['do livro', 'da casa', 'dos livros', 'das casas', 'no livro', 'na casa', 'pelo livro', 'pela casa', 'ao livro', 'à casa', 'aos livros', 'às casas', 'num livro', 'numa casa']) {
    assert.deepEqual((await engine.validate({ text, variantId })).value.issues, [], text)
  }
  for (const [text, suggestion] of [['do casa', 'da'], ['na livro', 'no'], ['pelas livro', 'pelo'], ['à livros', 'aos'], ['num casa', 'numa']]) {
    const issue = (await engine.validate({ text, variantId })).value.issues.find((item) => item.code === 'PTBR-CONTRACTION-AGREEMENT')
    assert.ok(issue, text)
    assert.equal(issue.suggestion, suggestion, text)
  }
  assert.deepEqual((await engine.validate({ text: 'de um livro', variantId })).value.issues, [], 'uncontracted sequence is not flagged')
})

test('Brazilian personal pronouns distinguish discourse person from verbal agreement', async () => {
  assert.equal(analyzePronoun('você')[0]?.discoursePerson, 2)
  assert.equal(analyzePronoun('você')[0]?.agreementPerson, 3)
  assert.equal(analyzePronoun('vocês')[0]?.number, 'plural')
  const analyzed = await engine.analyze({ text: 'Você e a gente falam.', variantId })
  assert.ok(analyzed.value.annotations.some((item) => item.value === 'a gente' && item.features?.agreementPerson === '3' && item.features?.discoursePerson === '1'))
  assert.deepEqual((await engine.validate({ text: 'Você fala. Vocês falam. A gente fala. Nós falamos. Tu falas.', variantId })).value.issues, [])
})

test('regular verbs are generated only for registered -ar, -er and -ir lemmas', () => {
  const paradigms = [
    ['falar', ['falo', 'falas', 'fala', 'falamos', 'falam']],
    ['comer', ['como', 'comes', 'come', 'comemos', 'comem']],
    ['partir', ['parto', 'partes', 'parte', 'partimos', 'partem']],
  ]
  for (const [lemma, forms] of paradigms) {
    const cells = [[1, 'singular'], [2, 'singular'], [3, 'singular'], [1, 'plural'], [3, 'plural']]
    for (const [index, form] of forms.entries()) {
      assert.equal(conjugatePresent(lemma, ...cells[index]), form)
      assert.ok(analyzeVerb(form).some((reading) => reading.lemma === lemma))
    }
  }
  assert.equal(conjugatePresent('inventar', 1, 'singular'), undefined)
})

test('the five essential irregular present paradigms are explicit and complete for pt-BR cells', () => {
  const paradigms = {
    ser: ['sou', 'és', 'é', 'somos', 'são'],
    estar: ['estou', 'estás', 'está', 'estamos', 'estão'],
    ter: ['tenho', 'tens', 'tem', 'temos', 'têm'],
    ir: ['vou', 'vais', 'vai', 'vamos', 'vão'],
    fazer: ['faço', 'fazes', 'faz', 'fazemos', 'fazem'],
  }
  const cells = [[1, 'singular'], [2, 'singular'], [3, 'singular'], [1, 'plural'], [3, 'plural']]
  for (const [lemma, forms] of Object.entries(paradigms)) for (const [index, form] of forms.entries()) {
    assert.equal(conjugatePresent(lemma, ...cells[index]), form)
    assert.ok(analyzeVerb(form).some((reading) => reading.lemma === lemma))
  }
  assert.equal(analyzeVerb('são').filter(({ lemma }) => lemma === 'ser').length, 1)
})

test('agreement catches confirmed mismatches while Brazilian tu variation is not a national error', async () => {
  for (const [text, suggestion] of [['Eu fala', 'falo'], ['Você falas', 'fala'], ['Nós fala', 'falamos'], ['Vocês fala', 'falam'], ['Eu é', 'sou'], ['Ela fazem', 'faz']]) {
    const issue = (await engine.validate({ text, variantId })).value.issues.find((item) => item.code === 'PTBR-VERB-PRESENT-AGREEMENT')
    assert.ok(issue, text)
    assert.equal(issue.suggestion, suggestion)
    assert.equal(issue.kind, 'error')
  }
  const varied = (await engine.validate({ text: 'Tu fala. Tu é.', variantId })).value.issues
  assert.equal(varied.length, 2)
  assert.ok(varied.every((issue) => issue.code === 'PTBR-TU-VARIANT-AGREEMENT' && issue.kind === 'style' && !issue.suggestion))
  assert.deepEqual((await engine.validate({ text: 'Tu falas.', variantId })).value.issues, [])
  assert.deepEqual((await engine.validate({ text: 'A, gente fala.', variantId })).value.issues, [], 'punctuation prevents forming the a gente subject frame')
})

test('ambiguous article/pronoun readings and unknown forms remain explicit', async () => {
  const result = await engine.analyze({ text: 'A casa bonita.', variantId })
  const readings = result.value.annotations.filter((item) => item.value === 'A')
  assert.deepEqual(new Set(readings.map((item) => item.category)), new Set(['article', 'pronoun']))
  assert.ok(result.value.annotations.every(({ start, end, value }) => end - start === value.length))
  const unknown = await engine.analyze({ text: 'xylophone blorf', variantId })
  assert.deepEqual(unknown.value.annotations, [])
  assert.deepEqual((await engine.validate({ text: 'xylophone blorf', variantId })).value.issues, [])
  assert.deepEqual((await engine.validate({ text: 'A, casas.', variantId })).value.issues, [], 'punctuation interrupts local agreement and leaves the sequence uncovered')
})

test('explanations require a real finding, and issue classes distinguish grammar from variation', async () => {
  const error = await engine.explain({ text: 'Eu fala', variantId, issueCode: 'PTBR-VERB-PRESENT-AGREEMENT' })
  assert.equal(error.status, 'ready')
  assert.match(error.value.explanation, /presente do indicativo/u)
  const variant = await engine.explain({ text: 'Tu fala', variantId, issueCode: 'PTBR-TU-VARIANT-AGREEMENT' })
  assert.equal(variant.status, 'ready')
  assert.match(variant.value.explanation, /certas variedades/u)
  assert.equal((await engine.explain({ text: 'Eu falo', variantId, issueCode: 'PTBR-VERB-PRESENT-AGREEMENT' })).status, 'not-configured')
})

test('pt-BR remains isolated from Spanish and Italian engine state and rejects other locales', async () => {
  assert.throws(() => engine.getCapabilities('es-AR'), /not supported/u)
  const issue = (await engine.validate({ text: 'Eu fala', variantId })).value.issues[0]
  assert.equal(issue.code, 'PTBR-VERB-PRESENT-AGREEMENT')
  assert.equal(issue.domain, 'grammar')
  assert.equal(issue.message.includes('presente do indicativo'), true)
})
