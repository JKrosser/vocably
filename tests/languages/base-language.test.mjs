import test from 'node:test'
import assert from 'node:assert/strict'

const store = new Map()
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }
const { baseLanguageCopy, baseLanguageOrder, getBaseLanguage, setBaseLanguage, studyLanguageFor, translationTargetFor } = await import('../../src/features/onboarding/baseLanguage.ts')

test('el idioma base no existe hasta que se elige y después queda guardado', () => {
  assert.equal(getBaseLanguage(), null)
  setBaseLanguage('it')
  assert.equal(getBaseLanguage(), 'it')
  store.set('vocably.baseLanguage', 'klingon')
  assert.equal(getBaseLanguage(), null)
})

test('las traducciones van al idioma base, salvo en el espacio de ese mismo idioma', () => {
  assert.equal(translationTargetFor('it', 'es-AR'), 'es-AR')
  assert.equal(translationTargetFor('es-AR', 'es-AR'), 'en')
  assert.equal(translationTargetFor('en', 'en'), 'es-AR')
  assert.equal(translationTargetFor('de', 'en'), 'en')
})

test('no se deja como idioma de estudio el propio idioma base', () => {
  assert.equal(studyLanguageFor('es-AR', 'es-AR'), 'it')
  assert.equal(studyLanguageFor('it', 'it'), 'en')
  assert.equal(studyLanguageFor('de', 'es-AR'), 'de')
})

test('los cinco idiomas tienen todos los textos de la pantalla de bienvenida', () => {
  assert.equal(baseLanguageOrder.length, 5)
  for (const id of baseLanguageOrder) for (const key of ['name', 'code', 'title', 'hint', 'confirm', 'later']) assert.ok(baseLanguageCopy[id][key].length > 1, `${id}.${key}`)
})
