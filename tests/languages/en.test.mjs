import { engine } from '../../src/features/languages/engines/en/index.ts'
import { getEngineForVariant } from '../../src/features/languages/engines/registry.ts'
import { analyzeNoun, analyzePresentSimple, analyzePronoun, conjugatePresentSimple, pluralizeNoun } from '../../src/features/languages/engines/en/core/index.ts'
import test from 'node:test'
import assert from 'node:assert/strict'

test('US and UK variants share one engine and expose the same bounded core capabilities', () => {
  assert.deepEqual(engine.supportedVariants, ['en-US', 'en-GB'])
  assert.equal(getEngineForVariant('en-US'), engine)
  assert.equal(getEngineForVariant('en-GB'), engine)
  for (const variantId of engine.supportedVariants) assert.deepEqual(engine.getCapabilities(variantId), { analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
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

test('learning stays unavailable; correction works for both variants', async () => {
  const result = await engine.correction.correct({ text: 'she work here', variantId: 'en-GB' })
  assert.equal(result.status, 'ready')
  assert.equal(result.value.correctedText, 'She works here')
  assert.equal((await engine.learning.prepare({ moduleId: 'm', title: 'Tenses', variantId: 'en-US' })).status, 'not-configured')
})

test('English has six tenses with irregular verbs and a staged difficulty', async () => {
  const { conjugateEnglish, englishTenses, englishTensesForDifficulty } = await import('../../src/features/languages/englishTenses.ts')
  const { tenseSystem } = await import('../../src/features/languages/tenses.ts')
  const { availableVerbs } = await import('../../src/features/languages/conjugation.ts')
  assert.equal(englishTenses.length, 6)
  assert.deepEqual(conjugateEnglish('be', 'past'), ['was', 'were', 'was', 'were', 'were'])
  assert.deepEqual(conjugateEnglish('go', 'perfect'), ['have gone', 'have gone', 'has gone', 'have gone', 'have gone'])
  assert.equal(conjugateEnglish('study', 'past')[0], 'studied')
  assert.equal(conjugateEnglish('make', 'continuous')[2], 'is making')
  assert.equal(conjugateEnglish('buy', 'conditional')[3], 'would buy')
  assert.equal(conjugateEnglish('inventar', 'past'), undefined)
  for (const verb of availableVerbs('en')) for (const tense of englishTenses) assert.equal(conjugateEnglish(verb, tense.id).length, 5, verb + ' ' + tense.id)
  assert.deepEqual(englishTensesForDifficulty(1), ['present'])
  assert.equal(tenseSystem('en').tenses.length, 6)
})
test('the English checker fixes the typical mistakes of Spanish speakers and leaves correct text alone', async () => {
  const { correctEnglish } = await import('../../src/features/languages/engines/en/correction.ts')
  const fix = (text) => correctEnglish(text).correctedText
  assert.equal(fix('i have 25 years and he work in a bank.'), 'I am 25 years old and he works in a bank.')
  assert.equal(fix("She don't like the informations."), "She doesn't like the information.")
  assert.equal(fix("I didn't went to a university in monday."), "I didn't go to a university on Monday.")
  assert.equal(fix('It depends of you.'), 'It depends on you.')
  assert.equal(fix("I don't know nothing."), "I don't know anything.")
  assert.equal(fix('He can to speak english since two years.'), 'He can speak English for two years.')
  assert.equal(fix('She is more better than a engineer.'), 'She is better than an engineer.')
  for (const good of ['I work here and she likes an apple.', 'They have two children.', "He doesn't know what to do.", 'We went to a university in July.', 'It is an hour from here.']) assert.equal(fix(good), good)
  const hinted = correctEnglish('Actually, I want that you come.')
  assert.equal(hinted.correctedText, 'Actually, I want that you come.')
  assert.equal(hinted.suggestions.length, 2)
})
