import type { LanguageId, RegionalVariantId, VocabularyGameMode } from '../../languages/types.ts'
import { languageKey, vocabularyV39, type V39LanguageKey, type V39Lexeme } from './content.ts'
import { conjugatePresent, irregularVerbs, personLabels, regularVerbs } from '../../languages/conjugation.ts'
import { expandAlternatives } from '../../languages/italianTenses.ts'
import { tenseSystem } from '../../languages/tenses.ts'

export type QuestionOption = Readonly<{ id: string; text: string }>
export type MemoryPair = Readonly<{ id: string; word: string; synonym: string }>
export type V39Question = Readonly<{
  id: string
  itemId: string
  mode: VocabularyGameMode
  prompt: string
  hint: string
  expected: string
  options: readonly QuestionOption[]
  fragments: readonly string[]
  pairs: readonly MemoryPair[]
  correctFeedback: string
  /** Solo en conjugación: todas las formas del verbo, para no aceptar la de otra persona como error de tipeo. */
  paradigm: readonly string[]
  /** Otras respuestas igual de válidas (p. ej. «sono andata» además de «sono andato»). */
  alternatives: readonly string[]
  /** Persona pedida en conjugación (índice de personLabels); -1 en el resto. */
  person: number
  explanation: string
}>

const copy: Readonly<Record<V39LanguageKey, Readonly<Record<string, string>>>> = Object.freeze({
  es: {
    definition: '¿Qué palabra corresponde a esta definición?', meaning: '¿Qué significa esta palabra?', synonym: 'Elegí una palabra de significado parecido.',
    antonym: 'Elegí una palabra de significado opuesto.', complete: 'Escribí la palabra que corresponde a la definición.',
    scramble: 'Tocá las letras para formar la palabra.', memory: 'Encontrá cuatro parejas: cada palabra con su sinónimo.',
    intruder: 'Elegí el antónimo de la palabra objetivo.', order: 'Reconstruí la frase prestando atención a los conectores.',
    grammar: 'Revisá concordancia, tiempos verbales y pronombres relativos.', listening: 'Escuchá la pronunciación y escribí la palabra.',
    memoryPrompt: 'Encontrá las cuatro parejas: palabra y sinónimo.', retry: 'No coincide. Probá otra vez.',
    definitionType: 'INMERSIÓN', meaningType: 'SIGNIFICADO', synonymType: 'SINÓNIMO', antonymType: 'ANTÓNIMO',
    completeType: 'COMPLETÁ LA PALABRA', scrambleType: 'ORDENÁ LAS LETRAS', memoryType: 'MEMORIA DE PALABRAS',
    intruderType: 'ENCONTRÁ EL INTRUSO', orderType: 'ORDENÁ LA FRASE', grammarType: 'GRAMÁTICA Y USO', listeningType: 'ESCUCHÁ Y ESCRIBÍ',
    conjugation: 'Escribí el verbo en presente para esa persona.', conjugationType: 'CONJUGÁ EL VERBO',
  },
  en: {
    definition: 'Which word matches this definition?', meaning: 'What does this word mean?', synonym: 'Choose a word with a similar meaning.',
    antonym: 'Choose a word with the opposite meaning.', complete: 'Type the word that matches the definition.',
    scramble: 'Tap the letters to build the word.', memory: 'Find four pairs: each word and its synonym.',
    intruder: 'Choose the antonym of the target word.', order: 'Rebuild the sentence, paying attention to its connectors.',
    grammar: 'Check agreement, verb forms, and relative pronouns.', listening: 'Listen to the pronunciation and type the word.',
    memoryPrompt: 'Find the four pairs: each word and its synonym.', retry: 'That pair does not match. Try again.',
    definitionType: 'IMMERSION', meaningType: 'MEANING', synonymType: 'SYNONYM', antonymType: 'ANTONYM',
    completeType: 'COMPLETE THE WORD', scrambleType: 'UNSCRAMBLE', memoryType: 'WORD MEMORY',
    intruderType: 'FIND THE INTRUDER', orderType: 'ORDER THE SENTENCE', grammarType: 'GRAMMAR AND USE', listeningType: 'LISTEN AND WRITE',
    conjugation: 'Write the present-tense form for that person.', conjugationType: 'CONJUGATE THE VERB',
  },
  de: {
    definition: 'Welches Wort passt zu dieser Definition?', meaning: 'Was bedeutet dieses Wort?', synonym: 'Wähle ein Wort mit ähnlicher Bedeutung.',
    antonym: 'Wähle ein Wort mit der gegenteiligen Bedeutung.', complete: 'Schreibe das Wort zur Definition.',
    scramble: 'Tippe die Buchstaben in der richtigen Reihenfolge an.', memory: 'Finde vier Paare: jedes Wort mit seinem Synonym.',
    intruder: 'Wähle das Gegenteil des Zielworts.', order: 'Setze den Satz zusammen und achte auf die Verbindungen.',
    grammar: 'Achte auf Übereinstimmung, Verbformen und Relativpronomen.', listening: 'Höre die Aussprache und schreibe das Wort.',
    memoryPrompt: 'Finde vier Paare: Wort und Synonym.', retry: 'Das Paar passt nicht. Versuch es noch einmal.',
    definitionType: 'IMMERSION', meaningType: 'BEDEUTUNG', synonymType: 'SYNONYM', antonymType: 'ANTONYM',
    completeType: 'WORT ERGÄNZEN', scrambleType: 'BUCHSTABEN ORDNEN', memoryType: 'WORTPAARE',
    intruderType: 'FINDEN DEN FREMDEINTRAG', orderType: 'SATZ ORDNEN', grammarType: 'GRAMMATIK UND GEBRAUCH', listeningType: 'HÖREN UND SCHREIBEN',
    conjugation: 'Schreibe die Präsensform für diese Person.', conjugationType: 'VERB KONJUGIEREN',
  },
  it: {
    definition: 'Quale parola corrisponde a questa definizione?', meaning: 'Che cosa significa questa parola?', synonym: 'Scegli una parola con un significato simile.',
    antonym: 'Scegli una parola con significato opposto.', complete: 'Scrivi la parola che corrisponde alla definizione.',
    scramble: 'Tocca le lettere nell’ordine corretto.', memory: 'Trova quattro coppie: ogni parola con il suo sinonimo.',
    intruder: 'Scegli il contrario della parola indicata.', order: 'Ricostruisci la frase prestando attenzione ai connettivi.',
    grammar: 'Controlla concordanze, forme verbali e pronomi relativi.', listening: 'Ascolta la pronuncia e scrivi la parola.',
    memoryPrompt: 'Trova quattro coppie: parola e sinonimo.', retry: 'La coppia non corrisponde. Riprova.',
    definitionType: 'IMMERSIONE', meaningType: 'SIGNIFICATO', synonymType: 'SINONIMO', antonymType: 'CONTRARIO',
    completeType: 'COMPLETA LA PAROLA', scrambleType: 'RIORDINA LE LETTERE', memoryType: 'MEMORIA DI PAROLE',
    intruderType: 'TROVA L’INTRUSO', orderType: 'ORDINA LA FRASE', grammarType: 'GRAMMATICA E USO', listeningType: 'ASCOLTA E SCRIVI',
    conjugation: 'Scrivi il verbo nel tempo indicato per quella persona.', conjugationType: 'CONIUGA IL VERBO',
  },
  pt: {
    definition: 'Qual palavra corresponde a esta definição?', meaning: 'O que esta palavra significa?', synonym: 'Escolha uma palavra com significado parecido.',
    antonym: 'Escolha uma palavra com significado oposto.', complete: 'Escreva a palavra que corresponde à definição.',
    scramble: 'Toque nas letras para formar a palavra.', memory: 'Encontre quatro pares: cada palavra e seu sinônimo.',
    intruder: 'Escolha o antônimo da palavra indicada.', order: 'Reconstrua a frase observando os conectivos.',
    grammar: 'Observe a concordância, os verbos e os pronomes relativos.', listening: 'Ouça a pronúncia e escreva a palavra.',
    memoryPrompt: 'Encontre os quatro pares: palavra e sinônimo.', retry: 'Esse par não corresponde. Tente de novo.',
    definitionType: 'IMERSÃO', meaningType: 'SIGNIFICADO', synonymType: 'SINÔNIMO', antonymType: 'ANTÔNIMO',
    completeType: 'COMPLETE A PALAVRA', scrambleType: 'ORDENE AS LETRAS', memoryType: 'MEMÓRIA DE PALAVRAS',
    intruderType: 'ENCONTRE O INTRUSO', orderType: 'ORDENE A FRASE', grammarType: 'GRAMÁTICA E USO', listeningType: 'OUÇA E ESCREVA',
    conjugation: 'Escreva o verbo no presente para essa pessoa.', conjugationType: 'CONJUGUE O VERBO',
  },
})

const orderTemplate: Readonly<Record<V39LanguageKey, (word: string) => readonly string[]>> = Object.freeze({
  es: (word) => ['Aunque el término «' + word + '» parece sencillo,', 'su significado cambia según el contexto', 'en el que se utiliza', 'y la intención de quien lo emplea.'],
  en: (word) => ['Although the term “' + word + '” may seem straightforward,', 'its meaning can shift depending on the context', 'in which it is used', 'and the speaker’s intention.'],
  de: (word) => ['Obwohl der Begriff „' + word + '“ zunächst einfach wirkt,', 'kann sich seine Bedeutung je nach Kontext verändern,', 'in dem er verwendet wird,', 'und hängt auch von der Absicht der sprechenden Person ab.'],
  it: (word) => ['Sebbene il termine «' + word + '» sembri semplice,', 'il suo significato può cambiare a seconda del contesto', 'in cui viene utilizzato', 'e dell’intenzione di chi lo pronuncia.'],
  pt: (word) => ['Embora o termo “' + word + '” pareça simples,', 'seu significado pode mudar conforme o contexto', 'em que é utilizado', 'e a intenção de quem o emprega.'],
})

const grammarTemplate: Readonly<Record<V39LanguageKey, (word: string) => readonly string[]>> = Object.freeze({
  es: (word) => ['Aunque el término «' + word + '» admite varios matices, su sentido depende del contexto en que aparece.', 'Aunque el término «' + word + '» admiten varios matices, su sentido depende del contexto en que aparece.', 'Aunque el término «' + word + '» admite varios matices, su sentido dependen del contexto en que aparece.', 'Aunque el término «' + word + '» admite varios matices, su sentido depende del contexto que aparece.'],
  en: (word) => ['Although the term “' + word + '” allows several nuances, its meaning depends on the context in which it appears.', 'Although the term “' + word + '” allow several nuances, its meaning depends on the context in which it appears.', 'Although the term “' + word + '” allows several nuances, its meaning depend on the context in which it appears.', 'Although the term “' + word + '” allows several nuances, its meaning depends on the context which it appears.'],
  de: (word) => ['Obwohl der Begriff „' + word + '“ mehrere Bedeutungsnuancen zulässt, hängt seine genaue Bedeutung vom jeweiligen Zusammenhang ab.', 'Obwohl der Begriff „' + word + '“ mehrere Bedeutungsnuancen zulassen, hängt seine genaue Bedeutung vom jeweiligen Zusammenhang ab.', 'Obwohl der Begriff „' + word + '“ mehrere Bedeutungsnuancen zulässt, hängen seine genaue Bedeutung vom jeweiligen Zusammenhang ab.', 'Obwohl der Begriff „' + word + '“ mehrere Bedeutungsnuancen zulässt, hängt seine genaue Bedeutung von dem jeweiligen Zusammenhang an.'],
  it: (word) => ['Sebbene il termine «' + word + '» ammetta diverse sfumature, il suo significato preciso dipende dal contesto in cui compare.', 'Sebbene il termine «' + word + '» ammettono diverse sfumature, il suo significato preciso dipende dal contesto in cui compare.', 'Sebbene il termine «' + word + '» ammetta diverse sfumature, il suo significato preciso dipendono dal contesto in cui compare.', 'Sebbene il termine «' + word + '» ammetta diverse sfumature, il suo significato preciso dipende dal contesto che compare.'],
  pt: (word) => ['Embora o termo “' + word + '” admita várias nuances, seu significado preciso depende do contexto em que aparece.', 'Embora o termo “' + word + '” admitem várias nuances, seu significado preciso depende do contexto em que aparece.', 'Embora o termo “' + word + '” admita várias nuances, seu significado preciso dependem do contexto em que aparece.', 'Embora o termo “' + word + '” admita várias nuances, seu significado preciso depende do contexto que aparece.'],
})

function shuffled<T>(values: readonly T[], random: () => number): T[] {
  const copy = [...values]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
const options = (correct: string, values: readonly string[], random: () => number, maximum = 4): QuestionOption[] =>
  shuffled([correct, ...shuffled(uniqueDistractors(correct, values), random).slice(0, maximum - 1)], random).map((text, index) => ({ id: 'option-' + index, text }))

/** Distractores sin repetidos (sin distinguir mayúsculas) y distintos de la respuesta correcta. */
function uniqueDistractors(correct: string, values: readonly string[]): string[] {
  const key = (value: string) => value.trim().normalize('NFC').toLocaleLowerCase()
  const seen = new Set([key(correct)]), result: string[] = []
  for (const value of values) {
    if (!value || seen.has(key(value))) continue
    seen.add(key(value)); result.push(value)
  }
  return result
}

function buildPairs(current: V39Lexeme, languageId: LanguageId, random: () => number): MemoryPair[] {
  const key = languageKey[languageId]
  const candidates = shuffled([current, ...vocabularyV39.filter((item) => item.id !== current.id)], random)
  const used = new Set<string>(), pairs: MemoryPair[] = []
  for (const item of candidates) {
    const word = item[key].word, synonym = item[key].synonym
    const a = word.normalize('NFC').toLocaleLowerCase(), b = synonym.normalize('NFC').toLocaleLowerCase()
    if (!a || !b || a === b || used.has(a) || used.has(b)) continue
    used.add(a); used.add(b); pairs.push({ id: item.id, word, synonym })
    if (pairs.length === 4) break
  }
  return pairs
}

export function buildV39Question(item: V39Lexeme, mode: VocabularyGameMode, languageId: LanguageId, random: () => number = Math.random): V39Question {
  const key = languageKey[languageId], entry = item[key], text = copy[key]
  const all = vocabularyV39.map((word) => word[key])
  const grammar = grammarTemplate[key](entry.word)
  const sentence = orderTemplate[key](entry.word)
  const distractorDefinitions = all.filter((value) => value.word !== entry.word).map((value) => value.definition)
  const synonymWords = all.filter((value) => value.word !== entry.word).map((value) => value.synonym)
  const antonymWords = all.filter((value) => value.word !== entry.word).map((value) => value.antonym)
  const base = {
    id: mode + '-' + item.id, itemId: item.id, mode, prompt: '', hint: text[mode], expected: '', options: [] as QuestionOption[],
    fragments: [] as string[], pairs: [] as MemoryPair[], correctFeedback: entry.word, paradigm: [] as string[], alternatives: [] as string[], person: -1,
    explanation: entry.definition,
  }
  switch (mode) {
    case 'immersion':
      return { ...base, prompt: entry.definition, hint: text.definition, expected: entry.word }
    case 'meaning':
      return { ...base, prompt: entry.word, hint: text.meaning, expected: entry.definition, options: options(entry.definition, distractorDefinitions, random) }
    case 'synonym':
      return { ...base, prompt: entry.word, hint: text.synonym, expected: entry.synonym, options: options(entry.synonym, synonymWords, random) }
    case 'antonym':
      return { ...base, prompt: entry.word, hint: text.antonym, expected: entry.antonym, options: options(entry.antonym, antonymWords, random) }
    case 'complete':
      return { ...base, prompt: entry.definition, hint: text.complete, expected: entry.word }
    case 'scramble':
      return { ...base, prompt: entry.definition, hint: text.scramble, expected: entry.word, fragments: shuffled([...entry.word], random) }
    case 'memory':
      return { ...base, prompt: text.memoryPrompt, hint: text.memory, expected: 'memory-complete', pairs: buildPairs(item, languageId, random) }
    case 'intruder':
      return { ...base, prompt: entry.word, hint: text.intruder, expected: entry.antonym, options: options(entry.antonym, [entry.synonym, entry.word], random, 3) }
    case 'order':
      return { ...base, prompt: shuffled(sentence, random).join('  /  '), hint: text.order, expected: sentence.join(' '), fragments: sentence }
    case 'grammar':
      return { ...base, prompt: ({ es: 'Elegí la oración que mantiene la concordancia y la relación lógica entre sus partes.', en: 'Choose the sentence with correct agreement and logical clause structure.', de: 'Wähle den Satz mit korrekter Übereinstimmung und stimmigem Satzbau.', it: 'Scegli la frase con concordanze e collegamenti logici corretti.', pt: 'Escolha a frase com concordância e articulação lógica adequadas.' } as const)[key], hint: text.grammar, expected: grammar[0], options: shuffled(grammar, random).map((value, index) => ({ id: 'grammar-' + index, text: value })) }
    case 'listening':
      return { ...base, prompt: entry.word, hint: text.listening, expected: entry.word }
    case 'conjugation': {
      // Niveles iniciales: solo verbos regulares; desde dificultad 3 entran también los irregulares.
      const pool = item.difficulty <= 2 ? regularVerbs(languageId) : [...regularVerbs(languageId), ...irregularVerbs(languageId), ...irregularVerbs(languageId)]
      const lemma = pool[Math.floor(random() * pool.length)] ?? pool[0]!
      // En italiano y alemán entran todos los tiempos, según la dificultad; en el resto, el presente.
      const system = tenseSystem(languageId)
      const tenses = system?.forDifficulty(item.difficulty) ?? []
      const tense = tenses.length ? tenses[Math.floor(random() * tenses.length)]! : undefined
      const forms = (tense && system ? system.conjugate(lemma, tense) : conjugatePresent(languageId, lemma)) ?? []
      const labels = personLabels[languageId]
      const person = Math.floor(random() * forms.length)
      const [expected = '', ...alternatives] = expandAlternatives(forms[person] ?? '')
      const label = system?.tenses.find((entry) => entry.id === tense)?.label ?? ''
      const tenseLabel = tense ? ' · ' + (languageId === 'it' ? label.toLocaleLowerCase('it') : label) : ''
      return {
        ...base, prompt: lemma + ' · ' + labels[person] + tenseLabel, hint: text.conjugation, expected, alternatives, paradigm: forms, person,
        correctFeedback: forms[person] ?? '', explanation: forms.map((form, index) => labels[index] + ' ' + form).join(' · '),
      }
    }
  }
}

export function questionModeLabel(mode: VocabularyGameMode, languageId: LanguageId): string {
  const key = languageKey[languageId], name = mode === 'immersion' ? 'definitionType' : mode === 'meaning' ? 'meaningType' : mode === 'synonym' ? 'synonymType'
    : mode === 'antonym' ? 'antonymType' : mode === 'complete' ? 'completeType' : mode === 'scramble' ? 'scrambleType'
      : mode === 'memory' ? 'memoryType' : mode === 'intruder' ? 'intruderType' : mode === 'order' ? 'orderType'
        : mode === 'grammar' ? 'grammarType' : mode === 'conjugation' ? 'conjugationType' : 'listeningType'
  return copy[key][name]
}

export function promptForMode(mode: VocabularyGameMode, languageId: LanguageId): string {
  return copy[languageKey[languageId]][mode] ?? ''
}

export function labelForVariant(variantId: RegionalVariantId): string {
  return variantId === 'en-GB' ? 'English (United Kingdom)' : variantId === 'en-US' ? 'English (United States)' : variantId
}

export function sourceLanguageLabel(languageId: LanguageId): string { return copy[languageKey[languageId]].meaningType }

export function answerIsKnownWord(languageId: LanguageId, answer: string): boolean {
  const key = languageKey[languageId], normalized = answer.trim().normalize('NFC').toLocaleLowerCase()
  return vocabularyV39.some((item) => item[key].word.normalize('NFC').toLocaleLowerCase() === normalized)
}

/** Si la respuesta es una palabra del vocabulario en otro idioma, devuelve cuál. */
export function languageOfAnswer(answer: string, except: LanguageId): LanguageId | undefined {
  return (Object.keys(languageKey) as LanguageId[]).find((id) => id !== except && answerIsKnownWord(id, answer))
}

export function localizeTranslation(item: V39Lexeme, targetLanguageId: LanguageId): string {
  return item[languageKey[targetLanguageId]].word
}
