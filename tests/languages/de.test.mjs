import { engine } from '../../src/features/languages/engines/de/index.ts'
import { assertUnconfiguredEngineContract } from './assertEngineContract.mjs'
assertUnconfiguredEngineContract(engine, 'de', ['de-DE'])
