import germanWords from 'an-array-of-german-words/words.json' with { type: 'json' }
import nounData from './nouns.json' with { type: 'json' }
import type { CorrectionChange, CorrectionOutput } from '../contract.ts'
import { availableVerbs } from '../../conjugation.ts'
import { conjugateGerman, germanParticiple, germanTenses, type GermanTense } from '../../germanTenses.ts'

/**
 * Corrector de alemán basado en reglas, pensado para hispanohablantes.
 * Aplica solo los cambios inequívocos (mayúscula de sustantivos tras artículo, «dass», comas antes de
 * subordinadas, auxiliar «sein», concordancia sujeto–verbo, artículo según el género, «seit/seid»,
 * diéresis y «ß», interferencias del español). Lo dudoso queda como sugerencia, sin tocar el texto.
 *
 * Sustantivos y género: extracto de german-words-dict (Morphy / korrekturen.de, CC BY-SA 4.0).
 */

type Candidate = CorrectionChange & { applied: boolean }
type Gender = 'm' | 'f' | 'n'
type Noun = { word: string; gender: Gender; plural: string }

let dictionary: Set<string> | undefined
let byLength: Map<number, string[]> | undefined
function words(): Set<string> {
  if (!dictionary) {
    dictionary = new Set((germanWords as string[]).map((word) => word.toLocaleLowerCase('de')))
    byLength = new Map()
    for (const word of dictionary) {
      const list = byLength.get(word.length) ?? []
      list.push(word)
      byLength.set(word.length, list)
    }
  }
  return dictionary
}

let nouns: Map<string, Noun> | undefined
let pluralNouns: Map<string, Noun> | undefined
function nounIndex(): Map<string, Noun> {
  if (!nouns) {
    nouns = new Map(); pluralNouns = new Map()
    for (const line of nounData as string[]) {
      const [word = '', gender = 'n', rawPlural = ''] = line.split(' ')
      const plural = rawPlural === '=' ? word : rawPlural.startsWith('+') ? word + rawPlural.slice(1) : rawPlural
      const noun = { word, gender: gender as Gender, plural }
      nouns.set(word.toLocaleLowerCase('de'), noun)
      if (plural) pluralNouns.set(plural.toLocaleLowerCase('de'), noun)
      // Dativo plural: se agrega -n salvo que el plural ya termine en -n o -s («den Jahren», «den Kindern»).
      if (plural && !/[ns]$/u.test(plural)) pluralNouns.set((plural + 'n').toLocaleLowerCase('de'), noun)
    }
  }
  return nouns
}

/** Artículo definido de un sustantivo alemán («die Verachtung»), si está en la lista. */
export function germanArticle(word: string): 'der' | 'die' | 'das' | undefined {
  if (!/^\p{Lu}/u.test(word) || /\s/u.test(word)) return undefined
  const noun = nounIndex().get(word.toLocaleLowerCase('de'))
  return noun ? ({ m: 'der', f: 'die', n: 'das' } as const)[noun.gender] : undefined
}

const upperFirst = (value: string) => value ? value[0]!.toLocaleUpperCase('de') + value.slice(1) : value
const isUpper = (value: string) => Boolean(value[0]) && value[0] !== value[0]!.toLocaleLowerCase('de')
const matchCase = (original: string, replacement: string) => isUpper(original) ? upperFirst(replacement) : replacement

// ── Palabras del español que suelen colarse ──
const spanish: Readonly<Record<string, string>> = {
  y: 'und', muy: 'sehr', pero: 'aber', porque: 'weil', también: 'auch', tambien: 'auch', gracias: 'danke', hola: 'hallo', con: 'mit', para: 'für',
  pues: 'also', ahora: 'jetzt', siempre: 'immer', nunca: 'nie', hoy: 'heute', ayer: 'gestern', mañana: 'morgen', manana: 'morgen', yo: 'ich',
}
/** Ortografía antigua o simplificada que tiene una sola forma correcta. */
const fixedSpelling: Readonly<Record<string, string>> = {
  daß: 'dass', muß: 'muss', mußt: 'musst', mußte: 'musste', wußte: 'wusste', läßt: 'lässt', laß: 'lass', schluß: 'Schluss', kuß: 'Kuss', fluß: 'Fluss',
  gross: 'groß', grosse: 'große', grossen: 'großen', grosser: 'großer', strasse: 'Straße', strassen: 'Straßen', weiss: 'weiß', heisst: 'heißt',
  heissen: 'heißen', heisse: 'heiße', fussball: 'Fußball', fuss: 'Fuß', spass: 'Spaß', gruss: 'Gruß', grüsse: 'Grüße', süss: 'süß', draussen: 'draußen',
  aussen: 'außen', ausser: 'außer', schliessen: 'schließen', fliessen: 'fließen', geniessen: 'genießen', bisschen: 'bisschen', bißchen: 'bisschen',
  fur: 'für', uber: 'über', konnen: 'können', mussen: 'müssen', durfen: 'dürfen', mochten: 'möchten', mochtest: 'möchtest', mude: 'müde', fruh: 'früh',
  zuruck: 'zurück', naturlich: 'natürlich', grun: 'grün', hore: 'höre', horen: 'hören', madchen: 'Mädchen', ofter: 'öfter',
  tschuss: 'tschüss', tschüß: 'tschüss', ubung: 'Übung', fruhstuck: 'Frühstück', gemuse: 'Gemüse', kuche: 'Küche', schuler: 'Schüler',
  gluck: 'Glück', spater: 'später', wahrend: 'während', mogen: 'mögen', moglich: 'möglich', nachste: 'nächste', nachsten: 'nächsten',
}

// ── Determinantes: tras ellos viene un sustantivo (o un adjetivo + sustantivo) ──
const determiners = new Set(['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'kein', 'keine', 'keinen', 'keinem', 'keiner',
  'mein', 'meine', 'meinen', 'meinem', 'meiner', 'dein', 'deine', 'deinen', 'deinem', 'deiner', 'sein', 'seine', 'seinen', 'seinem', 'seiner', 'ihre', 'ihren', 'ihrem',
  'unser', 'unsere', 'unseren', 'unserem', 'euer', 'eure', 'euren', 'eurem', 'dieser', 'diese', 'dieses', 'diesen', 'diesem', 'jeder', 'jede', 'jedes', 'jeden', 'jedem',
  'im', 'am', 'zum', 'zur', 'vom', 'beim', 'ins', 'ans', 'aufs', 'viele', 'vielen', 'einige', 'mehrere', 'alle', 'welche', 'welcher', 'welches', 'manche'])
const numberWords = new Set(['zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'zwanzig', 'hundert', 'viele', 'wenige', 'einige', 'mehrere', 'paar', 'beide', 'beiden'])
const articleOnly = new Set(['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines'])
const dativePrepositions = new Set(['mit', 'von', 'zu', 'bei', 'aus', 'nach', 'seit', 'gegenüber', 'ab'])
const accusativePrepositions = new Set(['für', 'durch', 'gegen', 'ohne', 'um'])
/** Partículas de verbos separables que vuelven a pegarse al verbo al final de la subordinada. */
const separableParticles = new Set(['an', 'auf', 'aus', 'ab', 'ein', 'mit', 'vor', 'zu', 'zurück', 'los', 'weg', 'fern', 'fest', 'her', 'hin', 'nach', 'teil', 'statt', 'zusammen', 'weiter', 'kennen', 'heim', 'vorbei'])
const subjectPronouns = new Set(['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'man'])
const frontedAdverbs = new Set(['heute', 'morgen', 'gestern', 'jetzt', 'dann', 'danach', 'später', 'oft', 'manchmal', 'immer', 'nie', 'leider', 'deshalb', 'deswegen', 'trotzdem', 'außerdem', 'hier', 'dort', 'da', 'zuerst', 'endlich', 'vielleicht', 'natürlich', 'normalerweise', 'abends', 'morgens', 'nachmittags', 'samstags', 'sonntags', 'bald', 'schon', 'damals', 'sonst', 'also', 'plötzlich', 'zum', 'am'])
const clauseSubordinators = new Set(['weil', 'dass', 'wenn', 'ob', 'obwohl', 'als', 'damit', 'nachdem', 'bevor', 'falls', 'sobald', 'während', 'bis', 'seitdem', 'sodass'])
/** Adjetivo declinado tras un determinante («der große Hund»). */
const notAdjectives = new Set(['er', 'sie', 'es', 'wir', 'ihr', 'der', 'die', 'den', 'dem', 'des', 'eine', 'einen', 'einem', 'einer', 'eines', 'keine', 'meine', 'deine', 'seine', 'ihre', 'unsere', 'eure', 'diese', 'jede', 'alle', 'sehr', 'mehr', 'aber', 'oder', 'wieder', 'immer', 'hier', 'gerne', 'gern', 'heute', 'gestern', 'schon', 'dann', 'wenn', 'denn', 'weder', 'jeder', 'dieser', 'keiner', 'unser', 'euer', 'ihnen', 'ihm', 'ihn', 'uns', 'euch'])
const declinedAdjective = (word: string) => word.length > 3 && !notAdjectives.has(word) && /(e|en|er|es|em)$/u.test(word) && words().has(word) && !nounIndex().has(word)

// ── Pronombres sujeto → personas posibles ──
const subjectPersons: Readonly<Record<string, readonly number[]>> = { ich: [0], du: [1], er: [2], es: [2], sie: [2, 5], wir: [3], ihr: [4], man: [2] }
const personName = ['primera persona singular (ich)', 'segunda persona singular (du)', 'tercera persona singular (er/sie/es)', 'primera persona plural (wir)', 'segunda persona plural (ihr)', 'tercera persona plural (sie/Sie)']

type Reading = { lemma: string; person: number; tense: GermanTense }
let formIndex: ReadonlyMap<string, readonly Reading[]> | undefined
function buildFormIndex(): ReadonlyMap<string, readonly Reading[]> {
  const index = new Map<string, Reading[]>()
  for (const lemma of availableVerbs('de')) {
    for (const tense of ['praesens', 'praeteritum', 'konjunktiv2'] as const) {
      conjugateGerman(lemma, tense)?.forEach((form, person) => {
        if (/\s/u.test(form)) return
        const list = index.get(form) ?? []
        list.push({ lemma, person, tense })
        index.set(form, list)
      })
    }
  }
  return index
}

// ── Perfekt con «sein» ──
const seinParticiples = new Map<string, string>()
for (const lemma of ['gehen', 'kommen', 'fahren', 'laufen', 'fliegen', 'schwimmen', 'springen', 'steigen', 'sterben', 'reisen', 'passieren', 'rennen', 'bleiben', 'werden', 'sein']) {
  seinParticiples.set(germanParticiple(lemma), lemma)
}
const habenToSein: Readonly<Record<string, string>> = { habe: 'bin', hast: 'bist', hat: 'ist', haben: 'sind', habt: 'seid', hatte: 'war', hattest: 'warst', hatten: 'waren', hattet: 'wart' }

// ── «dass» ──
const thatVerbs = /^(glaube|glaubst|glaubt|glauben|denke|denkst|denkt|denken|weiß|weißt|wissen|wisst|hoffe|hoffst|hofft|hoffen|sage|sagst|sagt|sagen|finde|findest|findet|finden|meine|meinst|meint|meinen|wusste|dachte|sagte|hoffte|glaubte|sicher|froh|schade|klar|wichtig|möglich|gut|schön|sicher|traurig|stolz|überzeugt)$/u
const subordinators = new Set(['weil', 'dass', 'obwohl', 'damit', 'nachdem', 'bevor', 'ob', 'sodass', 'falls'])
const beforeSubordinator = new Set(['und', 'oder', 'sowie', 'als', 'auch', 'so', 'je', 'nur', 'selbst', 'sogar', 'aber', 'denn', 'ohne', 'statt', 'anstatt', 'außer'])
const subjectStarters = new Set(['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'man', 'der', 'die', 'das', 'ein', 'eine', 'mein', 'meine', 'dein', 'deine', 'sein', 'seine', 'unser', 'unsere', 'alle', 'niemand', 'jemand', 'jeder', 'keiner', 'nichts', 'dieser', 'diese'])

type Token = { text: string; lower: string; start: number; end: number }
function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  for (const match of text.matchAll(/\p{L}+/gu)) {
    const start = match.index ?? 0
    tokens.push({ text: match[0], lower: match[0].toLocaleLowerCase('de'), start, end: start + match[0].length })
  }
  return tokens
}

function nearWords(word: string): string[] {
  words()
  const result: string[] = []
  for (const length of [word.length - 1, word.length, word.length + 1]) {
    for (const candidate of byLength!.get(length) ?? []) {
      if (candidate[0] !== word[0] && candidate[0] !== word[1]) continue
      if (withinOne(word, candidate)) result.push(candidate)
      if (result.length > 12) return result
    }
  }
  return result
}
function withinOne(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1
  if (a.length === b.length) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1)
}
/** «fur» → «für», «ae/oe/ue» → «ä/ö/ü», «ss» → «ß»: una sola variante válida. */
function umlautVariants(word: string): string[] {
  const variants = new Set<string>()
  const swaps: [RegExp, string][] = [[/ae/gu, 'ä'], [/oe/gu, 'ö'], [/ue/gu, 'ü'], [/ss/gu, 'ß']]
  for (const [pattern, replacement] of swaps) for (const match of word.matchAll(pattern)) variants.add(word.slice(0, match.index) + replacement + word.slice(match.index! + match[0].length))
  for (let index = 0; index < word.length; index += 1) {
    const umlaut = ({ a: 'ä', o: 'ö', u: 'ü' } as Record<string, string>)[word[index]!]
    if (umlaut) variants.add(word.slice(0, index) + umlaut + word.slice(index + 1))
  }
  return [...variants].filter((variant) => words().has(variant) || nounIndex().has(variant))
}

/** Sustantivos que coinciden con palabras muy comunes de otra clase (números, adverbios, infinitivos, adjetivos). */
const commonNonNouns = new Set(['aber', 'hoch', 'morgen', 'abend', 'mittag', 'nacht', 'heute', 'recht', 'schuld', 'angst', 'leid', 'ernst', 'gut', 'weg', 'ende', 'mal', 'mitte',
  'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'hundert', 'tausend'])
function ambiguousNoun(noun: Noun): boolean {
  const lower = noun.word.toLocaleLowerCase('de')
  if (commonNonNouns.has(lower)) return true
  if (noun.gender === 'n' && lower.endsWith('en')) return true // infinitivo sustantivado («das Essen»)
  const base = lower.replace(/(e|en|er|es|em)$/u, '')
  return base !== lower && base.length > 2 && words().has(base) && !nounIndex().has(base)
}

const genderName = { m: 'masculino', f: 'femenino', n: 'neutro' } as const

export function correctGerman(text: string): CorrectionOutput & { suggestions: readonly CorrectionChange[] } {
  const known = words()
  const nounsByLower = nounIndex()
  formIndex ??= buildFormIndex()
  const forms = formIndex
  const tokens = tokenize(text)
  const candidates: Candidate[] = []
  const add = (start: number, end: number, replacement: string, explanation: string, applied = true) => {
    const original = text.slice(start, end)
    if (original === replacement && applied) return
    candidates.push({ start, end, replacement, explanation, applied })
  }
  const adjacent = (a: Token | undefined, b: Token | undefined) => Boolean(a && b && /^\s+$/u.test(text.slice(a.end, b.start)))
  const sameClause = (a: Token, b: Token) => !/[.!?;:,]/u.test(text.slice(a.end, b.start))
  const isSentenceStart = (token: Token) => /(^|[.!?:]\s*)$/u.test(text.slice(0, token.start).trimEnd() === '' ? '' : text.slice(0, token.start).replace(/\s+$/u, ''))
  const isKnownVerbForm = (lower: string) => forms.has(lower) || availableVerbs('de').includes(lower) || [...seinParticiples.keys()].includes(lower)
  /** ¿La palabra siguiente es un sustantivo (con mayúscula, o reconocible y no ambiguo)? */
  const nounLike = (next: Token | undefined): boolean => {
    if (!next) return false
    if (isUpper(next.text)) return true
    const noun = nounsByLower.get(next.lower) ?? pluralNouns!.get(next.lower)
    return Boolean(noun && !isKnownVerbForm(next.lower) && !ambiguousNoun(noun))
  }

  tokens.forEach((token, index) => {
    const previous = tokens[index - 1], next = tokens[index + 1]
    const lower = token.lower

    // 1. Interferencias del español y ortografía fija
    if (spanish[lower]) {
      add(token.start, token.end, matchCase(token.text, spanish[lower]!), `«${token.text}» es español; en alemán se dice «${spanish[lower]}».`)
      return
    }
    if (fixedSpelling[lower]) {
      const replacement = fixedSpelling[lower]!
      const why = /ß/u.test(lower) && /ss/u.test(replacement) ? `Desde la reforma ortográfica, después de vocal corta va «ss»: «${replacement}».`
        : /ß/u.test(replacement) ? `Después de vocal larga o diptongo se escribe «ß»: «${replacement}».`
          : `Falta la diéresis (Umlaut): «${replacement}».`
      add(token.start, token.end, isUpper(replacement) ? replacement : matchCase(token.text, replacement), why)
      return
    }

    // 1b. «mochte» (pasado de mögen) en lugar de «möchte» (quisiera)
    if (lower === 'mochte') add(token.start, token.end, matchCase(token.text, 'möchte'), 'Si querías decir «quisiera / me gustaría», es «möchte», con diéresis. «Mochte» es el pasado de «mögen» («me gustaba»).', false)

    // 2. «seit» / «seid»
    if (lower === 'seit' && previous?.lower === 'ihr' && adjacent(previous, token)) {
      add(token.start, token.end, matchCase(token.text, 'seid'), '«Seid» es el verbo sein con «ihr» («ihr seid»); «seit» es la preposición «desde».')
      return
    }
    if (lower === 'seid' && previous?.lower !== 'ihr' && next && (/^\d/u.test(text.slice(token.end).trim()) || ['gestern', 'heute', 'wann', 'langem', 'kurzem', 'dem', 'der', 'einem', 'einer', 'jahren', 'monaten', 'wochen', 'tagen', 'stunden', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'vielen', 'einigen', 'mehreren', 'letztem', 'letzter', 'damals', 'anfang', 'januar', 'februar', 'märz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'].includes(next.lower))) {
      add(token.start, token.end, matchCase(token.text, 'seit'), '«Seit» (desde, hace) se escribe con t; «seid» es el verbo sein con «ihr».')
      return
    }

    // 3. «das» → «dass» después de verbos de opinión o expresiones como «Ich bin sicher»
    if (lower === 'das' && previous && thatVerbs.test(previous.lower) && next && subjectStarters.has(next.lower) && /^\s*,?\s*$/u.test(text.slice(previous.end, token.start))) {
      const hasComma = text.slice(previous.end, token.start).includes(',')
      if (hasComma) add(token.start, token.end, 'dass', '«Dass» (que) introduce una subordinada; «das» es artículo o pronombre.')
      else add(previous.end, token.end, ', dass', '«Dass» (que) introduce una subordinada y va con coma delante.')
      return
    }

    // 4. Coma antes de las subordinadas
    if (subordinators.has(lower) && previous && next && !/[.!?,;:]/u.test(text.slice(token.end, next.start)) && !beforeSubordinator.has(previous.lower) && !text.slice(previous.end, token.start).includes(',') && /^\s+$/u.test(text.slice(previous.end, token.start))
      && !(lower === 'ob' && ['egal'].includes(previous.lower))) {
      add(previous.end, token.start, ', ', `Antes de «${lower}» va coma: en alemán las subordinadas siempre se separan con coma.`)
    }

    // 5. Mayúscula de sustantivos después de un determinante (o de determinante + adjetivo)
    if (!isUpper(token.text) && nounsByLower.has(lower)) {
      const afterDeterminer = previous && adjacent(previous, token) && determiners.has(previous.lower)
      const beforePrevious = tokens[index - 2]
      const afterAdjective = previous && beforePrevious && adjacent(previous, token) && adjacent(beforePrevious, previous) && determiners.has(beforePrevious.lower) && declinedAdjective(previous.lower)
      const noun = nounsByLower.get(lower)!
      // Si después viene otro sustantivo, esta palabra es un adjetivo («einem kleinen Hotel»).
      const nounFollows = nounLike(next)
      const afterVerbOrPreposition = previous && adjacent(previous, token) && (forms.has(previous.lower) || ['mit', 'ohne', 'für', 'aus', 'von', 'zu'].includes(previous.lower))
      if ((afterDeterminer || afterAdjective) && !nounFollows && !isKnownVerbForm(lower)) {
        add(token.start, token.end, noun.word, `Los sustantivos se escriben siempre con mayúscula: «${noun.word}».`)
      } else if (afterVerbOrPreposition && !nounFollows && !ambiguousNoun(noun) && !isKnownVerbForm(lower) && lower.length > 3 && !determiners.has(lower)) {
        add(token.start, token.end, noun.word, `Si «${token.text}» es el sustantivo «${noun.word}», va con mayúscula.`, false)
      }
    }
    const pluralOnly = pluralNouns!.get(lower)
    const pluralBefore = previous && adjacent(previous, token) && (determiners.has(previous.lower) || numberWords.has(previous.lower)
      || (tokens[index - 2] && adjacent(tokens[index - 2], previous) && determiners.has(tokens[index - 2]!.lower) && declinedAdjective(previous.lower)))
    const nounAfterPlural = nounLike(next)
    if (!isUpper(token.text) && !nounsByLower.has(lower) && pluralOnly && !nounAfterPlural && !ambiguousNoun(pluralOnly) && pluralBefore && !isKnownVerbForm(lower)) {
      add(token.start, token.end, upperFirst(lower), `Los sustantivos se escriben siempre con mayúscula: «${upperFirst(lower)}».`)
    }

    // 6. Artículo según el género del sustantivo
    if (articleOnly.has(lower) && next && adjacent(token, next) && !(previous && adjacent(previous, token) && (dativePrepositions.has(previous.lower) || accusativePrepositions.has(previous.lower)))) {
      const noun = nounsByLower.get(next.lower)
      const isPluralForm = noun ? noun.plural.toLocaleLowerCase('de') === next.lower : false
      if (noun && !isPluralForm) {
        const dative = previous && dativePrepositions.has(previous.lower) && adjacent(previous, token)
        const g = noun.gender
        if (lower === 'das' && g === 'f') add(token.start, token.end, matchCase(token.text, 'die'), `«${noun.word}» es femenino: «die ${noun.word}».`)
        else if (lower === 'das' && g === 'm') add(token.start, token.end, matchCase(token.text, 'der'), `«${noun.word}» es masculino: «der ${noun.word}» (en acusativo, «den ${noun.word}»).`, false)
        else if (lower === 'die' && g === 'n') add(token.start, token.end, matchCase(token.text, 'das'), `«${noun.word}» es neutro: «das ${noun.word}». «Die» solo va con femeninos o con plurales.`)
        else if (lower === 'die' && g === 'm') add(token.start, token.end, matchCase(token.text, 'der'), `«${noun.word}» es masculino: «der ${noun.word}» (en acusativo, «den ${noun.word}»). «Die» solo va con femeninos o con plurales.`, false)
        else if (lower === 'der' && g === 'n') add(token.start, token.end, matchCase(token.text, dative ? 'dem' : 'das'), dative ? `«${noun.word}» es neutro y «${previous!.lower}» rige dativo: «dem ${noun.word}».` : `«${noun.word}» es neutro: «das ${noun.word}».`)
        else if (lower === 'ein' && g === 'f') add(token.start, token.end, matchCase(token.text, dative ? 'einer' : 'eine'), `«${noun.word}» es femenino: «${dative ? 'einer' : 'eine'} ${noun.word}».`)
        else if (lower === 'eine' && g === 'n') add(token.start, token.end, matchCase(token.text, 'ein'), `«${noun.word}» es neutro: «ein ${noun.word}».`)
        else if (lower === 'eine' && g === 'm') add(token.start, token.end, matchCase(token.text, 'ein'), `«${noun.word}» es masculino: «ein ${noun.word}» (en acusativo, «einen ${noun.word}»).`, false)
        else if (lower === 'einen' && g !== 'm' && !dative) add(token.start, token.end, matchCase(token.text, g === 'f' ? 'eine' : 'ein'), `«Einen» solo va con masculinos en acusativo; «${noun.word}» es ${genderName[g]}: «${g === 'f' ? 'eine' : 'ein'} ${noun.word}».`)
      }
    }

    // 7. Perfekt de verbos de movimiento con «haben» → «sein»
    const seinLemma = seinParticiples.get(lower)
    if (seinLemma && lower !== 'gefallen') {
      for (let back = index - 1; back >= Math.max(0, index - 8); back -= 1) {
        const candidate = tokens[back]!
        if (!sameClause(candidate, token)) break
        const replacement = habenToSein[candidate.lower]
        if (replacement) {
          add(candidate.start, candidate.end, matchCase(candidate.text, replacement), `«${seinLemma}» forma el Perfekt con «sein»: «${replacement} … ${token.text}».`)
          break
        }
      }
    }

    // 8. Concordancia sujeto–verbo: pronombre + verbo («ich gehst») o verbo + pronombre en la inversión («Heute gehst ich»)
    const persons = subjectPersons[lower]
    const startsClause = !previous || isSentenceStart(token) || /,\s*$/u.test(text.slice(0, token.start)) || ['und', 'aber', 'oder', 'denn'].includes(previous.lower)
    if (persons && startsClause && next && adjacent(token, next)) {
      const readings = forms.get(next.lower)
      if (readings && !readings.some((reading) => persons.includes(reading.person))) {
        const { lemma, tense } = readings[0]!
        const person = persons[0]!
        const right = conjugateGerman(lemma, tense)?.[person]
        const tenseName = germanTenses.find((entry) => entry.id === tense)?.label ?? tense
        if (right) add(next.start, next.end, matchCase(next.text, right), `Con «${lower}» el verbo «${lemma}» va en ${personName[person]} (${tenseName}): «${right}».`)
      }
    }
    if ((lower === 'ich' || lower === 'du' || lower === 'wir') && previous && adjacent(previous, token) && !isSentenceStart(previous)) {
      const readings = forms.get(previous.lower)
      const beforeVerb = tokens[index - 2]
      const verbSecond = beforeVerb && (isSentenceStart(beforeVerb) || /,\s*$/u.test(text.slice(0, beforeVerb.start)))
      if (readings && verbSecond && !readings.some((reading) => persons!.includes(reading.person))) {
        const { lemma, tense } = readings[0]!
        const right = conjugateGerman(lemma, tense)?.[persons![0]!]
        if (right) add(previous.start, previous.end, matchCase(previous.text, right), `Con «${lower}» el verbo «${lemma}» va en ${personName[persons![0]!]}: «${right}».`)
      }
    }
  })

  // 8b. Orden de la oración y caso después de preposiciones
  const finite = (token: Token | undefined) => Boolean(token && (forms.has(token.lower) || ['bin', 'bist', 'ist', 'sind', 'seid', 'habe', 'hast', 'hat', 'haben', 'habt', 'war', 'waren', 'hatte', 'hatten'].includes(token.lower)))
  const clauseEndIndex = (from: number) => {
    let last = from
    for (let index = from + 1; index < tokens.length; index += 1) {
      if (/[.!?;:,]/u.test(text.slice(tokens[index - 1]!.end, tokens[index]!.start))) break
      if (['und', 'oder', 'aber', 'denn', 'sondern'].includes(tokens[index]!.lower)) break
      last = index
    }
    return last
  }
  /** Longitud del sujeto que empieza en «from»: pronombre, nombre propio o determinante (+ adjetivo) + sustantivo. */
  const subjectLength = (from: number): number => {
    const first = tokens[from]
    if (!first) return 0
    if (subjectPronouns.has(first.lower) || (isUpper(first.text) && !nounsByLower.has(first.lower) && !forms.has(first.lower))) return 1
    if (determiners.has(first.lower) || numberWords.has(first.lower)) {
      for (let length = 2; length <= 4; length += 1) {
        const candidate = tokens[from + length - 1]
        if (candidate && isUpper(candidate.text) && !forms.has(candidate.lower)) return length
      }
    }
    return 0
  }
  tokens.forEach((token, index) => {
    // Subordinada: el verbo conjugado va al final («…, weil ich müde bin»).
    if (clauseSubordinators.has(token.lower) && !(token.lower === 'als' && !/,\s*$/u.test(text.slice(0, token.start)) && index > 0) && !(token.lower === 'bis' && !subjectLength(index + 1))) {
      const length = subjectLength(index + 1)
      const verb = tokens[index + 1 + length]
      const end = clauseEndIndex(index)
      if (length && verb && finite(verb) && index + 1 + length < end) {
        const restStart = tokens[index + 2 + length]!, last = tokens[end]!
        const particle = separableParticles.has(last.lower) && end > index + 2 + length
        const rest = particle ? text.slice(restStart.start, tokens[end - 1]!.end) : text.slice(restStart.start, last.end)
        const verbAtEnd = particle ? last.text + verb.text : verb.text
        add(verb.start, last.end, rest + ' ' + verbAtEnd, particle
          ? `Después de «${token.lower}» el verbo conjugado va al final, y la partícula del verbo separable se le vuelve a pegar: «… ${verbAtEnd}».`
          : `Después de «${token.lower}» el verbo conjugado va al final de la oración: «… ${rest.split(/\s+/u).slice(-1)[0]} ${verb.text}».`)
      }
    }
    // Oración principal: el verbo va en segunda posición («Heute gehe ich», «Wenn …, komme ich»).
    const startOfSentence = index === 0 || /[.!?]\s*$/u.test(text.slice(0, token.start))
    const afterSubordinateClause = index > 0 && /,\s*$/u.test(text.slice(0, token.start)) && (() => {
      for (let back = index - 1; back >= 0; back -= 1) {
        const before = tokens[back]!
        if (back === 0 || /[.!?]\s*$/u.test(text.slice(0, before.start))) return clauseSubordinators.has(before.lower) && before.lower !== 'als'
      }
      return false
    })()
    const fronted = (startOfSentence && frontedAdverbs.has(token.lower) && !['zum', 'am'].includes(token.lower)) ? index + 1 : afterSubordinateClause ? index : -1
    if (fronted >= 0) {
      const pronoun = tokens[fronted], verb = tokens[fronted + 1]
      if (pronoun && verb && subjectPronouns.has(pronoun.lower) && pronoun.lower !== 'sie' && finite(verb) && /^\s+$/u.test(text.slice(pronoun.end, verb.start)) && (fronted === index || /^\s+$/u.test(text.slice(token.end, pronoun.start)))) {
        add(pronoun.start, verb.end, matchCase(pronoun.text, verb.text.toLocaleLowerCase('de')) + ' ' + pronoun.text.toLocaleLowerCase('de'), fronted === index
          ? 'Cuando la oración empieza con una subordinada, la principal arranca con el verbo: «…, komme ich».'
          : `El verbo conjugado va en segunda posición: si la oración empieza con «${token.text}», después viene el verbo y luego el sujeto.`)
      }
    }
    // Caso después de preposición: mit/von/zu/bei/aus/nach/seit → dativo; für/durch/gegen/ohne/um → acusativo.
    const article = tokens[index + 1]
    const dative = dativePrepositions.has(token.lower), accusative = accusativePrepositions.has(token.lower)
    if ((dative || accusative) && article && articleOnly.has(article.lower) && /^\s+$/u.test(text.slice(token.end, article.start))) {
      let nounToken = tokens[index + 2]
      if (nounToken && !isUpper(nounToken.text) && declinedAdjective(nounToken.lower)) nounToken = tokens[index + 3]
      const noun = nounToken ? nounsByLower.get(nounToken.lower) : undefined
      if (noun && noun.plural.toLocaleLowerCase('de') !== nounToken!.lower) {
        const definite = ['der', 'die', 'das', 'den', 'dem', 'des'].includes(article.lower)
        const expected = dative
          ? (noun.gender === 'f' ? (definite ? 'der' : 'einer') : (definite ? 'dem' : 'einem'))
          : (noun.gender === 'm' ? (definite ? 'den' : 'einen') : noun.gender === 'f' ? (definite ? 'die' : 'eine') : (definite ? 'das' : 'ein'))
        if (article.lower !== expected) {
          add(article.start, article.end, matchCase(article.text, expected), `«${token.lower}» pide ${dative ? 'dativo' : 'acusativo'} y «${noun.word}» es ${genderName[noun.gender]}: «${token.lower} ${expected} ${noun.word}».`)
        }
      }
    }
  })

  // 9. Ortografía: diéresis, «ß» y palabras que no están en el diccionario
  const touched = (token: Token) => candidates.some((c) => c.start < token.end && token.start < c.end)
  tokens.forEach((token, index) => {
    const word = token.lower
    if (word.length < 3 || touched(token)) return
    const sentenceStart = index === 0 || /[.!?]\s*$/u.test(text.slice(0, token.start))
    if (known.has(word) || nounsByLower.has(word) || forms.has(word) || pluralNouns!.has(word)) return
    if (!sentenceStart && isUpper(token.text) && !nounsByLower.has(word)) {
      // Puede ser un nombre propio o un compuesto que la lista no trae: solo se sugiere si hay una variante con diéresis.
      const variants = umlautVariants(word)
      if (variants.length === 1) add(token.start, token.end, upperFirst(variants[0]!), `Falta la diéresis o la «ß»: «${upperFirst(variants[0]!)}».`)
      return
    }
    const variants = umlautVariants(word)
    if (variants.length === 1) {
      const fixed = nounsByLower.get(variants[0]!)?.word ?? variants[0]!
      add(token.start, token.end, isUpper(fixed) ? fixed : matchCase(token.text, fixed), `Falta la diéresis o la «ß»: «${fixed}».`)
      return
    }
    if (word.length < 4) return
    const near = nearWords(word)
    if (near.length === 1) add(token.start, token.end, matchCase(token.text, near[0]!), `«${token.text}» no figura en el diccionario; lo más probable es «${near[0]}».`, false)
    else if (near.length > 1) add(token.start, token.end, token.text, `«${token.text}» no figura en el diccionario. ¿Quisiste decir ${near.slice(0, 3).map((value) => `«${value}»`).join(', ')}?`, false)
  })

  // 10. Espacios y mayúsculas
  const sentenceStarts = new Set<number>()
  for (const match of text.matchAll(/[ \t]+([,.;:!?])/gu)) add(match.index!, match.index! + match[0].length, match[1]!, 'Sin espacio antes del signo de puntuación.')
  for (const match of text.matchAll(/([,;:])(?=\p{L})/gu)) add(match.index!, match.index! + 1, match[1] + ' ', 'Falta un espacio después del signo de puntuación.')
  for (const match of text.matchAll(/(^\s*|[.!?]\s+)(\p{Ll})/gu)) {
    const start = match.index! + match[1]!.length
    sentenceStarts.add(start)
    add(start, start + 1, match[2]!.toLocaleUpperCase('de'), 'Mayúscula al comienzo de la oración.')
  }

  const accepted: Candidate[] = []
  for (const candidate of candidates.sort((a, b) => a.start - b.start || Number(b.applied) - Number(a.applied))) {
    if (accepted.some((other) => candidate.start < other.end && other.start < candidate.end)) continue
    if (sentenceStarts.has(candidate.start) && candidate.applied && /^\p{Ll}/u.test(candidate.replacement)) candidate.replacement = upperFirst(candidate.replacement)
    accepted.push(candidate)
  }
  const changes = accepted.filter((c) => c.applied).map(({ start, end, replacement, explanation }) => ({ start, end, replacement, explanation }))
  const suggestions = accepted.filter((c) => !c.applied).map(({ start, end, replacement, explanation }) => ({ start, end, replacement, explanation }))
  let correctedText = text
  for (const change of [...changes].sort((a, b) => b.start - a.start)) correctedText = correctedText.slice(0, change.start) + change.replacement + correctedText.slice(change.end)
  return { correctedText, changes, suggestions }
}
