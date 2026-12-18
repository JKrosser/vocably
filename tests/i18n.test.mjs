import test from 'node:test'
import assert from 'node:assert/strict'
import { t } from '../src/i18n/dom.ts'
import { ROWS_A } from '../src/i18n/dict-a.ts'
import { ROWS_B } from '../src/i18n/dict-b.ts'
import { ROWS_C } from '../src/i18n/dict-c.ts'

const rows = (ROWS_A + '\n' + ROWS_B + '\n' + ROWS_C).split('\n').filter((line) => line.trim())

test('cada fila del diccionario tiene los seis idiomas completos', () => {
  for (const row of rows) {
    const cells = row.split(' || ')
    assert.equal(cells.length, 6, row.slice(0, 50))
    for (const cell of cells) assert.ok(cell.trim().length > 0, row.slice(0, 50))
  }
  assert.ok(rows.length > 350)
})
test('no hay textos en español repetidos con traducciones distintas', () => {
  const seen = new Map()
  for (const row of rows) { const [es] = row.split(' || '); assert.ok(!seen.has(es.trim()), es); seen.set(es.trim(), row) }
})
test('traduce textos fijos, variables, mayúsculas y conserva los espacios', () => {
  assert.equal(t('Traductor', 'en'), 'Translator')
  assert.equal(t('Traductor', 'es'), 'Traductor')
  assert.equal(t('3 lecciones completadas', 'de'), '3 Lektionen abgeschlossen')
  assert.equal(t('Configurar Italiano y su variante', 'en'), 'Set up Italian and its variant')
  assert.equal(t('PALABRAS · ESPAÑOL RIOPLATENSE', 'it'), 'PAROLE · SPAGNOLO RIOPLATENSE')
  assert.equal(t('Guardadas · ', 'pt'), 'Guardadas · ')
  assert.equal(t(' Cerrar ', 'pt'), ' Fechar ')
  assert.equal(t('Traductor', 'fr'), 'Traducteur')
  assert.equal(t('3 lecciones completadas', 'fr'), '3 leçons terminées')
  assert.equal(t('PALABRAS · ESPAÑOL RIOPLATENSE', 'fr'), 'MOTS · ESPAGNOL RIOPLATENSE')
  assert.equal(t('una frase cualquiera del usuario', 'en'), 'una frase cualquiera del usuario')
})
