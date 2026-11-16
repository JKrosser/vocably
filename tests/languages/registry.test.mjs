import test from 'node:test'
import assert from 'node:assert/strict'
import { languageEngines, getEngineForVariant } from '../../src/features/languages/engines/registry.ts'

test('each language identity has its own engine and the two English locales share that engine', () => {
  const ids = ['es-AR', 'en', 'de', 'it', 'pt-BR']
  const instances = ids.map((id) => languageEngines[id])
  assert.equal(new Set(instances).size, 5)
  assert.equal(getEngineForVariant('en-US'), languageEngines.en)
  assert.equal(getEngineForVariant('en-GB'), languageEngines.en)
  assert.equal(getEngineForVariant('en-US'), getEngineForVariant('en-GB'))
})

test('only capabilities actually implemented in the current engines are enabled', () => {
  assert.deepEqual(languageEngines['es-AR'].getCapabilities('es-AR'), { analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: true })
  assert.deepEqual(languageEngines.it.getCapabilities('it-IT'), { analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: false })
  assert.deepEqual(languageEngines.en.getCapabilities('en-US'), { analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: false })
  assert.deepEqual(languageEngines.en.getCapabilities('en-GB'), { analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: false })
  assert.deepEqual(languageEngines['pt-BR'].getCapabilities('pt-BR'), { analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: false })
  for (const [languageId, variantId] of [['de', 'de-DE']]) {
    assert.deepEqual(languageEngines[languageId].getCapabilities(variantId), { analysis: false, validation: false, explanation: false, learning: false, translation: false, correction: false })
  }
})
