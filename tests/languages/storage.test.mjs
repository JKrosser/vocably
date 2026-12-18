import test from 'node:test'
import assert from 'node:assert/strict'
import { createDefaultWorkspaces, loadAppData, LEGACY_STORAGE_KEY, saveAppData, STORAGE_KEY } from '../../src/features/languages/storage.ts'
import { languageProfiles } from '../../src/features/languages/catalog.ts'

function memoryStorage(seed = {}) {
  const values = new Map(Object.entries(seed))
  return { values, getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}

test('six identities are stable and ordered', () => {
  assert.deepEqual(createDefaultWorkspaces().map((workspace) => workspace.id), ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr'])
  assert.deepEqual(languageProfiles.map((profile) => profile.id), ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr'])
  assert.deepEqual(languageProfiles.flatMap((profile) => profile.variants.map((variant) => variant.id)), ['es-AR', 'en-US', 'en-GB', 'de-DE', 'it-IT', 'pt-BR', 'fr-FR'])
  assert.equal(languageProfiles.length, 6)
  assert.equal(languageProfiles.reduce((count, profile) => count + profile.variants.length, 0), 7)
})

test('v1 migration maps by slot and preserves workspace data and active language', () => {
  const legacy = { activeLanguageId: 'language-3', workspaces: [
    { id: 'language-1', slot: 1, name: 'Castellano', locale: 'es-AR-custom', modules: [{ id: 'module-1', title: 'Inicio', createdAt: '2026-01-01' }], resources: [{ id: 'resource-1', title: 'Apunte', url: 'https://example.test', createdAt: '2026-01-02' }] },
    { id: 'language-2', slot: 2, name: '', locale: '', modules: [], resources: [] },
    { id: 'language-3', slot: 3, name: '', locale: '', modules: [], resources: [] },
    { id: 'language-4', slot: 4, name: '', locale: '', modules: [], resources: [] },
    { id: 'language-5', slot: 5, name: '', locale: '', modules: [], resources: [] },
  ] }
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage({ [LEGACY_STORAGE_KEY]: JSON.stringify(legacy) }) })
  try {
    const migrated = loadAppData()
    assert.equal(migrated.activeLanguageId, 'de')
    assert.equal(migrated.workspaces[0].alias, 'Castellano')
    assert.equal(migrated.workspaces[0].previousLocale, 'es-AR-custom')
    assert.equal(migrated.workspaces[1].variantId, 'en-US')
    assert.equal(migrated.workspaces[0].modules[0].languageId, 'es-AR')
    assert.equal(migrated.workspaces[0].resources[0].languageId, 'es-AR')
    saveAppData(migrated)
    assert.ok(globalThis.localStorage.getItem(STORAGE_KEY))
    assert.ok(globalThis.localStorage.getItem(LEGACY_STORAGE_KEY))
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('v2 keeps selected regional variants and existing aliases', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const saved = { activeLanguageId: 'en', workspaces: [{ id: 'en', variantId: 'en-GB', alias: 'My English', previousLocale: 'en', modules: [], resources: [] }] }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage({ [STORAGE_KEY]: JSON.stringify(saved) }) })
  try {
    const data = loadAppData()
    assert.equal(data.activeLanguageId, 'en')
    assert.equal(data.workspaces[1].variantId, 'en-GB')
    assert.equal(data.workspaces[1].alias, 'My English')
    assert.equal(data.workspaces[1].previousLocale, 'en')
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('local storage round-trips each language variant, modules and personal library resources', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = createDefaultWorkspaces()
  data[1].variantId = 'en-GB'
  data[0].modules.push({ id: 'local-module', title: 'Vocabulario de viaje', createdAt: '2026-02-03T00:00:00.000Z', languageId: 'es-AR' })
  data[1].resources.push({ id: 'local-resource', title: 'English notes', url: 'https://example.test/english', createdAt: '2026-02-04T00:00:00.000Z', languageId: 'en' })
  const appData = { activeLanguageId: 'en', workspaces: data }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
  try {
    saveAppData(appData)
    const loaded = loadAppData()
    assert.equal(loaded.activeLanguageId, 'en')
    assert.equal(loaded.workspaces[1].variantId, 'en-GB')
    assert.deepEqual(loaded.workspaces[0].modules, [appData.workspaces[0].modules[0]])
    assert.deepEqual(loaded.workspaces[1].resources, [appData.workspaces[1].resources[0]])
    assert.deepEqual(loaded.workspaces.slice(2).map(({ modules, resources }) => [modules, resources]), [[[], []], [[], []], [[], []], [[], []]])
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('Italian selection, learning module and personal library stay in the Italian workspace', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = createDefaultWorkspaces()
  data[3].modules.push({ id: 'it-module', title: 'Presente indicativo', createdAt: '2026-04-01T00:00:00.000Z', languageId: 'it' })
  data[3].resources.push({ id: 'it-resource', title: 'Appunti italiani', url: 'https://example.test/it', createdAt: '2026-04-02T00:00:00.000Z', languageId: 'it' })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
  try {
    saveAppData({ activeLanguageId: 'it', workspaces: data })
    const loaded = loadAppData()
    assert.equal(loaded.activeLanguageId, 'it')
    assert.equal(loaded.workspaces[3].variantId, 'it-IT')
    assert.deepEqual(loaded.workspaces[3].modules, [data[3].modules[0]])
    assert.deepEqual(loaded.workspaces[3].resources, [data[3].resources[0]])
    assert.equal(loaded.workspaces[0].modules.length, 0)
    assert.equal(loaded.workspaces[0].resources.length, 0)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('Brazilian Portuguese resources and modules stay isolated in its workspace', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = createDefaultWorkspaces()
  data[4].modules.push({ id: 'pt-module', title: 'Presente', createdAt: '2026-11-16T00:00:00.000Z', languageId: 'pt-BR' })
  data[4].resources.push({ id: 'pt-resource', title: 'Notas em português', url: 'https://example.test/pt', createdAt: '2026-11-16T00:00:00.000Z', languageId: 'pt-BR' })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
  try {
    saveAppData({ activeLanguageId: 'pt-BR', workspaces: data })
    const loaded = loadAppData()
    assert.equal(loaded.activeLanguageId, 'pt-BR')
    assert.deepEqual(loaded.workspaces[4].modules, [data[4].modules[0]])
    assert.deepEqual(loaded.workspaces[4].resources, [data[4].resources[0]])
    assert.ok(loaded.workspaces.slice(0, 4).every(({ modules, resources }) => modules.length === 0 && resources.length === 0))
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('German resources and modules stay isolated in its workspace', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = createDefaultWorkspaces()
  data[2].modules.push({ id: 'de-module', title: 'Nominativ', createdAt: '2026-11-16T00:00:00.000Z', languageId: 'de' })
  data[2].resources.push({ id: 'de-resource', title: 'Deutsch Notizen', url: 'https://example.test/de', createdAt: '2026-11-16T00:00:00.000Z', languageId: 'de' })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
  try {
    saveAppData({ activeLanguageId: 'de', workspaces: data })
    const loaded = loadAppData()
    assert.equal(loaded.activeLanguageId, 'de')
    assert.equal(loaded.workspaces[2].variantId, 'de-DE')
    assert.deepEqual(loaded.workspaces[2].modules, [data[2].modules[0]])
    assert.deepEqual(loaded.workspaces[2].resources, [data[2].resources[0]])
    assert.ok(loaded.workspaces.filter((_, index) => index !== 2).every(({ modules, resources }) => modules.length === 0 && resources.length === 0))
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('study level and learning sessions round-trip without leaking to another workspace', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = createDefaultWorkspaces()
  data[0].studyLevel = 'A1'
  data[0].learningSessions.push({
    id: 'session-es', courseId: 'es-ar-a1', lessonId: 'es-ar-a1-presentaciones-vos-sos-01', languageId: 'es-AR', variantId: 'es-AR', level: 'A1', mode: 'full',
    exerciseIds: ['recognize-vos', 'fill-sos'], currentExerciseIndex: 1, status: 'in-progress', draftResponse: 'sos',
    answers: [{ id: 'answer-1', exerciseId: 'recognize-vos', response: 'vos', status: 'correct', score: 1, feedback: 'Bien.', answeredAt: '2026-11-16T00:00:00.000Z' }],
    startedAt: '2026-11-16T00:00:00.000Z', updatedAt: '2026-11-16T00:01:00.000Z',
  })
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
  try {
    assert.equal(saveAppData({ activeLanguageId: 'es-AR', workspaces: data }), true)
    const loaded = loadAppData()
    assert.equal(loaded.workspaces[0].studyLevel, 'A1')
    assert.equal(loaded.workspaces[0].learningSessions[0].draftResponse, 'sos')
    assert.equal(loaded.workspaces[0].learningSessions[0].currentExerciseIndex, 1)
    assert.deepEqual(loaded.workspaces[0].learningSessions[0].answers, data[0].learningSessions[0].answers)
    assert.deepEqual(loaded.workspaces.slice(1).map((workspace) => workspace.learningSessions), [[], [], [], [], []])
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('storage failure returns false instead of claiming the learning data was saved', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const failingStorage = { getItem: () => null, setItem: () => { throw new Error('quota exceeded') } }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: failingStorage })
  try {
    assert.equal(saveAppData({ activeLanguageId: 'es-AR', workspaces: createDefaultWorkspaces() }), false)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('game progress persists in its language workspace and ignores copied game data in other languages', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = createDefaultWorkspaces()
  const gameSession = {
    id: 'game-es-ar-1', nodeId: 'portico-del-voseo', languageId: 'es-AR', variantId: 'es-AR', level: 'A1', status: 'in-progress', activityIndex: 1,
    lives: 2, maxLives: 3, shieldUsed: true, matchedPairIds: [], draftResponse: 'vos', answers: [], firstTryCorrect: 1,
    startedAt: '2026-11-16T10:00:00.000Z', updatedAt: '2026-11-16T10:01:00.000Z',
  }
  data[0].gameProgress = { ...data[0].gameProgress, sessions: [gameSession], experience: 25, coins: 5, soundEnabled: true }
  data[1].gameProgress = { ...data[1].gameProgress, sessions: [gameSession], experience: 999, coins: 999 }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: memoryStorage() })
  try {
    assert.equal(saveAppData({ activeLanguageId: 'es-AR', workspaces: data }), true)
    const loaded = loadAppData()
    assert.equal(loaded.workspaces[0].gameProgress.sessions[0].draftResponse, 'vos')
    assert.equal(loaded.workspaces[0].gameProgress.sessions[0].lives, 2)
    assert.equal(loaded.workspaces[0].gameProgress.experience, 25)
    assert.equal(loaded.workspaces[0].gameProgress.soundEnabled, true)
    assert.deepEqual(loaded.workspaces.slice(1).map((workspace) => workspace.gameProgress.sessions), [[], [], [], [], []])
    assert.deepEqual(loaded.workspaces.slice(1).map((workspace) => workspace.gameProgress.experience), [0, 0, 0, 0, 0])
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})
