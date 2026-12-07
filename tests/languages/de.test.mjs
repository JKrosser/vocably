import test from 'node:test'
import assert from 'node:assert/strict'
import { engine } from '../../src/features/languages/engines/de/index.ts'
import { analyzeGerman, validateGerman } from '../../src/features/languages/engines/de/core/index.ts'

const v = (text) => validateGerman(text)

test('German engine enables only its implemented capabilities and keeps generation features unavailable', () => {
  assert.deepEqual(engine.getCapabilities('de-DE'), { analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
})

test('registered noun gender, number and lexical plural patterns are analyzed', () => {
  const annotations = analyzeGerman('der Mann und die Männer, das Kind und die Kinder')
  assert.ok(annotations.some((x) => x.value === 'Mann' && x.features.gender === 'masculine' && x.features.number === 'singular'))
  assert.ok(annotations.some((x) => x.value === 'Männer' && x.features.number === 'plural'))
  assert.ok(annotations.some((x) => x.value === 'Kind' && x.features.gender === 'neuter'))
  assert.ok(annotations.some((x) => x.value === 'Kinder' && x.features.number === 'plural'))
  assert.equal(v('Der Mann.').length, 0)
  assert.equal(v('Das Kind.').length, 0)
})

test('registered nominative and accusative article agreement distinguishes gender and case', () => {
  assert.equal(v('Der Mann geht.').length, 0)
  assert.equal(v('Die Männer gehen.').length, 0)
  assert.equal(v('Ich habe den Mann.').length, 0)
  const wrong = v('Die Mann geht.')
  assert.equal(wrong[0]?.code, 'DE-ARTICLE-AGREEMENT')
  assert.match(wrong[0]?.message ?? '', /nominativo/)
  assert.equal(v('Ich habe der Mann.')[0]?.suggestion, 'den')
  assert.equal(v('Der Frau gehört das Haus.').some((x) => x.code === 'DE-ARTICLE-AGREEMENT'), false)
})

test('indefinite and negative articles are bounded to singular and registered nominal forms', () => {
  assert.equal(v('Ein Kind spielt.').length, 0)
  assert.equal(v('Eine Frau geht.').length, 0)
  assert.equal(v('Ich habe keinen Mann.').length, 0)
  assert.equal(v('Ein Frau geht.')[0]?.code, 'DE-ARTICLE-AGREEMENT')
  assert.equal(v('Keine Männer gehen.').length, 0)
})

test('noun capitalization is checked only for registered nouns; unknown capitalized words stay uncovered', () => {
  assert.equal(v('mann geht.')[0]?.code, 'DE-NOUN-CAPITALIZATION')
  assert.equal(v('Hund geht.').length, 0)
  assert.equal(v('Xylophon geht.').length, 0)
  assert.equal(v('Er sagt "mann".')[0]?.suggestion, 'Mann')
})

test('registered pronouns expose nominative, accusative and genuine ambiguity', () => {
  const sie = analyzeGerman('sie')[0]
  assert.equal(sie?.category, 'pronoun')
  assert.ok(analyzeGerman('sie').filter((x) => x.category === 'pronoun').length >= 4)
  assert.ok(analyzeGerman('mich').some((x) => x.features?.case === 'accusative'))
  assert.ok(analyzeGerman('ihr').some((x) => x.features?.number === 'plural'))
  assert.ok(analyzeGerman('ihn').some((x) => x.features?.gender === 'masculine'))
  assert.equal(v('Ich habe mich.').length, 0)
  assert.equal(v('Ich habe ich.').find((x) => x.code === 'DE-PRONOUN-CASE')?.code, 'DE-PRONOUN-CASE')
})

test('regular and explicit irregular present paradigms are recognized without unknown verb generation', () => {
  const forms = analyzeGerman('ich lerne, du lernst, er lernt; ich bin, du bist, er ist; du sprichst, wir sprechen')
  assert.ok(forms.some((x) => x.value === 'lerne' && x.lemma === 'lernen'))
  assert.ok(forms.some((x) => x.value === 'bist' && x.lemma === 'sein'))
  assert.ok(forms.some((x) => x.value === 'sprichst' && x.lemma === 'sprechen'))
  assert.equal(analyzeGerman('du lernst').find((x) => x.value === 'lernst')?.features?.person, '2')
  assert.equal(analyzeGerman('du tanzt').filter((x) => x.category === 'verb').length, 0)
  assert.equal(analyzeGerman('Ich lernt.')[0] && v('Ich lernt.').find((x) => x.code === 'DE-SUBJECT-VERB-AGREEMENT')?.code, 'DE-SUBJECT-VERB-AGREEMENT')
})

test('bounded main clause order, yes/no questions and listed W-questions are handled', () => {
  assert.equal(v('Ich lerne Deutsch.').length, 0)
  assert.equal(v('Geht der Mann?').length, 0)
  assert.equal(v('Wann geht der Mann?').length, 0)
  assert.equal(v('Wann der Mann geht?').find((x) => x.code === 'DE-QUESTION-WORD-ORDER')?.code, 'DE-QUESTION-WORD-ORDER')
  assert.equal(v('Ich heute gehe.')[0]?.code, 'DE-MAIN-CLAUSE-V2')
  assert.equal(v('Weil ich heute gehe.').length, 0)
})

test('nicht and uncovered structures are not overvalidated; explanations require a real matching finding', async () => {
  assert.equal(v('Ich bin nicht müde.').length, 0)
  assert.equal(v('Ich gebe dem Mann das Buch.').length, 0) // dative frame is outside coverage
  assert.equal(v('Der unbekannte Gegenstand ist blau.').length, 0)
  const found = v('mann geht.')[0]
  const explanation = await engine.explain({ text: 'mann geht.', variantId: 'de-DE', issueCode: found.code })
  assert.equal(explanation.status, 'ready')
  const absent = await engine.explain({ text: 'Mann geht.', variantId: 'de-DE', issueCode: found.code })
  assert.equal(absent.status, 'not-configured')
})

test('German corrector fixes typical learner mistakes', async () => {
  const fix = async (text) => (await engine.correction.correct({ text, variantId: 'de-DE' })).value.correctedText
  assert.equal(await fix('ich habe einen hund und eine katze.'), 'Ich habe einen Hund und eine Katze.')
  assert.equal(await fix('Gestern habe ich nach Berlin gefahren.'), 'Gestern bin ich nach Berlin gefahren.')
  assert.equal(await fix('Ich glaube das er morgen kommt.'), 'Ich glaube, dass er morgen kommt.')
  assert.equal(await fix('Ich lerne Deutsch weil ich in Berlin wohne.'), 'Ich lerne Deutsch, weil ich in Berlin wohne.')
  assert.equal(await fix('Das Frau ist nett und der Haus ist groß.'), 'Die Frau ist nett und das Haus ist groß.')
  assert.equal(await fix('Heute gehst ich nach Hause.'), 'Heute gehe ich nach Hause.')
  assert.equal(await fix('Wir wohnen seid zwei Jahren hier. Ihr seit nett.'), 'Wir wohnen seit zwei Jahren hier. Ihr seid nett.')
  assert.equal(await fix('Ich bin mude. Die strasse ist gross.'), 'Ich bin müde. Die Straße ist groß.')
})

test('German corrector leaves correct texts alone', async () => {
  for (const text of [
    'Letztes Jahr bin ich mit meiner Familie nach Italien gefahren. Wir haben in einem kleinen Hotel am Meer gewohnt, und jeden Morgen sind wir schwimmen gegangen.',
    'Könnten Sie mir bitte sagen, wo der Bahnhof ist? Ich suche schon seit einer halben Stunde.',
    'Wenn ich mehr Geld hätte, würde ich ein Haus auf dem Land kaufen. Was meinst du damit?',
  ]) assert.deepEqual((await engine.correction.correct({ text, variantId: 'de-DE' })).value.changes, [], text)
})

test('German corrector fixes word order and case after prepositions', async () => {
  const fix = async (text) => (await engine.correction.correct({ text, variantId: 'de-DE' })).value.correctedText
  assert.equal(await fix('Ich wohne in Berlin, weil ich arbeite dort.'), 'Ich wohne in Berlin, weil ich dort arbeite.')
  assert.equal(await fix('Ich bin müde, weil ich stehe jeden Tag früh auf.'), 'Ich bin müde, weil ich jeden Tag früh aufstehe.')
  assert.equal(await fix('Heute ich gehe ins Kino.'), 'Heute gehe ich ins Kino.')
  assert.equal(await fix('Wenn ich Zeit habe, ich komme mit.'), 'Wenn ich Zeit habe, komme ich mit.')
  assert.equal(await fix('Ich fahre mit das Auto.'), 'Ich fahre mit dem Auto.')
  assert.equal(await fix('Das ist für der Mann.'), 'Das ist für den Mann.')
  for (const text of ['Er sagt, dass sie das Buch gelesen hat.', 'Weil ich müde bin, gehe ich nach Hause.', 'Ich fahre mit dem Bus.'])
    assert.equal(await fix(text), text)
})
