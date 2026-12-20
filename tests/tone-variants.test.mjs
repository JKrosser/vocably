import test from 'node:test'
import assert from 'node:assert/strict'
import { buildTonePrompt, parseToneOutput } from '../src/features/languages/services/toneVariants.ts'

test('pide los cuatro tonos en el mismo idioma del texto', () => {
  const prompt = buildTonePrompt('Ich bin gegangen', 'de')
  assert.match(prompt, /en alemán, sin cambiar de idioma/)
  for (const tone of ['slang', 'chat', 'neutral', 'formal']) assert.match(prompt, new RegExp(`"${tone}"`))
  assert.match(prompt, /Ich bin gegangen/)
})
test('lee los cuatro tonos y descarta una respuesta incompleta', () => {
  assert.deepEqual(parseToneOutput('Acá va:\n{"slang": " Bin weg ", "chat": "Ich bin los", "neutral": "Ich bin gegangen", "formal": "Ich habe mich verabschiedet"}'),
    { slang: 'Bin weg', chat: 'Ich bin los', neutral: 'Ich bin gegangen', formal: 'Ich habe mich verabschiedet' })
  assert.equal(parseToneOutput('{"slang": "a", "chat": "b", "neutral": "c"}'), null)
  assert.equal(parseToneOutput('{"slang": "a", "chat": "b", "neutral": "c", "formal": 3}'), null)
  assert.equal(parseToneOutput('nada'), null)
})
