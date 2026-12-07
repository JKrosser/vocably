export type { GameAnswer, GameAnswerStatus, GameProgress, GameSession } from '../languages/types.ts'
export type { CharacterCosmetics, GameCharacterId, VocabularyAnswerStatus, VocabularyGameMode, VocabularyGameProgress, VocabularyRun } from '../languages/types.ts'
export type GameActivity =
  | Readonly<{ id: string; kind: 'definition'; prompt: string; expectedAnswer: string; knownIncorrectAnswers: readonly string[]; feedback: string; conceptId: string }>
  | Readonly<{ id: string; kind: 'scramble'; prompt: string; letters: readonly string[]; expectedAnswer: string; feedback: string; conceptId: string }>
  | Readonly<{ id: string; kind: 'memory'; prompt: string; pairs: readonly Readonly<{ id: string; term: string; meaning: string }>[]; feedback: string; conceptId: string }>
  | Readonly<{ id: string; kind: 'sentence'; prompt: string; items: readonly string[]; expectedOrder: readonly string[]; feedback: string; conceptId: string }>
  | Readonly<{ id: string; kind: 'grammar'; prompt: string; acceptedAnswers: readonly string[]; knownIncorrectAnswers: readonly string[]; feedback: string; conceptId: string }>
export type GameNode = Readonly<{
  id: string; title: string; subtitle: string; zoneId: string; levelNumber: number; boss?: boolean
  prerequisites: readonly string[]; academicUnlockLessonId?: string; activities: readonly GameActivity[]
  rewards: Readonly<{ experience: number; coins: number }>
}>
export type GameZone = Readonly<{ id: string; title: string; subtitle: string; theme: 'harbor' | 'forest'; nodeIds: readonly string[]; contentPending?: boolean }>
