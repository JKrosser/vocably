import { esArA1Lesson } from '../../learning/content/es-ar-a1.ts'
import type { LearningExercise } from '../../learning/content/types.ts'
import type { GameNode, GameZone } from '../types.ts'

function requireExercise<T extends LearningExercise['type']>(id: string, type: T): Extract<LearningExercise, { type: T }> {
  const exercise = esArA1Lesson.exercises.find((item) => item.id === id)
  if (!exercise || exercise.type !== type) throw new Error(`The reviewed lesson is missing exercise ${id} (${type}).`)
  return exercise as Extract<LearningExercise, { type: T }>
}
const definitionExercise = requireExercise('recognize-vos', 'choice')
const fillExercise = requireExercise('fill-sos', 'fill')
const orderExercise = requireExercise('order-vos-sos', 'order')

export const esArA1Zones: readonly GameZone[] = Object.freeze([
  { id: 'puerto-de-los-encuentros', title: 'Puerto de los encuentros', subtitle: 'Primeras palabras y presentaciones', theme: 'harbor', nodeIds: ['portico-del-voseo', 'plaza-de-los-encuentros', 'guardiana-de-ser'] },
  { id: 'bosque-de-las-historias', title: 'Bosque de las historias', subtitle: 'Nuevos desafíos por descubrir', theme: 'forest', nodeIds: [], contentPending: true },
])

export const esArA1GameNodes: readonly GameNode[] = Object.freeze([
  {
    id: 'portico-del-voseo', title: 'Pórtico del voseo', subtitle: 'Descubrí la palabra y ordená sus letras', zoneId: 'puerto-de-los-encuentros', levelNumber: 1,
    prerequisites: [], academicUnlockLessonId: esArA1Lesson.id,
    activities: [
      { id: 'find-vos-by-definition', kind: 'definition', prompt: 'En el voseo rioplatense, ¿qué forma usamos en estos ejemplos para dirigirnos informalmente a una persona?', expectedAnswer: definitionExercise.options.find((option) => option.id === definitionExercise.correctOptionId)!.label, knownIncorrectAnswers: definitionExercise.options.filter((option) => option.id !== definitionExercise.correctOptionId).map((option) => option.label), feedback: definitionExercise.explanation, conceptId: 'voseo-pronoun' },
      { id: 'unscramble-sos', kind: 'scramble', prompt: 'Reordená las letras para descubrir la forma de ser que acompaña a vos.', letters: [...fillExercise.acceptedAnswers[0]!].sort((a, b) => a === 'o' ? -1 : b === 'o' ? 1 : 0), expectedAnswer: fillExercise.acceptedAnswers[0]!, feedback: requireExercise('write-sos', 'written').explanation, conceptId: 'ser-present-voseo' },
    ],
    rewards: { experience: 25, coins: 5 },
  },
  {
    id: 'plaza-de-los-encuentros', title: 'Plaza de los encuentros', subtitle: 'Uní conceptos y reconstruí una presentación', zoneId: 'puerto-de-los-encuentros', levelNumber: 2,
    prerequisites: ['portico-del-voseo'], academicUnlockLessonId: esArA1Lesson.id,
    activities: [
      { id: 'memory-voseo-pairs', kind: 'memory', prompt: 'Encontrá las parejas del encuentro.', pairs: [
        { id: 'pair-vos', term: 'vos', meaning: 'Tratamiento informal de segunda persona singular en los ejemplos.' },
        { id: 'pair-sos', term: 'sos', meaning: 'Presente de ser registrado en la lección para vos.' },
      ], feedback: 'Las parejas relacionan las formas con la explicación de la lección es-AR A1.', conceptId: 'voseo-and-ser' },
      { id: 'rebuild-presentation', kind: 'sentence', prompt: 'Reconstruí la presentación que aparece en la lección.', items: [...orderExercise.items], expectedOrder: [...orderExercise.expectedOrder], feedback: orderExercise.explanation, conceptId: 'vos-sos-sentence' },
    ],
    rewards: { experience: 30, coins: 6 },
  },
  {
    id: 'guardiana-de-ser', title: 'Guardiana de ser', subtitle: 'Desafío especial · completá la presentación', zoneId: 'puerto-de-los-encuentros', levelNumber: 3, boss: true,
    prerequisites: ['plaza-de-los-encuentros'],
    activities: [{ id: 'boss-sos', kind: 'grammar', prompt: 'Completá: «¿Vos ___ de Rosario?»', acceptedAnswers: [...fillExercise.acceptedAnswers], knownIncorrectAnswers: ['eres', 'soy', 'es'], feedback: fillExercise.explanation, conceptId: 'ser-present-voseo' }],
    rewards: { experience: 45, coins: 10 },
  },
])

export function getGameNode(nodeId: string) { return esArA1GameNodes.find((node) => node.id === nodeId) }
export function getGameActivity(nodeId: string, activityId: string) { return getGameNode(nodeId)?.activities.find((activity) => activity.id === activityId) }
