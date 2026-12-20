import test from 'node:test'
import assert from 'node:assert/strict'
import { holdIncoming, readEmptyIncoming, readIncoming, takeIncoming } from '../src/features/share/incomingText.ts'

test('lee el texto que llega de otra app', () => {
  assert.deepEqual(readIncoming('#traducir=' + encodeURIComponent('Wie geht es dir?')), { kind: 'traducir', text: 'Wie geht es dir?' })
  assert.deepEqual(readIncoming('#corregir=' + encodeURIComponent('yo tengo 20 años\nhola')), { kind: 'corregir', text: 'yo tengo 20 años\nhola' })
})
test('ignora otros links y textos vacíos', () => {
  for (const hash of ['', '#about', '#escuchar=de:ja', '#traducir=', '#traducir=%20', '#corregir=%E0%A4%A']) assert.equal(readIncoming(hash), null, hash)
})
test('el texto se toma una sola vez y solo donde corresponde', () => {
  holdIncoming({ kind: 'traducir', text: 'hola' })
  assert.equal(takeIncoming('corregir'), null)
  assert.equal(takeIncoming('traducir'), 'hola')
  assert.equal(takeIncoming('traducir'), null)
})

test('sin texto abre la pantalla vacía (el «Escribir» del widget)', () => {
  assert.equal(readEmptyIncoming('#corregir='), 'corregir')
  assert.equal(readEmptyIncoming('#traducir='), 'traducir')
  assert.equal(readEmptyIncoming('#corregir=hola'), null)
  assert.equal(readEmptyIncoming('#otra='), null)
})
test('lo que llega de afuera pide la revisión con Claude una sola vez', async () => {
  const { requestClaudeReview, takeClaudeReview } = await import('../src/features/share/incomingText.ts')
  assert.equal(takeClaudeReview(), false)
  requestClaudeReview()
  assert.equal(takeClaudeReview(), true)
  assert.equal(takeClaudeReview(), false)
})
