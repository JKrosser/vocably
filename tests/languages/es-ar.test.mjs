import { engine } from '../../src/features/languages/engines/es-ar/index.ts'
import { assertUnconfiguredEngineContract } from './assertEngineContract.mjs'
assertUnconfiguredEngineContract(engine, 'es-AR', ['es-AR'])
