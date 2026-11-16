import { engine } from '../../src/features/languages/engines/it/index.ts'
import { assertUnconfiguredEngineContract } from './assertEngineContract.mjs'
assertUnconfiguredEngineContract(engine, 'it', ['it-IT'])
