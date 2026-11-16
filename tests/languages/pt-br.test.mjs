import { engine } from '../../src/features/languages/engines/pt-br/index.ts'
import { assertUnconfiguredEngineContract } from './assertEngineContract.mjs'
assertUnconfiguredEngineContract(engine, 'pt-BR', ['pt-BR'])
