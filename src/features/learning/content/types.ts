import type { LanguageId, RegionalVariantId, StudyLevel } from '../../languages/types.ts'

type ExerciseBase = Readonly<{ id: string; prompt: string; explanation: string; points: number }>
export type ChoiceExercise = ExerciseBase & Readonly<{ type: 'choice'; options: readonly Readonly<{ id: string; label: string }>[]; correctOptionId: string }>
export type FillExercise = ExerciseBase & Readonly<{ type: 'fill'; acceptedAnswers: readonly string[] }>
export type OrderExercise = ExerciseBase & Readonly<{ type: 'order'; items: readonly string[]; expectedOrder: readonly string[] }>
export type WrittenExercise = ExerciseBase & Readonly<{ type: 'written'; evaluation: 'engine-form'; expectedLemma: string; expectedFeatures: Readonly<Record<string, string>> }>
export type LearningExercise = ChoiceExercise | FillExercise | OrderExercise | WrittenExercise
export type LearningLesson = Readonly<{
  id: string
  languageId: LanguageId
  variantId: RegionalVariantId
  level: StudyLevel
  unitId: string
  unitTitle: string
  title: string
  objectives: readonly string[]
  introduction: string
  explanation: string
  examples: readonly Readonly<{ text: string; note: string }>[]
  exercises: readonly LearningExercise[]
  references: readonly Readonly<{ label: string; url: string }>[]
}>
export type LearningCourse = Readonly<{ id: string; languageId: LanguageId; variantId: RegionalVariantId; level: StudyLevel; title: string; description: string; unitIds: readonly string[]; lessons: readonly LearningLesson[] }>
