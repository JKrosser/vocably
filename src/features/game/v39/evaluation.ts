import type { LanguageId, VocabularyAnswerStatus, VocabularyGameMode } from '../../languages/types.ts'
import { pronounVariants } from '../../languages/conjugation.ts'
import type { V39Question } from './questions.ts'
import { expandAlternatives } from '../../languages/italianTenses.ts'
import { answerIsKnownWord } from './questions.ts'
import { splitArticle } from '../../languages/articles.ts'

export type V39Evaluation = Readonly<{ status: VocabularyAnswerStatus; explanation: string }>

/** Minúsculas, espacios simples, apóstrofo recto y sin puntuación final. */
const normalize = (value: string) => value.normalize('NFC').trim().replace(/[’`´]/gu, "'").replace(/\s+/gu, ' ')
  .replace(/[.,;:!?¡¿]+$/u, '').toLocaleLowerCase()

/** Sin tildes ni diéresis; ß = ss. */
const stripMarks = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/gu, 'ss')
/** Alemán: «ae/oe/ue» escrito en lugar de «ä/ö/ü». */
const foldGerman = (value: string) => stripMarks(value).replace(/ae/gu, 'a').replace(/oe/gu, 'o').replace(/ue/gu, 'u')

/** Modos en los que el jugador escribe con el teclado: solo ahí se tolera el tipeo. */
const typedModes: ReadonlySet<VocabularyGameMode> = new Set(['immersion', 'complete', 'listening', 'conjugation'])

/** Distancia de Damerau-Levenshtein (incluye letras invertidas: «tabel» ↔ «table»). */
export function editDistance(a: string, b: string): number {
  const rows = a.length + 1, cols = b.length + 1
  const d: number[][] = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1)
    }
  }
  return d[a.length]![b.length]!
}

/**
 * Margen según el largo de la respuesta esperada:
 * hasta 4 letras no hay margen (cambiar una letra suele dar otra palabra),
 * de 5 a 7 letras se tolera un error, y desde 8 letras, dos.
 */
export function allowedTypos(expected: string): number {
  const letters = [...stripMarks(expected).replace(/[\s'-]/gu, '')].length
  return letters <= 4 ? 0 : letters <= 7 ? 1 : 2
}

type MatchKind = 'exact' | 'accents' | 'typo' | 'none'

function matchKind(actual: string, expected: string, languageId: LanguageId): MatchKind {
  if (actual === expected) return 'exact'
  if (stripMarks(actual) === stripMarks(expected)) return 'accents'
  if (languageId === 'de' && foldGerman(actual) === foldGerman(expected)) return 'accents'
  const distance = editDistance(stripMarks(actual), stripMarks(expected))
  return distance > 0 && distance <= allowedTypos(expected) ? 'typo' : 'none'
}

/** En conjugación se acepta escribir el pronombre delante («vos cantás»). */
function withoutPronoun(question: V39Question, actual: string, languageId: LanguageId): string {
  if (question.mode !== 'conjugation' || question.person < 0) return actual
  for (const pronoun of pronounVariants[languageId][question.person] ?? []) {
    // Francés: «j'ai parlé» se escribe sin espacio después del pronombre.
    if (pronoun.endsWith("'") && actual.startsWith(pronoun)) return actual.slice(pronoun.length).trim()
    if (actual.startsWith(pronoun + ' ')) return actual.slice(pronoun.length + 1).trim()
  }
  return actual
}

const accepted = (question: V39Question) => [question.expected, ...question.alternatives].map(normalize)
const rank: Readonly<Record<MatchKind, number>> = { exact: 0, accents: 1, typo: 2, none: 3 }

/** Cómo coincide lo escrito con lo esperado, aplicando la tolerancia solo donde corresponde. */
function typedMatch(question: V39Question, response: string, languageId: LanguageId): MatchKind {
  const actual = withoutPronoun(question, normalize(response), languageId)
  const valid = accepted(question)
  const kind = valid.map((expected) => matchKind(actual, expected, languageId)).sort((a, b) => rank[a] - rank[b])[0] ?? 'none'
  if (kind === 'exact' || kind === 'none') return kind
  // Nunca se acepta como «casi» algo que es otra palabra válida: otra forma del mismo verbo
  // («parlo» en vez de «parli») u otra palabra del vocabulario («casado» en vez de «cansado»).
  if (question.mode === 'conjugation') {
    const others = question.paradigm.flatMap((form) => expandAlternatives(form)).map(normalize)
      .filter((value) => !valid.some((expected) => stripMarks(expected) === stripMarks(value)))
    if (others.some((value) => stripMarks(value) === stripMarks(actual))) return 'none'
  } else if (kind === 'typo' && answerIsKnownWord(languageId, actual)) {
    return 'none'
  }
  return kind
}

export function evaluateV39Response(question: V39Question, response: string, languageId: LanguageId): V39Evaluation {
  const actual = normalize(response), expected = normalize(question.expected)
  if (!actual) return { status: 'not-evaluable', explanation: 'Respondé antes de comprobar.' }
  if (accepted(question).includes(actual)) return { status: 'correct', explanation: question.explanation }
  // La palabra bien escrita pero sin artículo, o con otro, no cuenta: el artículo es parte de la respuesta.
  if (articleProblem(question, response, languageId)) return { status: 'incorrect', explanation: question.explanation }
  if (typedModes.has(question.mode)) {
    const kind = typedMatch(question, response, languageId)
    if (kind !== 'none') return { status: 'correct', explanation: question.explanation }
    if (question.mode === 'conjugation') return { status: 'incorrect', explanation: question.explanation }
  }
  if (question.mode === 'order') return { status: 'incorrect', explanation: question.explanation }
  if (question.mode === 'scramble') {
    const actualLetters = [...actual].sort().join('')
    const expectedLetters = [...expected].sort().join('')
    if (actualLetters === expectedLetters) return { status: 'incorrect', explanation: question.explanation }
    return { status: 'not-evaluable', explanation: 'La respuesta no usa exactamente las letras del desafío.' }
  }
  if (question.mode === 'grammar' || question.options.some((option) => normalize(option.text) === actual)) {
    return { status: 'incorrect', explanation: question.explanation }
  }
  if (answerIsKnownWord(languageId, actual)) return { status: 'incorrect', explanation: question.explanation }
  return { status: 'not-evaluable', explanation: 'Esa forma no aparece en el vocabulario revisado de este ejercicio.' }
}

const toleranceCopy: Readonly<Record<LanguageId, Readonly<{ accents: string; typo: string }>>> = Object.freeze({
  'es-AR': { accents: 'Ojo con las tildes: se escribe «{w}».', typo: 'Casi: se escribe «{w}».' },
  en: { accents: 'Watch the accents: it is spelled “{w}”.', typo: 'Almost: it is spelled “{w}”.' },
  de: { accents: 'Achte auf Umlaute und Akzente: „{w}“.', typo: 'Fast: Es heißt „{w}“.' },
  it: { accents: 'Attenzione agli accenti: si scrive «{w}».', typo: 'Quasi: si scrive «{w}».' },
  'pt-BR': { accents: 'Atenção aos acentos: escreve-se “{w}”.', typo: 'Quase: escreve-se “{w}”.' },
  fr: { accents: 'Attention aux accents : on écrit « {w} ».', typo: 'Presque : on écrit « {w} ».' },
})

/** Si el sustantivo está bien pero falta el artículo o es otro. Solo en las preguntas que piden artículo. */
function articleProblem(question: V39Question, response: string, languageId: LanguageId): 'missing' | 'wrong' | '' {
  if (!question.article || !typedModes.has(question.mode)) return ''
  const given = splitArticle(languageId, normalize(response)), wanted = splitArticle(languageId, normalize(question.expected))
  if (given.article === wanted.article) return ''
  if (matchKind(given.noun, wanted.noun, languageId) === 'none') return ''
  return given.article ? 'wrong' : 'missing'
}

const articleCopy: Readonly<Record<LanguageId, Readonly<{ missing: string; wrong: string }>>> = Object.freeze({
  'es-AR': { missing: 'Falta el artículo: es «{w}».', wrong: 'La palabra está bien, pero el artículo es otro: «{w}».' },
  en: { missing: 'The article is missing: “{w}”.', wrong: 'Right word, wrong article: “{w}”.' },
  de: { missing: 'Der Artikel fehlt: „{w}“.', wrong: 'Das Wort stimmt, aber der Artikel nicht: „{w}“.' },
  it: { missing: 'Manca l’articolo: «{w}».', wrong: 'La parola è giusta, ma l’articolo no: «{w}».' },
  'pt-BR': { missing: 'Falta o artigo: “{w}”.', wrong: 'A palavra está certa, mas o artigo não: “{w}”.' },
  fr: { missing: 'Il manque l’article : « {w} ».', wrong: 'Le mot est juste, mais pas l’article : « {w} ».' },
})

/** Aviso cuando la respuesta falló solo por el artículo; vacío en el resto de los casos. */
export function articleNote(question: V39Question, response: string, languageId: LanguageId): string {
  const problem = articleProblem(question, response, languageId)
  return problem ? articleCopy[languageId][problem].replace('{w}', question.expected) : ''
}

/** Aviso que acompaña una respuesta aceptada con tolerancia; vacío si se escribió exacta. */
export function toleranceNote(question: V39Question, response: string, languageId: LanguageId): string {
  if (!typedModes.has(question.mode)) return ''
  const kind = typedMatch(question, response, languageId)
  if (kind !== 'accents' && kind !== 'typo') return ''
  return toleranceCopy[languageId][kind].replace('{w}', question.expected)
}

export function evaluateV39MemoryPair(question: V39Question, firstId: string, secondId: string): V39Evaluation {
  if (firstId === secondId) return { status: 'not-evaluable', explanation: 'Elegí dos tarjetas distintas.' }
  const expected = question.pairs.some((pair) => pair.id === firstId && pair.id === secondId)
  return expected
    ? { status: 'correct', explanation: question.explanation }
    : { status: 'incorrect', explanation: 'Esas tarjetas no forman una pareja palabra–sinónimo.' }
}

export function isV39Correct(question: V39Question, response: string): boolean {
  return normalize(response) === normalize(question.expected)
}

export function answerLabels(question: V39Question): Readonly<{ expected: string; explanation: string }> {
  return { expected: question.expected, explanation: question.explanation }
}
