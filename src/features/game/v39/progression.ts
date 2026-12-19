import { isVariantForLanguage } from '../../languages/catalog.ts'
import { EXTRA_COINS, itemById, normalizeLook, perksOf, skillOf, STARTER_LOOK } from './wardrobe.ts'
import type { LanguageId, RegionalVariantId, VocabularyAnswerStatus, VocabularyGameMode, VocabularyGameProgress, VocabularyRun } from '../../languages/types.ts'

export const V39_LEVEL_COUNT = 48
export const V39_LEVEL_MODES: readonly VocabularyGameMode[] = ['immersion', 'meaning', 'complete', 'synonym', 'memory', 'antonym', 'intruder', 'order', 'grammar', 'listening', 'scramble', 'meaning', 'conjugation']
export const createVocabularyProgress = (languageId: LanguageId): VocabularyGameProgress => ({
  languageId, highestCompletedLevel: 0, completedLevels: [], bestStarsByLevel: {}, rewardedLevels: [],
  experience: 0, coins: 0, stars: 0, currentStreak: 0, longestStreak: 0, totalCorrect: 0, totalIncorrect: 0,
  recordedActivityIds: [], knownWordIds: [], savedWordIds: [], selectedCharacterId: 'traveler', cosmetics: { ...STARTER_LOOK }, skillClaimedLevels: [], reviewWordIds: [], ownedCosmetics: [], translationTargetLanguageId: languageId === 'es-AR' ? 'en' : 'es-AR', soundEnabled: false, musicEnabled: false,
})

const record = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value))
const nonNegative = (value: unknown, fallback = 0) => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback
const stringIds = (value: unknown, limit = 20_000): string[] => Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === 'string').slice(0, limit))] : []
const integerIds = (value: unknown, max: number): number[] => Array.isArray(value) ? [...new Set(value.filter((item): item is number => typeof item === 'number' && Number.isInteger(item) && item >= 1 && item <= max))] : []
const modes: readonly VocabularyGameMode[] = ['immersion', 'meaning', 'synonym', 'antonym', 'complete', 'scramble', 'memory', 'intruder', 'order', 'grammar', 'listening', 'conjugation', 'conversation']
const answerStatuses: readonly VocabularyAnswerStatus[] = ['correct', 'incorrect', 'ambiguous', 'not-evaluable']

function normalizeRun(value: unknown, languageId: LanguageId): VocabularyRun | undefined {
  if (!record(value) || value.languageId !== languageId || typeof value.id !== 'string' || !['board', 'practice'].includes(String(value.kind)) ||
    !['in-progress', 'completed', 'failed'].includes(String(value.status)) || !modes.includes(value.mode as VocabularyGameMode) ||
    !isVariantForLanguage(value.variantId, languageId) || !Array.isArray(value.questionIds)) return undefined
  const questionIds = stringIds(value.questionIds, 100)
  if (!questionIds.length) return undefined
  const answers = Array.isArray(value.answers) ? value.answers.flatMap((answer) => {
    if (!record(answer) || typeof answer.itemId !== 'string' || typeof answer.response !== 'string' || typeof answer.answeredAt !== 'string' ||
      !answerStatuses.includes(answer.status as VocabularyAnswerStatus)) return []
    return [{ itemId: answer.itemId, response: answer.response.slice(0, 500), status: answer.status as VocabularyAnswerStatus, answeredAt: answer.answeredAt }]
  }).slice(-500) : []
  return {
    id: value.id, languageId, variantId: value.variantId, kind: value.kind as VocabularyRun['kind'], status: value.status as VocabularyRun['status'],
    level: value.kind === 'board' && typeof value.level === 'number' ? Math.max(1, Math.min(V39_LEVEL_COUNT, Math.floor(value.level))) : null,
    mode: value.mode as VocabularyGameMode, difficulty: Math.max(1, Math.min(5, nonNegative(value.difficulty, 1))),
    questionIds, questionIndex: Math.min(questionIds.length - 1, nonNegative(value.questionIndex)),
    answers, correct: nonNegative(value.correct), incorrect: nonNegative(value.incorrect),
    lives: Math.max(0, Math.min(5, nonNegative(value.lives, 3))), maxLives: Math.min(5, Math.max(1, nonNegative(value.maxLives, 3))),
    perkUsed: value.perkUsed === true, medicShield: value.medicShield === true, matchedPairs: stringIds(value.matchedPairs, 20),
    draft: Array.isArray(value.draft) ? value.draft.filter((entry): entry is string => typeof entry === 'string').slice(0, 40) : [],
    startedAt: typeof value.startedAt === 'string' ? value.startedAt : new Date(0).toISOString(),
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : new Date(0).toISOString(),
    ...(typeof value.completedAt === 'string' ? { completedAt: value.completedAt } : {}),
    ...(typeof value.accuracy === 'number' && Number.isFinite(value.accuracy) ? { accuracy: Math.max(0, Math.min(1, value.accuracy)) } : {}),
    ...(typeof value.passed === 'boolean' ? { passed: value.passed } : {}),
    ...(typeof value.stars === 'number' ? { stars: Math.max(0, Math.min(3, Math.floor(value.stars))) } : {}),
  }
}

export function normalizeVocabularyProgress(value: unknown, languageId: LanguageId): VocabularyGameProgress {
  const empty = createVocabularyProgress(languageId)
  if (!record(value) || value.languageId !== languageId) return empty
  // La habilidad la da el accesorio puesto.
  const look = normalizeLook(value.cosmetics)
  const character = skillOf(look)
  const stars = record(value.bestStarsByLevel) ? Object.fromEntries(Object.entries(value.bestStarsByLevel)
    .filter(([level, count]) => Number(level) >= 1 && Number(level) <= V39_LEVEL_COUNT && typeof count === 'number')
    .map(([level, count]) => [level, Math.max(0, Math.min(3, Math.floor(count as number)))])) : {}
  const session = normalizeRun(value.activeRun, languageId)
  return {
    ...empty, selectedCharacterId: character, cosmetics: look,
    highestCompletedLevel: Math.min(V39_LEVEL_COUNT, nonNegative(value.highestCompletedLevel)),
    completedLevels: integerIds(value.completedLevels, V39_LEVEL_COUNT), bestStarsByLevel: stars,
    rewardedLevels: integerIds(value.rewardedLevels, V39_LEVEL_COUNT),
    experience: nonNegative(value.experience), coins: nonNegative(value.coins), stars: nonNegative(value.stars),
    currentStreak: nonNegative(value.currentStreak), longestStreak: nonNegative(value.longestStreak),
    ...(typeof value.lastActiveDay === 'string' ? { lastActiveDay: value.lastActiveDay } : {}),
    totalCorrect: nonNegative(value.totalCorrect), totalIncorrect: nonNegative(value.totalIncorrect),
    recordedActivityIds: stringIds(value.recordedActivityIds), knownWordIds: stringIds(value.knownWordIds), savedWordIds: stringIds(value.savedWordIds),
    skillClaimedLevels: integerIds(value.skillClaimedLevels, V39_LEVEL_COUNT), reviewWordIds: stringIds(value.reviewWordIds, REVIEW_LIMIT), ownedCosmetics: stringIds(value.ownedCosmetics, 100).filter((id) => itemById(id)?.price !== undefined),
    translationTargetLanguageId: ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr'].includes(String(value.translationTargetLanguageId)) && value.translationTargetLanguageId !== languageId ? value.translationTargetLanguageId as LanguageId : empty.translationTargetLanguageId,
    ...(session ? { activeRun: session } : {}),
    soundEnabled: value.soundEnabled === true, musicEnabled: value.musicEnabled === true,
  }
}

export function startVocabularyRun(input: Readonly<{
  id: string; languageId: LanguageId; variantId: RegionalVariantId; kind: 'board' | 'practice'; level: number | null
  mode: VocabularyGameMode; difficulty: number; questionIds: readonly string[]; now: string
  /** Vidas extra por la ropa puesta (perk «extra-life»). */
  bonusLives?: number
}>, existing?: VocabularyRun): VocabularyRun {
  if (existing?.status === 'in-progress' && existing.languageId === input.languageId) return existing
  const maxLives = Math.min(5, (input.mode === 'memory' ? 5 : 3) + Math.max(0, input.bonusLives ?? 0))
  return {
    id: input.id, languageId: input.languageId, variantId: input.variantId, kind: input.kind, status: 'in-progress',
    level: input.kind === 'board' ? input.level : null, mode: input.mode, difficulty: input.difficulty,
    questionIds: [...input.questionIds], questionIndex: 0, answers: [], correct: 0, incorrect: 0, lives: maxLives, maxLives,
    perkUsed: false, medicShield: false, matchedPairs: [], draft: [], startedAt: input.now, updatedAt: input.now,
  }
}

export function answerVocabularyQuestion(run: VocabularyRun, response: string, status: VocabularyAnswerStatus, now: string): VocabularyRun {
  if (run.status !== 'in-progress' || run.questionIndex >= run.questionIds.length) return run
  const itemId = run.questionIds[run.questionIndex]
  if (run.answers.some((answer) => answer.itemId === itemId && answer.status === 'correct')) return run
  const incorrect = status === 'incorrect'
  const shield = incorrect && run.medicShield
  return {
    ...run, answers: [...run.answers, { itemId, status, response, answeredAt: now }],
    correct: run.correct + (status === 'correct' ? 1 : 0), incorrect: run.incorrect + (incorrect ? 1 : 0),
    lives: incorrect && !shield ? Math.max(0, run.lives - 1) : run.lives,
    medicShield: shield ? false : run.medicShield, updatedAt: now, draft: [],
  }
}

export function advanceVocabularyQuestion(run: VocabularyRun, now: string): VocabularyRun {
  if (run.status !== 'in-progress' || run.lives <= 0) return run
  // Se avanza tras acertar o tras un error ya revelado; en Memoria un par equivocado no cierra la pregunta.
  const answered = run.answers.some((answer) => answer.itemId === run.questionIds[run.questionIndex]
    && (answer.status === 'correct' || (answer.status === 'incorrect' && !answer.response.startsWith('memory-mismatch:'))))
  if (!answered) return run
  if (run.questionIndex + 1 >= run.questionIds.length) return { ...run, updatedAt: now }
  return { ...run, questionIndex: run.questionIndex + 1, matchedPairs: [], draft: [], updatedAt: now }
}

export function recordVocabularyActivity(progress: VocabularyGameProgress, mode: VocabularyGameMode, itemId: string, status: VocabularyAnswerStatus): VocabularyGameProgress {
  if (status !== 'correct' && status !== 'incorrect') return progress
  const key = mode + ':' + itemId
  if (progress.recordedActivityIds.includes(key)) return progress
  return {
    ...progress, recordedActivityIds: [...progress.recordedActivityIds, key],
    totalCorrect: progress.totalCorrect + (status === 'correct' ? 1 : 0),
    totalIncorrect: progress.totalIncorrect + (status === 'incorrect' ? 1 : 0),
    knownWordIds: status === 'correct' && !itemId.startsWith('conv:') && !progress.knownWordIds.includes(itemId) ? [...progress.knownWordIds, itemId] : progress.knownWordIds,
  }
}

function updateStreak(progress: VocabularyGameProgress, day: string) {
  if (progress.lastActiveDay === day) return progress
  const previous = Date.parse((progress.lastActiveDay ?? '') + 'T00:00:00Z'), current = Date.parse(day + 'T00:00:00Z')
  const consecutive = Number.isFinite(previous) && Number.isFinite(current) && Math.round((current - previous) / 86_400_000) === 1
  const currentStreak = consecutive ? progress.currentStreak + 1 : 1
  return { ...progress, lastActiveDay: day, currentStreak, longestStreak: Math.max(progress.longestStreak, currentStreak) }
}

/** Monedas por ganar un nivel por primera vez: 20, o 25 con un sombrero que da «extra-coins». */
export function levelCoins(progress: Pick<VocabularyGameProgress, 'cosmetics'>): number { return 20 + (perksOf(progress.cosmetics).has('extra-coins') ? EXTRA_COINS : 0) }
/** Vidas extra que da la ropa puesta. */
export function bonusLives(progress: Pick<VocabularyGameProgress, 'cosmetics'>): number { return perksOf(progress.cosmetics).has('extra-life') ? 1 : 0 }

export function finishVocabularyRun(progress: VocabularyGameProgress, run: VocabularyRun, options: Readonly<{ now: string; day: string }>): Readonly<{ progress: VocabularyGameProgress; run: VocabularyRun }> {
  if (run.status !== 'in-progress') return { progress, run }
  const denominator = run.correct + run.incorrect
  const accuracy = denominator ? run.correct / denominator : 0
  const threshold = run.level === null ? 1 : run.level <= 18 ? 0.8 : run.level <= 30 ? 0.83 : run.level <= 40 ? 0.86 : 0.875
  const passed = run.kind === 'board' && run.level !== null && run.lives > 0 && run.correct >= Math.ceil(run.questionIds.length * threshold)
  const completed: VocabularyRun = { ...run, status: passed || run.kind === 'practice' ? 'completed' : 'failed', passed: run.kind === 'practice' || passed, accuracy, stars: passed ? run.level! % 6 === 0 ? 3 : 1 : 0, completedAt: options.now, updatedAt: options.now }
  if (run.kind !== 'board' || run.level === null || !passed) return { progress: { ...progress, activeRun: completed }, run: completed }
  const level = run.level, bestStarsByLevel = { ...progress.bestStarsByLevel, [String(level)]: Math.max(progress.bestStarsByLevel[String(level)] ?? 0, completed.stars ?? 0) }
  const base = {
    ...progress, bestStarsByLevel,
    completedLevels: progress.completedLevels.includes(level) ? progress.completedLevels : [...progress.completedLevels, level].sort((a, b) => a - b),
    highestCompletedLevel: Math.max(progress.highestCompletedLevel, level), activeRun: completed,
  }
  if (progress.rewardedLevels.includes(level)) return { progress: base, run: completed }
  return {
    progress: updateStreak({ ...base, rewardedLevels: [...progress.rewardedLevels, level], experience: progress.experience + 20, coins: progress.coins + levelCoins(progress), stars: progress.stars + (level % 6 === 0 ? 3 : 1) }, options.day),
    run: completed,
  }
}

/** Cuántas palabras entran en la Libreta de Vira; al llenarse, sale la más vieja. */
export const REVIEW_LIMIT = 40

/**
 * Habilidades (una por partida):
 * - traveler «Primera letra»: muestra la primera letra y la longitud de la respuesta.
 * - mage «Eco»: se escucha la respuesta despacio, sin verla escrita.
 * - merchant «Libreta»: guarda la palabra de la pregunta para repasarla después desde el mapa.
 * - medic «Reintento amable»: si te equivocás, no perdés vida, no se revela la respuesta y podés volver a intentar.
 * `effect` es un código; el texto lo pone la pantalla en el idioma que corresponde.
 */
export type SkillEffect = 'first-letter' | 'echo' | 'notebook' | 'shield' | ''
export function useCharacterSkill(progress: VocabularyGameProgress, run: VocabularyRun): Readonly<{ progress: VocabularyGameProgress; run: VocabularyRun; effect: SkillEffect; usable: boolean }> {
  if (run.status !== 'in-progress' || run.perkUsed) return { progress, run, effect: '', usable: false }
  const used = { ...run, perkUsed: true }
  switch (progress.selectedCharacterId) {
    case 'medic': return { progress, run: { ...used, medicShield: true }, effect: 'shield', usable: true }
    case 'merchant': if ((run.questionIds[run.questionIndex] ?? '').startsWith('conv:')) return { progress, run, effect: '', usable: false }
      return { progress: saveForReview(progress, run.questionIds[run.questionIndex] ?? ''), run: used, effect: 'notebook', usable: true }
    case 'mage': return { progress, run: used, effect: 'echo', usable: true }
    default: return { progress, run: used, effect: 'first-letter', usable: true }
  }
}

export function saveForReview(progress: VocabularyGameProgress, itemId: string): VocabularyGameProgress {
  if (!itemId || itemId.startsWith('conv:')) return progress
  const rest = progress.reviewWordIds.filter((id) => id !== itemId)
  return { ...progress, reviewWordIds: [...rest, itemId].slice(-REVIEW_LIMIT) }
}

/** Al acertar una palabra de la Libreta en un repaso, sale de la lista. */
export function clearFromReview(progress: VocabularyGameProgress, itemId: string): VocabularyGameProgress {
  return progress.reviewWordIds.includes(itemId) ? { ...progress, reviewWordIds: progress.reviewWordIds.filter((id) => id !== itemId) } : progress
}

/**
 * «Reintento amable»: con el escudo activo, un error no se registra, no cuesta vida ni muestra la solución.
 * Se gasta el escudo y la pregunta queda abierta para otro intento. Devuelve `undefined` si no corresponde.
 */
export function absorbWithShield(run: VocabularyRun, status: VocabularyAnswerStatus, now: string): VocabularyRun | undefined {
  if (run.status !== 'in-progress' || !run.medicShield || status !== 'incorrect' || run.mode === 'memory') return undefined
  return { ...run, medicShield: false, draft: [], updatedAt: now }
}
