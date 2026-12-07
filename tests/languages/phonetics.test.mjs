import test from 'node:test'
import assert from 'node:assert/strict'
import { rioplatensePhonetics as phonetics } from '../../src/features/languages/phonetics.ts'

test('Rioplatense phonetic spelling for German, Italian and Portuguese', () => {
  assert.equal(phonetics('de', 'Belohnung'), 'belónung')
  assert.equal(phonetics('de', 'sprechen'), 'shpréjen')
  assert.equal(phonetics('de', 'Zeitung'), 'tsáitung')
  assert.equal(phonetics('de', 'gehen'), 'guéen')
  assert.equal(phonetics('de', 'Information'), 'informatsión')
  assert.equal(phonetics('it', 'ciao'), 'chao')
  assert.equal(phonetics('it', 'famiglia'), 'familia')
  assert.equal(phonetics('it', 'città'), 'chittá')
  assert.equal(phonetics('pt-BR', 'coração'), 'korasáun')
  assert.equal(phonetics('pt-BR', 'trabalho'), 'trabáliu')
  assert.equal(phonetics('es-AR', 'casa'), undefined)
})
