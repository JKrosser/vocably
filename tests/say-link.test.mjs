import test from 'node:test'
import assert from 'node:assert/strict'
import { readSayLink, sayLink } from '../src/features/speak/sayLink.ts'

test('lee idioma y palabra del link del widget', () => {
  assert.deepEqual(readSayLink('#escuchar=de:irgendwann'), { lang: 'de', voice: 'de-DE', text: 'irgendwann' })
  assert.deepEqual(readSayLink('#escuchar=es:alg%C3%BAn%20d%C3%ADa'), { lang: 'es', voice: 'es-AR', text: 'algún día' })
})
test('ida y vuelta con sayLink', () => {
  const url = sayLink('https://x/', 'fr', "l'arbre")
  assert.deepEqual(readSayLink(url.slice(url.indexOf('#'))), { lang: 'fr', voice: 'fr-FR', text: "l'arbre" })
})
test('rechaza links rotos', () => {
  for (const hash of ['', '#about', '#escuchar=', '#escuchar=de', '#escuchar=xx:hola', '#escuchar=de:', '#escuchar=de:%E0%A4%A', '#escuchar=de:' + 'a'.repeat(81)]) assert.equal(readSayLink(hash), null, hash)
})
