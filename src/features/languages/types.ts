export type ViewId = 'dashboard' | 'learning' | 'translator' | 'corrector' | 'library'
export type LanguageId = 'es-AR' | 'en' | 'de' | 'it' | 'pt-BR'
export type RegionalVariantId = 'es-AR' | 'en-US' | 'en-GB' | 'de-DE' | 'it-IT' | 'pt-BR'

export type LearningActivity = { id: string; title: string; content: string }
export type LearningModule = { id: string; languageId: LanguageId; title: string; createdAt: string }
export type LibraryResource = { id: string; languageId: LanguageId; title: string; url: string; createdAt: string }
export type StudyLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
export type ExerciseAnswerStatus = 'correct' | 'incorrect' | 'ambiguous' | 'not-evaluable'
export type ExerciseAnswer = { id: string; exerciseId: string; response: string; status: ExerciseAnswerStatus; score: number; feedback: string; answeredAt: string }
export type LearningSession = {
  id: string
  courseId: string
  lessonId: string
  languageId: LanguageId
  variantId: RegionalVariantId
  level: StudyLevel
  mode: 'full' | 'review'
  exerciseIds: string[]
  currentExerciseIndex: number
  status: 'in-progress' | 'completed'
  draftResponse?: string
  answers: ExerciseAnswer[]
  startedAt: string
  updatedAt: string
  completedAt?: string
  earnedScore?: number
  evaluableScore?: number
  unresolvedCount?: number
}
export type LanguageWorkspace = { id: LanguageId; variantId: RegionalVariantId; studyLevel: StudyLevel; alias?: string; previousLocale?: string; modules: LearningModule[]; resources: LibraryResource[]; learningSessions: LearningSession[] }
export type AppData = { activeLanguageId: LanguageId; workspaces: LanguageWorkspace[] }
