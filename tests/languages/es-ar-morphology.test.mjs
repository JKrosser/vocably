import test from 'node:test'
import assert from 'node:assert/strict'
import { engine } from '../../src/features/languages/engines/es-ar/index.ts'
import { conjugateRegularVerb, findKnownNominalForm } from '../../src/features/languages/engines/es-ar/core/morphology.ts'

const variantId = 'es-AR'

test('nominal entries keep grammatical gender and singular/plural forms explicit', async () => {
  assert.deepEqual(findKnownNominalForm('casa'), { lemma: 'casa', form: 'casa', partOfSpeech: 'noun', gender: 'feminine', number: 'singular', formation: 'regular' })
  assert.deepEqual(findKnownNominalForm('casas'), { lemma: 'casa', form: 'casas', partOfSpeech: 'noun', gender: 'feminine', number: 'plural', formation: 'regular' })
  assert.deepEqual(findKnownNominalForm('PAPELES'), { lemma: 'papel', form: 'papeles', partOfSpeech: 'noun', gender: 'masculine', number: 'plural', formation: 'regular' })
  assert.equal(findKnownNominalForm('cas'), undefined)
  assert.equal(findKnownNominalForm('árboles'), undefined)

  const analysis = await engine.analyze({ text: 'Casa, casas, papel, papeles.', variantId })
  assert.deepEqual(analysis.value.annotations.filter(({ category }) => category === 'noun').map(({ value, lemma, features }) => ({ value, lemma, ...features })), [
    { value: 'Casa', lemma: 'casa', gender: 'feminine', number: 'singular', formation: 'regular' },
    { value: 'casas', lemma: 'casa', gender: 'feminine', number: 'plural', formation: 'regular' },
    { value: 'papel', lemma: 'papel', gender: 'masculine', number: 'singular', formation: 'regular' },
    { value: 'papeles', lemma: 'papel', gender: 'masculine', number: 'plural', formation: 'regular' },
  ])
})

test('documented nominal exception records régimen to regímenes without an inferred rule', () => {
  assert.deepEqual(findKnownNominalForm('regímenes'), { lemma: 'régimen', form: 'regímenes', partOfSpeech: 'noun', gender: 'masculine', number: 'plural', formation: 'lexical-exception' })
  assert.equal(findKnownNominalForm('régimenes'), undefined)
})

test('regular present indicative generation distinguishes voseo and tuteo by conjugation class', async () => {
  const cases = [
    { lemma: 'cantar', voseo: 'cantás', tuteo: 'cantas' },
    { lemma: 'comer', voseo: 'comés', tuteo: 'comes' },
    { lemma: 'vivir', voseo: 'vivís', tuteo: 'vives' },
  ]
  for (const { lemma, voseo, tuteo } of cases) {
    const common = { lemma, person: 2, number: 'singular', mood: 'indicative', tense: 'present' }
    assert.equal(conjugateRegularVerb({ ...common, treatment: 'voseo' }), voseo)
    assert.equal(conjugateRegularVerb({ ...common, treatment: 'tuteo' }), tuteo)
    assert.equal(conjugateRegularVerb(common), undefined)
  }
  assert.equal(conjugateRegularVerb({ lemma: 'cantar', person: 1, number: 'plural', mood: 'indicative', tense: 'present' }), 'cantamos')
  assert.equal(conjugateRegularVerb({ lemma: 'cantar', person: 3, number: 'plural', mood: 'indicative', tense: 'present' }), 'cantan')

  const analysis = await engine.analyze({ text: 'Vos cantás y tú cantas; vos comés y tú comes; vos vivís y tú vives.', variantId })
  const secondPerson = analysis.value.annotations.filter(({ category, features }) => category === 'verb' && features?.person === '2')
  assert.deepEqual(secondPerson.map(({ value, features }) => [value.toLocaleLowerCase('es-AR'), features?.treatment]), [
    ['cantás', 'voseo'], ['cantas', 'tuteo'], ['comés', 'voseo'], ['comes', 'tuteo'], ['vivís', 'voseo'], ['vives', 'tuteo'],
  ])
})

test('regular morphology refuses unregistered lemmas and unimplemented feature cells', () => {
  assert.equal(conjugateRegularVerb({ lemma: 'hablar', person: 2, number: 'singular', mood: 'indicative', tense: 'present', treatment: 'voseo' }), undefined)
  assert.equal(conjugateRegularVerb({ lemma: 'cantar', person: 2, number: 'singular', mood: 'subjunctive', tense: 'present', treatment: 'voseo' }), undefined)
  assert.equal(conjugateRegularVerb({ lemma: 'cantar', person: 2, number: 'singular', mood: 'indicative', tense: 'preterite', treatment: 'voseo' }), undefined)
})

test('irregular voseo forms remain explicit lexical exceptions, not regular-class output', () => {
  const analysis = engine.analyze({ text: 'Sos, podés.', variantId })
  return analysis.then(({ value }) => {
    const verbs = value.annotations.filter(({ category }) => category === 'verb')
    assert.deepEqual(verbs.map(({ value: form, lemma }) => ({ form, lemma })), [{ form: 'Sos', lemma: 'ser' }, { form: 'podés', lemma: 'poder' }])
    assert.equal(conjugateRegularVerb({ lemma: 'ser', person: 2, number: 'singular', mood: 'indicative', tense: 'present', treatment: 'voseo' }), undefined)
    assert.equal(conjugateRegularVerb({ lemma: 'poder', person: 2, number: 'singular', mood: 'indicative', tense: 'present', treatment: 'voseo' }), undefined)
  })
})
