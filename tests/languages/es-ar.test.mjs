import test from 'node:test'
import assert from 'node:assert/strict'
import { engine } from '../../src/features/languages/engines/es-ar/index.ts'

const variantId = 'es-AR'
const validate = async (text) => (await engine.validate({ text, variantId })).value.issues

test('es-AR advertises only the implemented deterministic capabilities', () => {
  assert.deepEqual(engine.getCapabilities(variantId), { analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: true })
  assert.deepEqual(engine.supportedVariants, ['es-AR'])
})

test('analysis identifies documented rioplatense pronoun and verb forms', async () => {
  const result = await engine.analyze({ text: 'Vos comés y sos de acá.', variantId })
  assert.equal(result.status, 'ready')
  assert.deepEqual(result.value.annotations.map(({ value, lemma, category, features }) => ({ value, lemma, category, treatment: features?.treatment })), [
    { value: 'Vos', lemma: 'vos', category: 'pronoun', treatment: undefined },
    { value: 'comés', lemma: 'comer', category: 'verb', treatment: 'voseo' },
    { value: 'sos', lemma: 'ser', category: 'verb', treatment: 'voseo' },
  ])
})

test('out-of-inventory text stays unclassified; an empty result is not a correctness judgment', async () => {
  const text = 'El murciélago voló.'
  const analysis = await engine.analyze({ text, variantId })
  assert.deepEqual(analysis.value.annotations, [])
  assert.deepEqual(await validate(text), [])
})

test('documented Argentine voseo constructions and subjunctive alternatives are not flagged', async () => {
  for (const text of ['Vos no podés venir.', 'Vos llegás temprano.', 'Vos llamás mañana.', 'Que vos cantés.', 'Que vos cantes.']) {
    assert.deepEqual(await validate(text), [], text)
  }
  const analysis = await engine.analyze({ text: 'Vos no podés venir; vos llegás temprano.', variantId })
  assert.deepEqual(analysis.value.annotations.filter(({ category }) => category === 'construction').map(({ features }) => features?.pattern), ['pronominal-and-verbal', 'pronominal-and-verbal'])
})

test('paired direct question and exclamation marks pass; missing marks are errors', async () => {
  assert.deepEqual(await validate('¿Cómo estás? ¡Qué bueno!'), [])
  assert.deepEqual((await validate('Cómo estás?')).map(({ code, kind }) => ({ code, kind })), [{ code: 'ESAR-ORTHO-MISSING-OPEN-QUESTION', kind: 'error' }])
  assert.deepEqual((await validate('Qué bueno!')).map(({ code, kind }) => ({ code, kind })), [{ code: 'ESAR-ORTHO-MISSING-OPEN-EXCLAMATION', kind: 'error' }])
  assert.deepEqual((await validate('¿Cómo estás')).map(({ code, kind }) => ({ code, kind })), [{ code: 'ESAR-ORTHO-MISSING-CLOSE', kind: 'error' }])
  assert.deepEqual((await validate('¡Qué bueno')).map(({ code, kind }) => ({ code, kind })), [{ code: 'ESAR-ORTHO-MISSING-CLOSE', kind: 'error' }])
  assert.deepEqual(await validate('¿¡Entró!? ¡¡¡Olé!!!'), [])
  assert.deepEqual(await validate('¡¿Entró?!'), [])
  assert.deepEqual(await validate('No sé (?) y me sorprendió (!).'), [])
  assert.deepEqual((await validate('¿Qué pasó!')).map(({ code }) => code), ['ESAR-ORTHO-UNPAIRED-SIGNS'])
})

test('the source-marked spelling sós is an error, unlike valid vos forms', async () => {
  const issues = await validate('Vos sós muy amable; vos sos muy amable.')
  assert.equal(issues.length, 1)
  assert.equal(issues[0].code, 'ESAR-VOSEO-SOS-ACCENT')
  assert.equal(issues[0].kind, 'error')
  assert.equal(issues[0].suggestion, 'sos')
})

test('documented but dispreferred preterite forms are naturalness notes, not grammar errors', async () => {
  const issues = await validate('Ayer cantastes, comistes y vivistes.')
  assert.deepEqual(issues.map(({ kind, suggestion }) => ({ kind, suggestion })), [
    { kind: 'naturalness', suggestion: 'cantaste' },
    { kind: 'naturalness', suggestion: 'comiste' },
    { kind: 'naturalness', suggestion: 'viviste' },
  ])
})

test('comís is a regional/register note rather than a general grammar error', async () => {
  const issues = await validate('En esta frase comís mucho.')
  assert.equal(issues.length, 1)
  assert.equal(issues[0].kind, 'style')
  assert.equal(issues[0].suggestion, 'comés')
})

test('correction changes only an unambiguous error and preserves style choices', async () => {
  const result = await engine.correction.correct({ text: 'Vos sós; ayer comistes.', variantId })
  assert.equal(result.status, 'ready')
  assert.equal(result.value.correctedText, 'Vos sos; ayer comistes.')
  assert.deepEqual(result.value.changes.map(({ replacement }) => replacement), ['sos'])
})

test('automatic correction preserves capitalization and skips quoted metalinguistic terms', async () => {
  const result = await engine.correction.correct({ text: 'Sós, SÓS y «sós»; también se escribe "sós".', variantId })
  assert.equal(result.value.correctedText, 'Sos, SOS y «sós»; también se escribe "sós".')
  assert.equal(result.value.changes.length, 2)
})

test('viví is annotated as ambiguous between documented imperative and preterite', async () => {
  const result = await engine.analyze({ text: 'Viví acá.', variantId })
  const annotation = result.value.annotations.find(({ value }) => value === 'Viví')
  assert.equal(annotation?.features?.mood, 'imperative-or-preterite')
  assert.equal(annotation?.features?.person, 'context-dependent')
})

test('known issue explanations are deterministic; unknown codes remain unconfigured', async () => {
  const known = await engine.explain({ text: 'sós', issueCode: 'ESAR-VOSEO-SOS-ACCENT', variantId })
  assert.equal(known.status, 'ready')
  assert.match(known.value.explanation, /«sos»/)
  const unknown = await engine.explain({ text: 'x', issueCode: 'UNKNOWN', variantId })
  assert.deepEqual(unknown, { status: 'not-configured', engineId: 'es-AR', variantId, capability: 'explanation' })
  const absent = await engine.explain({ text: 'sos', issueCode: 'ESAR-VOSEO-SOS-ACCENT', variantId })
  assert.deepEqual(absent, { status: 'not-configured', engineId: 'es-AR', variantId, capability: 'explanation' })
})

test('learning and translation remain unconfigured', async () => {
  assert.deepEqual(await engine.learning.prepare({ moduleId: 'm1', title: 'Module', variantId }), { status: 'not-configured', engineId: 'es-AR', variantId, capability: 'learning' })
  assert.deepEqual(await engine.translation.translate({ sourceLanguageId: 'en', sourceVariantId: 'en-US', targetLanguageId: 'es-AR', targetVariantId: variantId, text: 'hello' }), { status: 'not-configured', engineId: 'es-AR', variantId, capability: 'translation' })
})

test('the engine rejects variants outside es-AR', async () => {
  assert.throws(() => engine.validate({ text: 'test', variantId: 'en-US' }), /not supported/)
})
