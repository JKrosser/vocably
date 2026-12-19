import test from 'node:test'
import assert from 'node:assert/strict'
import { esArA1GameNodes } from '../../src/features/game/content/es-ar-a1.ts'
import { applyNodeReward, advanceGameSession, canEnterNode, createGameProgress, getPlayerLevel, recordAcademicCompletion, recordGameAttempt, startOrResumeGameSession, updateGameDraft, upsertGameSession } from '../../src/features/game/progression.ts'

const [first, second, boss] = esArA1GameNodes
const start = (node = first, progress = createGameProgress(), now = '2026-11-16T10:00:00.000Z') => startOrResumeGameSession(progress, node, { id: `session-${node.id}`, languageId: 'es-AR', variantId: 'es-AR', level: 'A1', now })
const answerCorrect = (session, node, now) => recordGameAttempt(session, node.activities[session.activityIndex], 'expected', 'correct', 'Supported explanation', `answer-${session.activityIndex}-${session.answers.length}`, now)
function clearNode(session, node) {
  let current = session
  for (const activity of node.activities) {
    current = recordGameAttempt(current, activity, 'x', 'correct', 'Supported explanation', `answer-${activity.id}`, '2026-11-16T11:00:00.000Z')
    current = advanceGameSession(current, node, '2026-11-16T11:01:00.000Z')
  }
  return current
}

test('nodes unlock by completed game path or the linked academic lesson only', () => {
  const progress = createGameProgress()
  assert.equal(canEnterNode(first, progress), true)
  assert.equal(canEnterNode(second, progress), false)
  const withAcademy = recordAcademicCompletion(progress, 'es-ar-a1-presentaciones-vos-sos-01', '2026-11-16')
  assert.equal(canEnterNode(second, withAcademy), true)
  assert.equal(canEnterNode(boss, withAcademy), false)
})

test('an unfinished game session resumes without creating a duplicate and keeps its draft', () => {
  const session = start()
  const drafted = updateGameDraft(session, { draftResponse: 'vos', matchedPairIds: [], draftSelectionId: undefined }, '2026-11-16T10:02:00.000Z')
  const resumed = startOrResumeGameSession({ ...createGameProgress(), sessions: [drafted] }, first, { id: 'should-not-be-used', languageId: 'es-AR', variantId: 'es-AR', level: 'A1', now: '2026-11-16T10:03:00.000Z' })
  assert.equal(resumed.id, session.id)
  assert.equal(resumed.draftResponse, 'vos')
})

test('Mara absorbs the first mistake, later mistakes consume lives, and zero lives fail the attempt', () => {
  let session = start()
  const activity = first.activities[0]
  session = recordGameAttempt(session, activity, 'tú', 'incorrect', 'Review the lesson', 'wrong-1', '2026-11-16T10:01:00.000Z')
  assert.equal(session.lives, 3)
  assert.equal(session.shieldUsed, true)
  session = recordGameAttempt(session, activity, 'usted', 'incorrect', 'Review the lesson', 'wrong-2', '2026-11-16T10:02:00.000Z')
  assert.equal(session.lives, 2)
  session = recordGameAttempt(session, activity, 'usted', 'incorrect', 'Review the lesson', 'wrong-3', '2026-11-16T10:03:00.000Z')
  session = recordGameAttempt(session, activity, 'tú', 'incorrect', 'Review the lesson', 'wrong-4', '2026-11-16T10:04:00.000Z')
  assert.equal(session.lives, 0)
  assert.equal(session.status, 'failed')
})

test('advancement requires a correct answer; clear computes stars from first attempts', () => {
  let session = start()
  assert.equal(advanceGameSession(session, first, '2026-11-16T10:01:00.000Z'), session)
  session = recordGameAttempt(session, first.activities[0], 'vos', 'correct', 'Review explanation', 'correct-1', '2026-11-16T10:01:00.000Z')
  session = advanceGameSession(session, first, '2026-11-16T10:02:00.000Z')
  assert.equal(session.activityIndex, 1)
  session = answerCorrect(session, first, '2026-11-16T10:03:00.000Z')
  session = advanceGameSession(session, first, '2026-11-16T10:04:00.000Z')
  assert.equal(session.status, 'completed')
  assert.equal(session.stars, 3)
  assert.equal(session.accuracy, 1)
})

test('first clears award fixed XP and coins once; replay only improves the best stars', () => {
  const completed = clearNode(start(), first)
  let progress = upsertGameSession(createGameProgress(), completed)
  progress = applyNodeReward(progress, completed, first, '2026-11-16')
  assert.equal(progress.experience, 25)
  assert.equal(progress.coins, 5)
  assert.deepEqual(progress.completedNodeIds, [first.id])
  const replay = { ...completed, id: 'replay', stars: 2 }
  progress = applyNodeReward(progress, replay, first, '2026-11-17')
  assert.equal(progress.experience, 25)
  assert.equal(progress.coins, 5)
  assert.equal(progress.bestStarsByNode[first.id], 3)
  assert.equal(progress.currentStreak, 1)
})

test('practice statistics count the first conclusive attempt once and cannot be inflated by replay', () => {
  let session = start()
  session = recordGameAttempt(session, first.activities[0], 'tú', 'incorrect', 'Review the lesson', 'first-wrong', '2026-11-16T10:01:00.000Z')
  let progress = upsertGameSession(createGameProgress(), session)
  assert.equal(progress.totalIncorrect, 1)
  session = recordGameAttempt(session, first.activities[0], 'vos', 'correct', 'Review the lesson', 'later-correct', '2026-11-16T10:02:00.000Z')
  progress = upsertGameSession(progress, session)
  assert.equal(progress.totalIncorrect, 1)
  assert.equal(progress.totalCorrect, 0)
  const replay = { ...session, id: 'replay', answers: [{ ...session.answers.at(-1), id: 'replay-answer', attempt: 1 }] }
  progress = upsertGameSession(progress, replay)
  assert.equal(progress.totalCorrect, 0)
  assert.equal(progress.totalIncorrect, 1)
})

test('academic reward is unique per lesson and feeds unlocks and the activity streak', () => {
  const progress = createGameProgress()
  const firstDay = recordAcademicCompletion(progress, 'es-ar-a1-presentaciones-vos-sos-01', '2026-11-16')
  const repeated = recordAcademicCompletion(firstDay, 'es-ar-a1-presentaciones-vos-sos-01', '2026-11-17')
  assert.equal(firstDay.experience, 20)
  assert.equal(firstDay.coins, 3)
  assert.equal(firstDay.currentStreak, 1)
  assert.equal(repeated.experience, 20)
  assert.equal(repeated.coins, 3)
  assert.equal(repeated.currentStreak, 1)
  assert.equal(canEnterNode(second, firstDay), true)
  assert.equal(getPlayerLevel(199), 2)
  assert.equal(getPlayerLevel(200), 3)
})

test('first clears on consecutive local days extend the streak once per day', () => {
  const academic = recordAcademicCompletion(createGameProgress(), 'es-ar-a1-presentaciones-vos-sos-01', '2026-11-16')
  const firstClear = clearNode(start(first, academic), first)
  const dayOne = applyNodeReward(academic, firstClear, first, '2026-11-16')
  const secondClear = clearNode(start(second, dayOne, '2026-11-17T10:00:00.000Z'), second)
  const dayTwo = applyNodeReward(dayOne, secondClear, second, '2026-11-17')
  assert.equal(dayTwo.currentStreak, 2)
  assert.equal(dayTwo.longestStreak, 2)
})

test('rewards refuse fabricated completed sessions without all correct answers', () => {
  const fabricated = { ...start(), status: 'completed', completedAt: '2026-11-16T10:00:00.000Z', stars: 3 }
  const unchanged = applyNodeReward(createGameProgress(), fabricated, first, '2026-11-16')
  assert.equal(unchanged.experience, 0)
  assert.equal(unchanged.coins, 0)
})

test('the next button works after a revealed wrong answer, but not after a memory mismatch', async () => {
  const { advanceVocabularyQuestion } = await import('../../src/features/game/v39/progression.ts')
  const base = { id: 'r', status: 'in-progress', lives: 3, questionIndex: 0, questionIds: ['a', 'b'], answers: [], matchedPairs: [], draft: [], updatedAt: '' }
  const wrong = { ...base, answers: [{ itemId: 'a', status: 'incorrect', response: 'cenato', answeredAt: '' }] }
  assert.equal(advanceVocabularyQuestion(wrong, 'now').questionIndex, 1)
  const mismatch = { ...base, answers: [{ itemId: 'a', status: 'incorrect', response: 'memory-mismatch:x:y', answeredAt: '' }] }
  assert.equal(advanceVocabularyQuestion(mismatch, 'now').questionIndex, 0)
})

test('habilidades de Vira: primera letra, eco, libreta y reintento amable', async () => {
  const { createVocabularyProgress, startVocabularyRun, useCharacterSkill, absorbWithShield, answerVocabularyQuestion, normalizeVocabularyProgress, clearFromReview, REVIEW_LIMIT, saveForReview } = await import('../../src/features/game/v39/progression.ts')
  const base = createVocabularyProgress('it')
  const run = startVocabularyRun({ id: 'r', languageId: 'it', variantId: 'it-IT', kind: 'board', level: 13, mode: 'meaning', difficulty: 1, questionIds: ['v39-001', 'v39-002'], now: 't' })
  assert.equal(useCharacterSkill({ ...base, selectedCharacterId: 'traveler' }, run).effect, 'first-letter')
  assert.equal(useCharacterSkill({ ...base, selectedCharacterId: 'mage' }, run).effect, 'echo')
  // Libreta: guarda la palabra actual y sobrevive a guardar/cargar.
  const notebook = useCharacterSkill({ ...base, selectedCharacterId: 'merchant' }, run)
  assert.deepEqual(notebook.progress.reviewWordIds, ['v39-001'])
  assert.equal(notebook.run.perkUsed, true)
  assert.deepEqual(normalizeVocabularyProgress(JSON.parse(JSON.stringify(notebook.progress)), 'it').reviewWordIds, ['v39-001'])
  assert.deepEqual(clearFromReview(notebook.progress, 'v39-001').reviewWordIds, [])
  let full = base
  for (let i = 0; i < REVIEW_LIMIT + 5; i++) full = saveForReview(full, 'w' + i)
  assert.equal(full.reviewWordIds.length, REVIEW_LIMIT)
  // Una vez por partida.
  assert.equal(useCharacterSkill(base, notebook.run).usable, false)
  // Reintento amable: el error no cuenta, no cuesta vida y la pregunta sigue abierta.
  const shield = useCharacterSkill({ ...base, selectedCharacterId: 'medic' }, run).run
  const absorbed = absorbWithShield(shield, 'incorrect', 't2')
  assert.ok(absorbed)
  assert.equal(absorbed.lives, shield.lives)
  assert.equal(absorbed.answers.length, 0)
  assert.equal(absorbed.medicShield, false)
  assert.equal(absorbWithShield(absorbed, 'incorrect', 't3'), undefined)
  assert.equal(answerVocabularyQuestion(absorbed, 'x', 'incorrect', 't3').lives, shield.lives - 1)
  assert.equal(absorbWithShield(shield, 'correct', 't2'), undefined)
})

test('ropero de Vira: piezas por mundo, tienda con precio fijo y conjuntos viejos', async () => {
  const { createVocabularyProgress, normalizeVocabularyProgress } = await import('../../src/features/game/v39/progression.ts')
  const { buyCosmetic, equipCosmetic, isUnlocked, itemById, wardrobe } = await import('../../src/features/game/v39/wardrobe.ts')
  const base = createVocabularyProgress('de')
  assert.deepEqual(base.cosmetics, { head: 'cap', outfit: 'jacket', accessory: 'satchel' })
  // Cada mundo tiene un conjunto completo (sombrero, ropa, accesorio) y todas las piezas tienen nombre en los 6 idiomas.
  for (const set of ['starter', 'forest', 'mountain', 'city', 'castle']) assert.deepEqual(wardrobe.filter((item) => item.set === set).map((item) => item.slot).sort(), ['accessory', 'head', 'outfit'])
  assert.ok(wardrobe.every((item) => Object.values(item.names).length === 6 && Object.values(item.names).every(Boolean)))
  // Las piezas de mundo se ganan con el jefe; no se pueden poner antes.
  assert.equal(equipCosmetic(base, 'leaf-hat'), base)
  const forest = { ...base, completedLevels: [12] }
  assert.ok(isUnlocked(itemById('leaf-hat'), forest))
  assert.equal(equipCosmetic(forest, 'leaf-hat').cosmetics.head, 'leaf-hat')
  // Tienda: sin monedas no compra; con monedas descuenta el precio exacto y equipa.
  assert.equal(buyCosmetic(base, 'spyglass'), base)
  const bought = buyCosmetic({ ...base, coins: 160 }, 'spyglass')
  assert.equal(bought.coins, 10)
  assert.deepEqual(bought.ownedCosmetics, ['spyglass'])
  assert.equal(bought.cosmetics.accessory, 'spyglass')
  assert.equal(buyCosmetic(bought, 'spyglass'), bought)
  // Un guardado viejo (traveler, mage…) vuelve al conjunto inicial; lo comprado se conserva.
  const old = normalizeVocabularyProgress({ ...JSON.parse(JSON.stringify(bought)), cosmetics: { head: 'mage', outfit: 'medic', accessory: 'spyglass' } }, 'de')
  assert.deepEqual(old.cosmetics, { head: 'cap', outfit: 'jacket', accessory: 'spyglass' })
  assert.deepEqual(old.ownedCosmetics, ['spyglass'])
})

test('los objetos puestos dan la habilidad y los perks', async () => {
  const { createVocabularyProgress, normalizeVocabularyProgress, startVocabularyRun, levelCoins, bonusLives, finishVocabularyRun } = await import('../../src/features/game/v39/progression.ts')
  const { buyCosmetic, equipCosmetic, wardrobe } = await import('../../src/features/game/v39/wardrobe.ts')
  const base = createVocabularyProgress('fr')
  assert.equal(base.selectedCharacterId, 'traveler')
  assert.ok(wardrobe.filter((item) => item.slot === 'accessory').every((item) => item.skill), 'todo accesorio da una habilidad')
  // El catalejo da «Eco» (mage); comprar y ponerlo cambia la habilidad, y se mantiene al cargar.
  const spy = buyCosmetic({ ...base, coins: 150 }, 'spyglass')
  assert.equal(spy.selectedCharacterId, 'mage')
  assert.equal(normalizeVocabularyProgress(JSON.parse(JSON.stringify({ ...spy, selectedCharacterId: 'medic' })), 'fr').selectedCharacterId, 'mage')
  // Sombrero de mundo: +5 monedas por nivel nuevo. Ropa de mundo: una vida extra.
  const dressed = equipCosmetic(equipCosmetic({ ...base, completedLevels: [12] }, 'leaf-hat'), 'leaf-cloak')
  assert.equal(levelCoins(base), 20)
  assert.equal(levelCoins(dressed), 25)
  assert.equal(bonusLives(dressed), 1)
  const run = startVocabularyRun({ id: 'x', languageId: 'fr', variantId: 'fr-FR', kind: 'board', level: 13, mode: 'meaning', difficulty: 1, questionIds: ['v39-001'], now: 't', bonusLives: bonusLives(dressed) })
  assert.equal(run.maxLives, 4)
  const won = finishVocabularyRun(dressed, { ...run, correct: 1 }, { now: 't', day: '2026-12-19' })
  assert.equal(won.progress.coins, 25)
})
