import test from 'node:test'
import assert from 'node:assert/strict'
import { engine } from '../../src/features/languages/engines/it/index.ts'
import { analyzeNoun, analyzeVerb, conjugatePresent, expectedArticleForLemma, pluralizeNoun } from '../../src/features/languages/engines/it/core/index.ts'

const variantId = 'it-IT'

test('Italian engine exposes only implemented deterministic capabilities', async () => {
  assert.deepEqual(engine.getCapabilities(variantId), { analysis: true, validation: true, explanation: true, learning: false, translation: true, correction: true })
  assert.deepEqual(await engine.learning.prepare({ moduleId: 'it-a', title: 'Presente', variantId }), { status: 'not-configured', engineId: 'it', variantId, capability: 'learning' })
  assert.deepEqual(await engine.translation.translate({ sourceLanguageId: 'es-AR', sourceVariantId: 'es-AR', targetLanguageId: 'it', targetVariantId: variantId, text: 'Hola' }), { status: 'not-configured', engineId: 'it', variantId, capability: 'translation' })
})

test('registered nouns retain gender, number, productive class and lexical exceptions', () => {
  assert.deepEqual(analyzeNoun('case'), { lemma: 'casa', form: 'case', partOfSpeech: 'noun', gender: 'feminine', number: 'plural', formation: 'regular' })
  assert.deepEqual(analyzeNoun('problemi'), { lemma: 'problema', form: 'problemi', partOfSpeech: 'noun', gender: 'masculine', number: 'plural', formation: 'regular' })
  assert.deepEqual(analyzeNoun('mani'), { lemma: 'mano', form: 'mani', partOfSpeech: 'noun', gender: 'feminine', number: 'plural', formation: 'lexical-exception' })
  assert.deepEqual(analyzeNoun('uomini'), { lemma: 'uomo', form: 'uomini', partOfSpeech: 'noun', gender: 'masculine', number: 'plural', formation: 'lexical-exception' })
  assert.equal(pluralizeNoun('casa'), 'case')
  assert.equal(pluralizeNoun('libro'), 'libri')
  assert.equal(pluralizeNoun('studente'), 'studenti')
  assert.equal(pluralizeNoun('amica'), 'amiche')
  assert.equal(pluralizeNoun('problema'), 'problemi')
  assert.equal(pluralizeNoun('mano'), 'mani')
  assert.equal(pluralizeNoun('unknown'), undefined)
  assert.equal(analyzeNoun('città'), undefined)
  assert.equal(analyzeNoun('probleme'), undefined)
})

test('definite and indefinite articles respect gender, number and recorded onset groups', async () => {
  const good = ['il libro', 'i libri', 'lo studente', 'gli studenti', 'lo zaino', 'gli zaini', 'lo psicologo', 'gli psicologi', 'l’amico', 'gli amici', 'la casa', 'le case', 'l’amica', "un'amica", 'una amica', 'uno zaino', 'un libro']
  for (const text of good) assert.deepEqual((await engine.validate({ text, variantId })).value.issues, [], text)

  const cases = [
    ['il casa', 'IT-NOMINAL-ARTICLE-FORM', 'la'],
    ['la libri', 'IT-NOMINAL-ARTICLE-FORM', 'i'],
    ['il zaino', 'IT-NOMINAL-ARTICLE-FORM', 'lo'],
    ['i studenti', 'IT-NOMINAL-ARTICLE-FORM', 'gli'],
    ['un amica', 'IT-NOMINAL-ARTICLE-FORM', "un'"],
    ['il libro rossa', 'IT-NOMINAL-ADJECTIVE-AGREEMENT', undefined],
    ['le case rosso', 'IT-NOMINAL-ADJECTIVE-AGREEMENT', undefined],
  ]
  for (const [text, code, suggestion] of cases) {
    const result = await engine.validate({ text, variantId })
    const issue = result.value.issues.find(({ code: found }) => found === code)
    assert.ok(issue, text)
    assert.equal(issue.suggestion, suggestion, text)
  }
  assert.equal(expectedArticleForLemma('psicologo', 'definite'), 'lo')
  assert.equal(expectedArticleForLemma('amica', 'indefinite'), "un'")
  assert.equal(expectedArticleForLemma('non-inventato', 'definite'), undefined)
})

test('regular present indicative includes the three conjugations and the documented -isc- subtype', () => {
  const paradigms = [
    ['parlare', ['parlo', 'parli', 'parla', 'parliamo', 'parlate', 'parlano']],
    ['credere', ['credo', 'credi', 'crede', 'crediamo', 'credete', 'credono']],
    ['dormire', ['dormo', 'dormi', 'dorme', 'dormiamo', 'dormite', 'dormono']],
    ['finire', ['finisco', 'finisci', 'finisce', 'finiamo', 'finite', 'finiscono']],
  ]
  for (const [lemma, forms] of paradigms) {
    for (const [index, form] of forms.entries()) {
      const person = index < 3 ? index + 1 : index - 2
      const number = index < 3 ? 'singular' : 'plural'
      assert.equal(conjugatePresent(lemma, person, number), form)
      assert.ok(analyzeVerb(form).some(({ lemma: found }) => found === lemma))
    }
  }
  assert.equal(conjugatePresent('nonparlare', 1, 'singular'), undefined)
})

test('all six present indicative cells for the five requested essential irregular verbs are explicit', () => {
  const paradigms = {
    essere: ['sono', 'sei', 'è', 'siamo', 'siete', 'sono'],
    avere: ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno'],
    fare: ['faccio', 'fai', 'fa', 'facciamo', 'fate', 'fanno'],
    andare: ['vado', 'vai', 'va', 'andiamo', 'andate', 'vanno'],
    stare: ['sto', 'stai', 'sta', 'stiamo', 'state', 'stanno'],
  }
  for (const [lemma, forms] of Object.entries(paradigms)) for (const [index, form] of forms.entries()) {
    assert.equal(conjugatePresent(lemma, index < 3 ? index + 1 : index - 2, index < 3 ? 'singular' : 'plural'), form)
    assert.ok(analyzeVerb(form).some(({ lemma: found }) => found === lemma))
  }
  assert.equal(analyzeVerb('sono').filter(({ lemma }) => lemma === 'essere').length, 2, 'homographic forms remain ambiguous rather than collapsed')
})

test('analysis preserves offsets and ambiguity while unknown words remain unanalysed', async () => {
  const result = await engine.analyze({ text: 'La casa rossa; io sono a Roma.', variantId })
  assert.equal(result.status, 'ready')
  assert.deepEqual(result.value.annotations.filter(({ value }) => value.toLocaleLowerCase('it-IT') === 'sono').map(({ features }) => [features.person, features.number]), [['1', 'singular'], ['3', 'plural']])
  assert.ok(result.value.annotations.every(({ start, end, value }) => end - start === value.length))
  assert.equal(result.value.annotations.some(({ value }) => value === 'Roma'), false)
  assert.deepEqual((await engine.validate({ text: 'La città misteriosa.', variantId })).value.issues, [], 'unknown lexical items are outside coverage, not asserted correct')
  assert.deepEqual((await engine.validate({ text: 'la, libri.', variantId })).value.issues, [], 'punctuation prevents a local adjacency match')
  assert.deepEqual((await engine.validate({ text: 'Io, parlo.', variantId })).value.issues, [], 'punctuation prevents a subject-verb adjacency match')
})

test('subject agreement identifies errors but accepts ambiguous correct forms', async () => {
  assert.deepEqual((await engine.validate({ text: 'Io sono pronto. Loro sono pronti.', variantId })).value.issues, [])
  const result = await engine.validate({ text: 'Tu parlo. Noi credono. Lei faccio.', variantId })
  assert.deepEqual(result.value.issues.map(({ code, suggestion }) => [code, suggestion]), [
    ['IT-VERB-PRESENT-AGREEMENT', 'parli'], ['IT-VERB-PRESENT-AGREEMENT', 'crediamo'], ['IT-VERB-PRESENT-AGREEMENT', 'fa'],
  ])
  assert.equal((await engine.validate({ text: 'Tu cantas.', variantId })).value.issues.length, 0, 'unregistered verbs are not guessed')
})

test('explanations are tied to a detected documented issue; unrelated or unsupported requests remain unavailable', async () => {
  const explained = await engine.explain({ text: 'Il casa', issueCode: 'IT-NOMINAL-ARTICLE-FORM', variantId })
  assert.equal(explained.status, 'ready')
  assert.match(explained.value.explanation, /genere e il numero/u)
  assert.deepEqual(await engine.explain({ text: 'La casa', issueCode: 'IT-NOMINAL-ARTICLE-FORM', variantId }), { status: 'not-configured', engineId: 'it', variantId, capability: 'explanation' })
})

test('Italian correction fixes common learner errors and explains each change', async () => {
  const result = await engine.correction.correct({ text: 'io parla italiano perche vivo a la periferia con il amico y un studente.', variantId })
  assert.equal(result.status, 'ready')
  assert.equal(result.value.correctedText, "Io parlo italiano perché vivo alla periferia con l'amico e uno studente.")
  assert.ok(result.value.changes.every((change) => change.explanation.length > 10))
})

test('Italian correction handles avere, essere, contractions and doubled consonants', async () => {
  const fix = async (text) => (await engine.correction.correct({ text, variantId })).value.correctedText
  assert.equal(await fix('Lui a fame e loro anno detto che la citta e molto bella.'), 'Lui ha fame e loro hanno detto che la città è molto bella.')
  assert.equal(await fix("Non e vero, qual'è il problema? Vorrei un pò di caffe nel il bar."), "Non è vero, qual è il problema? Vorrei un po' di caffè nel bar.")
  assert.equal(await fix('Mi piace aprezzare le cose semplici.'), 'Mi piace apprezzare le cose semplici.')
})

test('Italian correction leaves correct text untouched', async () => {
  for (const text of [
    'Il sistema funziona bene, ma il problema è che non abbiamo abbastanza tempo.',
    'Lo zaino di Marco è sul tavolo. Gli studenti hanno già fatto i compiti.',
    'Lei parla tre lingue. Io e lei ci conosciamo da dieci anni. Questo e quello.',
    "Purtroppo l'aereo era in ritardo e siamo arrivati a Roma solo verso mezzanotte.",
  ]) {
    const result = await engine.correction.correct({ text, variantId })
    assert.deepEqual(result.value.changes, [], text)
  }
})

test('Italian corrector restores «ho» after a conjunction or a time adverb', async () => {
  const fix = async (text) => (await engine.correction.correct({ text, variantId })).value.correctedText
  assert.equal(await fix('Sono uscito e o mangiato una pizza.'), 'Sono uscito e ho mangiato una pizza.')
  assert.equal(await fix('Ieri o visto Marco.'), 'Ieri ho visto Marco.')
  assert.equal(await fix('Vuoi tè o caffè?'), 'Vuoi tè o caffè?')
})

test('Italian corrector agrees piacere and c\'è / ci sono with what follows', async () => {
  const fix = async (text) => (await engine.correction.correct({ text, variantId })).value.correctedText
  assert.equal(await fix('Mi piace molto le persone.'), 'Mi piacciono molto le persone.')
  assert.equal(await fix('Mi piacciono il mare.'), 'Mi piace il mare.')
  assert.equal(await fix("C'è molti turisti."), 'Ci sono molti turisti.')
  assert.equal(await fix('Mi piace leggere e mi piacciono i libri.'), 'Mi piace leggere e mi piacciono i libri.')
})
