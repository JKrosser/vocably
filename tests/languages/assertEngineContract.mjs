import test from 'node:test'
import assert from 'node:assert/strict'
export function assertUnconfiguredEngineContract(engine, expectedId, variants) {
  test(`${expectedId}: identity and regional variants are isolated`, () => {
    assert.equal(engine.languageId, expectedId)
    assert.deepEqual(engine.supportedVariants, variants)
  })
  for (const variantId of variants) {
    test(`${variantId}: capabilities and linguistic operations stay explicitly unconfigured`, async () => {
      assert.deepEqual(engine.getCapabilities(variantId), { analysis: false, validation: false, explanation: false, learning: false, translation: false, correction: false })
      assert.deepEqual(await engine.analyze({ text: 'sample', variantId }), { status: 'not-configured', engineId: expectedId, variantId, capability: 'analysis' })
      assert.deepEqual(await engine.validate({ text: 'sample', variantId }), { status: 'not-configured', engineId: expectedId, variantId, capability: 'validation' })
      assert.deepEqual(await engine.explain({ text: 'sample', issueCode: 'placeholder', variantId }), { status: 'not-configured', engineId: expectedId, variantId, capability: 'explanation' })
      assert.deepEqual(await engine.learning.prepare({ moduleId: 'module-test', title: 'Test module', variantId }), { status: 'not-configured', engineId: expectedId, variantId, capability: 'learning' })
      assert.deepEqual(await engine.translation.translate({ sourceLanguageId: 'en', sourceVariantId: 'en-US', targetLanguageId: expectedId, targetVariantId: variantId, text: 'sample' }), { status: 'not-configured', engineId: expectedId, variantId, capability: 'translation' })
      assert.deepEqual(await engine.correction.correct({ text: 'sample', variantId }), { status: 'not-configured', engineId: expectedId, variantId, capability: 'correction' })
    })
  }
}
