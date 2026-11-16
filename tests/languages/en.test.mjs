import { engine } from '../../src/features/languages/engines/en/index.ts'
import { getEngineForVariant } from '../../src/features/languages/engines/registry.ts'
import { assertUnconfiguredEngineContract } from './assertEngineContract.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
assertUnconfiguredEngineContract(engine, 'en', ['en-US', 'en-GB'])
test('en-US and en-GB resolve to the same English engine instance', () => {
  assert.equal(getEngineForVariant('en-US'), engine)
  assert.equal(getEngineForVariant('en-GB'), engine)
  assert.equal(getEngineForVariant('en-US'), getEngineForVariant('en-GB'))
})
