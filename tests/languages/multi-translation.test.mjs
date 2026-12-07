import test from 'node:test'
import assert from 'node:assert/strict'
import { buildMultiPrompt, isComplete, parseMultiOutput } from '../../src/features/languages/services/multiTranslation.ts'
import { normalizePhrase, phraseKey } from '../../src/features/languages/services/memory.ts'

const sample = `@@ it
slang: Nessun problema, fammi sapere quando puoi.
chat: Tranquillo, fammi sapere quando riesci.
neutral: Non c'è problema, fammi sapere quando puoi.
formal: Nessun problema, mi faccia sapere quando le sarà possibile.
@@ en
slang: No worries, give me a shout when you can.
slang_fon: Nóu uóris, guív mi a sháut uén iu kan.
chat: No worries, let me know when you can.
chat_fon: Nóu uóris, lét mi nóu uén iu kan.
neutral: No problem, let me know when you can.
neutral_fon: Nóu próblem, lét mi nóu uén iu kan.
formal: That's no problem at all; please let me know when it's convenient.
formal_fon: Dats nóu próblem at ól; plíis lét mi nóu uén its konvínient.`

test('multi-translation output is parsed by language and register', () => {
  const parsed = parseMultiOutput(sample)
  assert.equal(parsed.it.formal.text, 'Nessun problema, mi faccia sapere quando le sarà possibile.')
  assert.equal(parsed.en.chat.phonetic, 'Nóu uóris, lét mi nóu uén iu kan.')
  assert.ok(isComplete(parsed, ['it', 'en']))
  assert.ok(!isComplete(parsed, ['it', 'en', 'de']))
})

test('a partial stream yields what has arrived so far, without breaking', () => {
  const parsed = parseMultiOutput('Claro:\n@@ it\nslang: Ciao bel\n')
  assert.equal(parsed.it.slang.text, 'Ciao bel')
  assert.equal(parsed.it.chat, undefined)
  assert.deepEqual(parseMultiOutput('@@ de\nslang:'), { de: {} })
})

test('the prompt lists every target and asks for phonetics only from Spanish and on request', () => {
  const prompt = buildMultiPrompt({ text: 'No hay drama', source: 'es-AR', targets: ['it', 'en', 'de', 'pt-BR'], context: ['¿Tenés el documento?'], phonetics: true })
  const short = buildMultiPrompt({ text: 'No hay drama', source: 'es-AR', targets: ['it'] })
  assert.ok(!short.includes('_fon') && !short.includes('@@ en') && short.length < prompt.length / 2)
  for (const tag of ['@@ it', '@@ en', '@@ de', '@@ pt', 'slang_fon', '¿Tenés el documento?']) assert.ok(prompt.includes(tag), tag)
  assert.ok(!buildMultiPrompt({ text: 'Ciao', source: 'it', targets: ['es-AR', 'en'] }).includes('_fon'))
})

test('the memory key ignores case, accents and punctuation', () => {
  assert.equal(normalizePhrase('¡No hay DRAMA, avisame!'), 'no hay drama avisame')
  assert.equal(phraseKey('Sé que es un problema.', 'es-AR'), phraseKey('se que es un problema', 'es-AR'))
  assert.notEqual(phraseKey('hola', 'es-AR'), phraseKey('hola', 'it'))
})
