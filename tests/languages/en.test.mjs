import { engine } from '../../src/features/languages/engines/en/index.ts'
import { getEngineForVariant } from '../../src/features/languages/engines/registry.ts'
import { analyzeNoun, analyzePresentSimple, analyzePronoun, conjugatePresentSimple, pluralizeNoun } from '../../src/features/languages/engines/en/core/index.ts'
import test from 'node:test'
import assert from 'node:assert/strict'

test('US and UK variants share one engine and expose the same bounded core capabilities', () => {
  assert.deepEqual(engine.supportedVariants, ['en-US', 'en-GB'])
  assert.equal(getEngineForVariant('en-US'), engine)
  assert.equal(getEngineForVariant('en-GB'), engine)
  for (const variantId of engine.supportedVariants) assert.deepEqual(engine.getCapabilities(variantId), { analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: false })
})

test('noun forms cover registered regular patterns, lexical plurals, and countability only', () => {
  assert.equal(pluralizeNoun('city'), 'cities')
  assert.equal(pluralizeNoun('box'), 'boxes')
  assert.equal(pluralizeNoun('person'), 'people')
  assert.equal(pluralizeNoun('advice'), undefined)
  assert.equal(pluralizeNoun('unregistered'), undefined)
  assert.equal(analyzeNoun('children')?.number, 'plural')
  assert.equal(analyzeNoun('information')?.countability, 'uncountable')
})

test('articles respect recorded countability, number and initial sound', async () => {
  for (const text of ['a book', 'an apple', 'a university', 'an hour', 'the information']) {
    const result = await engine.validate({ text, variantId: 'en-US' })
    assert.equal(result.status, 'ready')
    assert.deepEqual(result.value.issues, [], text)
  }
  for (const [text, code, suggestion] of [['an book', 'EN-ARTICLE-A-AN', 'a'], ['a apple', 'EN-ARTICLE-A-AN', 'an'], ['a advice', 'EN-ARTICLE-COUNTABILITY', undefined], ['a books', 'EN-ARTICLE-SINGULAR-COUNT', undefined]]) {
    const result = await engine.validate({ text, variantId: 'en-US' })
    assert.equal(result.status, 'ready')
    assert.ok(result.value.issues.some((issue) => issue.code === code && issue.suggestion === suggestion), text)
  }
})

test('pronoun readings preserve case and the ambiguity of you and it', () => {
  assert.equal(analyzePronoun('you').length, 4)
  assert.equal(analyzePronoun('it').length, 2)
  assert.ok(analyzePronoun('me').every((reading) => reading.grammaticalCase === 'object'))
})

test('present simple checks agreement for regular and documented irregular present forms', async () => {
  for (const text of ['I work', 'She works', 'They work', 'I have', 'She has', 'We are', 'He is', 'You are', 'She does']) {
    assert.deepEqual((await engine.validate({ text, variantId: 'en-GB' })).value.issues, [], text)
  }
  for (const [text, suggestion] of [['She work', 'works'], ['They works', 'work'], ['I has', 'have'], ['She have', 'has'], ['I is', 'am'], ['They is', 'are']]) {
    const issues = (await engine.validate({ text, variantId: 'en-US' })).value.issues
    assert.ok(issues.some((issue) => issue.code === 'EN-PRESENT-SIMPLE-AGREEMENT' && issue.suggestion === suggestion), text)
  }
  assert.equal(conjugatePresentSimple('do', 3, 'singular'), 'does')
  assert.ok(analyzePresentSimple('are').length >= 3)
})

test('present continuous checks only registered positive local frames and participles', async () => {
  for (const [text, variantId] of [['I am working', 'en-US'], ['She is writing', 'en-US'], ['They are travelling', 'en-GB'], ['They are traveling', 'en-US']]) {
    assert.deepEqual((await engine.validate({ text, variantId })).value.issues, [], text)
  }
  for (const [text, suggestion] of [['She are working', 'is'], ['They is running', 'are'], ['She working', 'is']]) {
    const issues = (await engine.validate({ text, variantId: 'en-US' })).value.issues
    assert.ok(issues.some((issue) => issue.code === 'EN-PRESENT-CONTINUOUS-FORM' && issue.suggestion === suggestion), text)
  }
  assert.deepEqual((await engine.validate({ text: 'The team is coding', variantId: 'en-US' })).value.issues, [])
})

test('regional spelling and vocabulary are style notes, never grammar errors', async () => {
  const usColour = (await engine.validate({ text: 'The colour is bright.', variantId: 'en-US' })).value.issues
  assert.equal(usColour.length, 1)
  assert.equal(usColour[0].kind, 'style')
  assert.equal(usColour[0].suggestion, 'color')
  const gbColor = (await engine.validate({ text: 'The color is bright.', variantId: 'en-GB' })).value.issues
  assert.equal(gbColor.length, 1)
  assert.equal(gbColor[0].kind, 'style')
  assert.equal(gbColor[0].suggestion, 'colour')
  assert.deepEqual((await engine.validate({ text: 'The color is bright.', variantId: 'en-US' })).value.issues, [])
  assert.equal((await engine.validate({ text: 'The elevator is here.', variantId: 'en-GB' })).value.issues[0]?.domain, 'register')
})

test('analysis and explanations are evidence-bound; unknown material remains uncovered', async () => {
  const analyzed = await engine.analyze({ text: 'You read the children advice.', variantId: 'en-GB' })
  assert.equal(analyzed.status, 'ready')
  assert.ok(analyzed.value.annotations.some((item) => item.lemma === 'child' && item.features?.number === 'plural'))
  const unknown = await engine.analyze({ text: 'florpt quindle', variantId: 'en-US' })
  assert.deepEqual(unknown.value.annotations, [])
  assert.deepEqual((await engine.validate({ text: 'florpt quindle', variantId: 'en-US' })).value.issues, [])
  assert.equal((await engine.explain({ text: 'She work', variantId: 'en-US', issueCode: 'EN-PRESENT-SIMPLE-AGREEMENT' })).status, 'ready')
  assert.equal((await engine.explain({ text: 'She works', variantId: 'en-US', issueCode: 'EN-PRESENT-SIMPLE-AGREEMENT' })).status, 'not-configured')
})

test('unsupported learning, translation and automatic correction remain explicitly unavailable', async () => {
  assert.deepEqual(await engine.correction.correct({ text: 'colour', variantId: 'en-US' }), { status: 'not-configured', engineId: 'en', variantId: 'en-US', capability: 'correction' })
  assert.equal((await engine.learning.prepare({ moduleId: 'm', title: 'Tenses', variantId: 'en-US' })).status, 'not-configured')
  assert.equal((await engine.translation.translate({ sourceLanguageId: 'en', sourceVariantId: 'en-US', targetLanguageId: 'en', targetVariantId: 'en-GB', text: 'hello' })).status, 'not-configured')
})
