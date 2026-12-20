import test from 'node:test'
import assert from 'node:assert/strict'
import { readMiniLink, silenceWatcher, translationPair } from '../src/features/mini/miniLink.ts'

test('lee los links de la ventanita del widget', () => {
  assert.deepEqual(readMiniLink('#mini=traducir'), { kind: 'traducir', tone: 'chat' })
  assert.deepEqual(readMiniLink('#mini=traducir&a=de&tono=formal'), { kind: 'traducir', tone: 'formal', language: 'de' })
  assert.deepEqual(readMiniLink('#mini=traducir&a=pt&texto=%C2%BFVamos%3F'), { kind: 'traducir', tone: 'chat', language: 'pt-BR', text: '¿Vamos?' })
  assert.deepEqual(readMiniLink('#mini=corregir&de=it'), { kind: 'corregir', tone: 'chat', language: 'it' })
})
test('sin pantalla solo si hay un texto para traducir', () => {
  assert.deepEqual(readMiniLink('#mini=traducir&a=de&texto=Hola&fondo=1'), { kind: 'traducir', tone: 'chat', language: 'de', text: 'Hola', background: true })
  assert.deepEqual(readMiniLink('#mini=traducir&a=de&fondo=1'), { kind: 'traducir', tone: 'chat', language: 'de' })
})
test('ignora lo que no entiende y rechaza lo que no es de la ventanita', () => {
  assert.deepEqual(readMiniLink('#mini=traducir&a=xx&tono=raro&otro=1'), { kind: 'traducir', tone: 'chat' })
  for (const hash of ['', '#mini=', '#mini=otra', '#traducir=hola', '#mini=traducir&texto=%E0%A4%A']) assert.equal(readMiniLink(hash), null, hash)
})
test('corta el dictado después de hablar y quedarse callado', () => {
  const stop = silenceWatcher()
  assert.equal(stop(0, 0), false)
  assert.equal(stop(0.5, 500), false)
  assert.equal(stop(0.02, 1500), false)
  assert.equal(stop(0.02, 2200), true)
})
test('si nunca se escucha nada, corta a los 12 segundos', () => {
  const stop = silenceWatcher()
  assert.equal(stop(0, 0), false)
  assert.equal(stop(0.01, 11000), false)
  assert.equal(stop(0.01, 12000), true)
})
test('los cuatro tonos para el widget: completa los que faltan y avisa si no hay ninguno', async () => {
  const { fourTones } = await import('../src/features/mini/miniLink.ts')
  assert.deepEqual(fourTones({ chat: { text: ' Hi ' }, formal: { text: 'Good morning' } }), { slang: 'Hi', chat: 'Hi', neutral: 'Hi', formal: 'Good morning' })
  assert.equal(fourTones({ chat: { text: ' ' } }), null)
  assert.equal(fourTones(undefined), null)
})
test('texto elegido en otra app: se pide detectar el idioma solo si hay texto', () => {
  assert.deepEqual(readMiniLink('#mini=corregir&texto=Ich%20bin&fondo=1&detectar=1'), { kind: 'corregir', tone: 'chat', text: 'Ich bin', background: true, detect: true })
  assert.deepEqual(readMiniLink('#mini=corregir&detectar=1'), { kind: 'corregir', tone: 'chat' })
})
test('texto en otro idioma se traduce al tuyo; en el tuyo o sin detectar, al elegido', () => {
  assert.deepEqual(translationPair('it', 'es-AR', 'de'), { source: 'it', target: 'es-AR' })
  assert.deepEqual(translationPair('es-AR', 'es-AR', 'de'), { source: 'es-AR', target: 'de' })
  assert.deepEqual(translationPair(undefined, 'es-AR', 'it'), { source: 'es-AR', target: 'it' })
})
test('variantes de tono: solo al corregir un texto', () => {
  assert.deepEqual(readMiniLink('#mini=corregir&texto=Ciao&fondo=1&tonos=1'), { kind: 'corregir', tone: 'chat', text: 'Ciao', background: true, tones: true })
  assert.deepEqual(readMiniLink('#mini=traducir&texto=Hola&tonos=1'), { kind: 'traducir', tone: 'chat', text: 'Hola' })
})
