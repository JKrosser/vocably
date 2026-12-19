export type ViewId = 'dashboard' | 'adventure' | 'words' | 'learning' | 'tense-lab' | 'article-lab' | 'translator' | 'corrector' | 'library'
export type LanguageId = 'es-AR' | 'en' | 'de' | 'it' | 'pt-BR' | 'fr'
export type RegionalVariantId = 'es-AR' | 'en-US' | 'en-GB' | 'de-DE' | 'it-IT' | 'pt-BR' | 'fr-FR'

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
export type GameAnswerStatus = 'correct' | 'incorrect' | 'ambiguous' | 'not-evaluable'
export type GameAnswer = { id: string; activityId: string; response: string; status: GameAnswerStatus; attempt: number; feedback: string; answeredAt: string }
export type GameCharacterId = 'traveler' | 'mage' | 'merchant' | 'medic'
/** Piezas puestas, por id del ropero de Vira (wardrobe.tsx). */
export type CharacterCosmetics = { head: string; outfit: string; accessory: string }
export type VocabularyGameMode = 'immersion' | 'meaning' | 'synonym' | 'antonym' | 'complete' | 'scramble' | 'memory' | 'intruder' | 'order' | 'grammar' | 'listening' | 'conjugation' | 'conversation'
export type VocabularyAnswerStatus = 'correct' | 'incorrect' | 'ambiguous' | 'not-evaluable'
export type VocabularyRun = {
  id: string; languageId: LanguageId; variantId: RegionalVariantId; kind: 'board' | 'practice'; status: 'in-progress' | 'completed' | 'failed'
  level: number | null; mode: VocabularyGameMode; difficulty: number; questionIds: string[]; questionIndex: number
  answers: { itemId: string; status: VocabularyAnswerStatus; response: string; answeredAt: string }[]
  correct: number; incorrect: number; lives: number; maxLives: number; perkUsed: boolean; medicShield: boolean
  matchedPairs: string[]; draft: string[]; startedAt: string; updatedAt: string; completedAt?: string
  accuracy?: number; passed?: boolean; stars?: number
}
export type VocabularyGameProgress = {
  languageId: LanguageId; highestCompletedLevel: number; completedLevels: number[]; bestStarsByLevel: Record<string, number>
  rewardedLevels: number[]; experience: number; coins: number; stars: number
  currentStreak: number; longestStreak: number; lastActiveDay?: string
  totalCorrect: number; totalIncorrect: number; recordedActivityIds: string[]; knownWordIds: string[]; savedWordIds: string[]
  selectedCharacterId: GameCharacterId; cosmetics: CharacterCosmetics; skillClaimedLevels: number[]; translationTargetLanguageId: LanguageId
  /** Libreta de Vira: palabras guardadas con la habilidad «Libreta» para repasarlas después. */
  reviewWordIds: string[]
  /** Objetos comprados en la tienda de Vira. */
  ownedCosmetics: string[]
  activeRun?: VocabularyRun; soundEnabled: boolean; musicEnabled: boolean
}
export type GameSession = {
  id: string; nodeId: string; languageId: LanguageId; variantId: RegionalVariantId; level: StudyLevel
  status: 'in-progress' | 'completed' | 'failed'; activityIndex: number; lives: number; maxLives: number
  shieldUsed: boolean; matchedPairIds: string[]; draftResponse?: string; draftSelectionId?: string
  answers: GameAnswer[]; firstTryCorrect: number; startedAt: string; updatedAt: string; completedAt?: string; stars?: number; accuracy?: number
}
export type GameProgress = {
  sessions: GameSession[]; completedNodeIds: string[]; bestStarsByNode: Record<string, number>; rewardClaimedNodeIds: string[]
  academicCompletedLessonIds: string[]; academicRewardedLessonIds: string[]; experience: number; coins: number
  lastActiveDay?: string; currentStreak: number; longestStreak: number; totalCorrect: number; totalIncorrect: number; performanceRecordedActivityIds: string[]; soundEnabled: boolean
  vocabulary: VocabularyGameProgress
}
export type LanguageWorkspace = { id: LanguageId; variantId: RegionalVariantId; studyLevel: StudyLevel; alias?: string; previousLocale?: string; modules: LearningModule[]; resources: LibraryResource[]; learningSessions: LearningSession[]; gameProgress: GameProgress }
export type AppData = { activeLanguageId: LanguageId; workspaces: LanguageWorkspace[] }
