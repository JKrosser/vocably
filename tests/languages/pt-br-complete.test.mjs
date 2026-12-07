import test from 'node:test'
import assert from 'node:assert/strict'
import { engine } from '../../src/features/languages/engines/pt-br/index.ts'
import { correctPortuguese } from '../../src/features/languages/engines/pt-br/correction.ts'
import { conjugatePortuguese, portugueseTenses, portugueseTensesForDifficulty } from '../../src/features/languages/portugueseTenses.ts'
import { availableVerbs } from '../../src/features/languages/conjugation.ts'
import { tenseSystem } from '../../src/features/languages/tenses.ts'

const fix = (text) => correctPortuguese(text).correctedText

test('pt-BR: contracciones obligatorias', () => {
  assert.equal(fix('Moro em o Brasil e gosto de a comida de ele.'), 'Moro no Brasil e gosto da comida dele.')
  assert.equal(fix('Passei por a praia.'), 'Passei pela praia.')
  assert.equal(fix('Vou a o mercado.'), 'Vou ao mercado.')
})

test('pt-BR: palabras del español, con la contracción ya hecha', () => {
  assert.equal(fix('Hay muchas personas en la calle hoy.'), 'Tem muitas pessoas na rua hoje.')
  assert.equal(fix('Eu trabalho y estudo, pero estou bien.'), 'Eu trabalho e estudo, mas estou bem.')
})

test('pt-BR: gostar de, precisar de y «me gusta»', () => {
  assert.equal(fix('Eu gosto muito o Brasil.'), 'Eu gosto muito do Brasil.')
  assert.equal(fix('Eu gosto viajar.'), 'Eu gosto de viajar.')
  assert.equal(fix('Me gusta la praia.'), 'Eu gosto da praia.')
  assert.equal(fix('Preciso um café.'), 'Preciso de um café.')
  assert.equal(fix('Preciso sair agora.'), 'Preciso sair agora.')
})

test('pt-BR: «a gente» con verbo en singular', () => {
  assert.equal(fix('A gente vamos a viajar.'), 'A gente vai viajar.')
  assert.equal(fix('A gente não temos tempo.'), 'A gente não tem tempo.')
  const ambiguous = correctPortuguese('A gente falamos com ele.')
  assert.equal(ambiguous.correctedText, 'A gente falamos com ele.')
  assert.match(ambiguous.suggestions[0].explanation, /fala.*falou/u)
})

test('pt-BR: giros calcados del español', () => {
  assert.equal(fix('Vou a comprar pão.'), 'Vou comprar pão.')
  assert.equal(fix('Isso é para mim fazer.'), 'Isso é para eu fazer.')
  assert.equal(fix('Ela é mais boa que eu.'), 'Ela é melhor que eu.')
  assert.equal(fix('Fazem dois anos que moro aqui.'), 'Faz dois anos que moro aqui.')
  assert.equal(fix('Si você quiser, eu vou.'), 'Se você quiser, eu vou.')
  assert.equal(fix('Às vezes fala para si mesmo.'), 'Às vezes fala para si mesmo.')
})

test('pt-BR: tildes, cedillas y nasales', () => {
  assert.equal(fix('Voce nao fala portugues?'), 'Você não fala português?')
  assert.equal(fix('A informacao e as decisoes da reuniao.'), 'A informação e as decisões da reunião.')
  assert.equal(fix('As vezes eu vou.'), 'Às vezes eu vou.')
  assert.equal(fix('As vezes que fui foram boas.'), 'As vezes que fui foram boas.')
})

test('pt-BR: no toca el portugués coloquial ni los nombres propios', () => {
  for (const text of ['Eu vi ele ontem e tô de boa, pra mim tá ótimo.', 'A gente vai na praia.', 'Moro em Madagascar e vou a Salvador.', 'Para mim qualquer coisa serve.', 'Tu vai lá amanhã?']) {
    const result = correctPortuguese(text)
    assert.equal(result.correctedText, text)
    assert.equal(result.suggestions.length, 0)
  }
})

test('pt-BR: el motor ofrece corrección', async () => {
  assert.equal(engine.getCapabilities('pt-BR').correction, true)
  const result = await engine.correction.correct({ text: 'voce gosta o Brasil?', variantId: 'pt-BR' })
  assert.equal(result.status, 'ready')
  assert.equal(result.value.correctedText, 'Você gosta do Brasil?')
})

test('pt-BR: seis tiempos para todos los verbos, cinco personas', () => {
  assert.equal(portugueseTenses.length, 6)
  assert.equal(tenseSystem('pt-BR').tenses.length, 6)
  const verbs = availableVerbs('pt-BR')
  assert.ok(verbs.length >= 100)
  assert.equal(new Set(verbs).size, verbs.length)
  for (const verb of verbs) for (const tense of portugueseTenses) {
    const forms = conjugatePortuguese(verb, tense.id)
    assert.equal(forms?.length, 5, `${verb} ${tense.id}`)
    assert.ok(forms.every((form) => form.length > 0), `${verb} ${tense.id}`)
  }
})

test('pt-BR: formas irregulares y ajustes de ortografía', () => {
  assert.deepEqual(conjugatePortuguese('ficar', 'perfeito'), ['fiquei', 'ficou', 'ficou', 'ficamos', 'ficaram'])
  assert.deepEqual(conjugatePortuguese('chegar', 'subjuntivo'), ['chegue', 'chegue', 'chegue', 'cheguemos', 'cheguem'])
  assert.deepEqual(conjugatePortuguese('começar', 'perfeito')[0], 'comecei')
  assert.deepEqual(conjugatePortuguese('ser', 'perfeito'), ['fui', 'foi', 'foi', 'fomos', 'foram'])
  assert.deepEqual(conjugatePortuguese('ter', 'imperfeito'), ['tinha', 'tinha', 'tinha', 'tínhamos', 'tinham'])
  assert.deepEqual(conjugatePortuguese('fazer', 'condicional'), ['faria', 'faria', 'faria', 'faríamos', 'fariam'])
  assert.deepEqual(conjugatePortuguese('fazer', 'subjuntivo'), ['faça', 'faça', 'faça', 'façamos', 'façam'])
  assert.deepEqual(conjugatePortuguese('sair', 'perfeito'), ['saí', 'saiu', 'saiu', 'saímos', 'saíram'])
  assert.deepEqual(conjugatePortuguese('falar', 'futuro'), ['vou falar', 'vai falar', 'vai falar', 'vamos falar', 'vão falar'])
  assert.deepEqual(conjugatePortuguese('dormir', 'subjuntivo')[0], 'durma')
  assert.equal(conjugatePortuguese('inventar', 'presente'), undefined)
  assert.deepEqual(portugueseTensesForDifficulty(1), ['presente'])
})
