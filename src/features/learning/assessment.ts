import type { AnalysisOutput } from '../languages/engines/contract.ts'
import type { ExerciseAnswerStatus } from '../languages/types.ts'
import type { LearningExercise } from './content/types.ts'

export type ExerciseEvaluation = Readonly<{ status: ExerciseAnswerStatus; score: number; feedback: string }>
export type WrittenAnalyzer = (text: string) => Promise<AnalysisOutput['annotations']>
const normalize = (value: string) => value.normalize('NFC').trim().replace(/[.!?¿¡,;:]+$/gu, '').replace(/\s+/gu, ' ').toLocaleLowerCase('es-AR')
const tokens = (value: string) => [...value.matchAll(/[\p{L}\p{M}]+/gu)].map((match) => match[0]!.toLocaleLowerCase('es-AR'))
const result = (status: ExerciseAnswerStatus, exercise: LearningExercise, feedback: string): ExerciseEvaluation => ({ status, score: status === 'correct' ? exercise.points : 0, feedback })

export async function evaluateExercise(exercise: LearningExercise, response: string, analyzeWritten?: WrittenAnalyzer): Promise<ExerciseEvaluation> {
  if (!response.trim()) return result('not-evaluable', exercise, 'No hay una respuesta para evaluar.')
  if (exercise.type === 'choice') {
    if (!exercise.options.some((option) => option.id === response)) return result('not-evaluable', exercise, 'La selección no corresponde a una opción de este ejercicio.')
    return response === exercise.correctOptionId
      ? result('correct', exercise, exercise.explanation)
      : result('incorrect', exercise, exercise.explanation)
  }
  if (exercise.type === 'fill') {
    const answer = normalize(response)
    if (exercise.acceptedAnswers.some((accepted) => normalize(accepted) === answer)) return result('correct', exercise, exercise.explanation)
    return result('incorrect', exercise, exercise.explanation)
  }
  if (exercise.type === 'order') {
    const actual = response.split('\u001f').map(normalize)
    const expected = exercise.expectedOrder.map(normalize)
    return actual.length === expected.length && actual.every((part, index) => part === expected[index])
      ? result('correct', exercise, exercise.explanation)
      : result('incorrect', exercise, exercise.explanation)
  }
  if (!analyzeWritten) return result('not-evaluable', exercise, 'Este ejercicio necesita el análisis es-AR y no se pudo consultar.')
  const recognized = await analyzeWritten(response)
  if (recognized.some((annotation) => annotation.features?.treatment === 'ambiguous')) {
    return result('ambiguous', exercise, 'La forma tiene más de una lectura documentada. Esta consigna no permite decidir cuál quisiste expresar; revisá el ejemplo y probá de nuevo.')
  }
  const lexicalTokens = tokens(response)
  const matching = recognized.filter((annotation) => annotation.category === 'verb' && annotation.lemma === exercise.expectedLemma &&
    Object.entries(exercise.expectedFeatures).every(([feature, value]) => annotation.features?.[feature] === value))
  if (lexicalTokens.length === 1 && matching.length === 1) return result('correct', exercise, exercise.explanation)
  const annotationTokens = new Set(recognized.map((annotation) => normalize(annotation.value)))
  const fullyCovered = lexicalTokens.length > 0 && lexicalTokens.every((token) => annotationTokens.has(token))
  if (!fullyCovered) return result('not-evaluable', exercise, 'El motor es-AR no tiene cobertura suficiente para evaluar esta respuesta. No la marca como incorrecta; compará con el ejemplo de la lección.')
  return result('incorrect', exercise, exercise.explanation)
}

export function serializeOrderResponse(items: readonly string[]) { return items.join('\u001f') }
