import { normalizeGameAnswer } from '../progression.ts'
import type { GameActivity, GameAnswerStatus } from '../types.ts'

export type ActivityEvaluation = Readonly<{ status: GameAnswerStatus; feedback: string }>
export function evaluateActivity(activity: GameActivity, response: string): ActivityEvaluation {
  return normalizeGameAnswer(activity, response)
}

export function evaluateMemoryPair(activity: Extract<GameActivity, { kind: 'memory' }>, firstId: string, secondId: string): ActivityEvaluation {
  const first = firstId.match(/^(.+):(term|meaning)$/u)
  const second = secondId.match(/^(.+):(term|meaning)$/u)
  if (!first || !second || firstId === secondId) return { status: 'not-evaluable', feedback: 'Seleccioná dos tarjetas diferentes.' }
  if (!activity.pairs.some((pair) => pair.id === first[1] && pair.id === second[1] && first[2] !== second[2])) {
    return { status: 'incorrect', feedback: 'Esas dos tarjetas no forman una pareja. Probá otra combinación.' }
  }
  return { status: 'correct', feedback: activity.feedback }
}
