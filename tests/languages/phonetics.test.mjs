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

test('La pronunciación se escribe con la ortografía de quien lee', async () => {
  const { phonetics: spell, hasPhonetics } = await import('../../src/features/languages/phonetics.ts')
  // Inglés: sílabas con guion y la tónica en mayúsculas.
  assert.equal(spell('de', 'Guten Tag', 'en'), 'GOO-tehn tahk')
  assert.equal(spell('it', 'ciao', 'en'), 'chow')
  assert.equal(spell('es-AR', 'mañana', 'en'), 'mah-NYAH-nah')
  assert.equal(spell('es-AR', 'calle', 'en'), 'KAH-sheh')
  // Alemán, italiano, portugués y francés.
  assert.equal(spell('it', 'giorno', 'de'), 'dschor-no')
  assert.equal(spell('es-AR', 'mañana', 'it'), 'ma-GNA-na')
  assert.equal(spell('de', 'Danke', 'pt-BR'), 'DAN-quê')
  assert.equal(spell('es-AR', '¿Cómo estás?', 'fr'), '¿KO-mo ès-TASSE?')
  // El propio idioma no lleva transcripción; el español solo para quien no lo habla.
  assert.equal(hasPhonetics('de', 'de'), false)
  assert.equal(hasPhonetics('es-AR', 'es-AR'), false)
  assert.equal(hasPhonetics('es-AR', 'en'), true)
  assert.equal(hasPhonetics('en', 'de'), false)
})
