import italianWords from 'an-array-of-italian-words/words.json' with { type: 'json' }
import type { CorrectionChange, CorrectionOutput } from '../contract.ts'
import { availableVerbs } from '../../conjugation.ts'
import { conjugateItalian, italianTenses, type ItalianTense } from '../../italianTenses.ts'

/**
 * Corrector de italiano basado en reglas, pensado para hispanohablantes.
 * Aplica solo los cambios inequívocos (artículos, contracciones, acentos obligatorios,
 * concordancia sujeto–verbo, interferencias del español, signos de puntuación y erratas
 * con una única corrección posible). Lo dudoso queda como sugerencia, sin tocar el texto.
 */

type Candidate = CorrectionChange & { applied: boolean }

let dictionary: Set<string> | undefined
let byLength: Map<number, string[]> | undefined
/** La lista guarda las palabras sin tildes («citta», «perche»). */
const plain = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('it')
function words(): Set<string> {
  if (!dictionary) {
    dictionary = new Set((italianWords as string[]).map(plain))
    byLength = new Map()
    for (const word of dictionary) {
      const list = byLength.get(word.length) ?? []
      list.push(word)
      byLength.set(word.length, list)
    }
  }
  return dictionary
}

const matchCase = (original: string, replacement: string) =>
  original[0] && original[0] !== original[0].toLocaleLowerCase('it') ? replacement[0]!.toLocaleUpperCase('it') + replacement.slice(1) : replacement

// ── Palabras que llevan tilde obligatoria (la lista de palabras no las distingue) ──
const accented: Readonly<Record<string, string>> = {
  perche: 'perché', perchè: 'perché', poiche: 'poiché', poichè: 'poiché', benche: 'benché', benchè: 'benché', finche: 'finché', finchè: 'finché',
  affinche: 'affinché', affinchè: 'affinché', nonche: 'nonché', nonchè: 'nonché', sè: 'sé', piu: 'più', gia: 'già', cosi: 'così', percio: 'perciò',
  puo: 'può', giu: 'giù', cioe: 'cioè', caffe: 'caffè', citta: 'città', universita: 'università', liberta: 'libertà', verita: 'verità', eta: 'età',
  qualita: 'qualità', possibilita: 'possibilità', societa: 'società', attivita: 'attività', novita: 'novità', felicita: 'felicità', realta: 'realtà',
  difficolta: 'difficoltà', curiosita: 'curiosità', specialita: 'specialità', opportunita: 'opportunità', comunita: 'comunità', identita: 'identità',
  lunedi: 'lunedì', martedi: 'martedì', mercoledi: 'mercoledì', giovedi: 'giovedì', venerdi: 'venerdì', tribu: 'tribù', virtu: 'virtù',
  gioventu: 'gioventù', lassu: 'lassù', laggiu: 'laggiù', quaggiu: 'quaggiù', pero: 'però', sara: 'sarà', avra: 'avrà', fara: 'farà', potra: 'potrà',
  dovra: 'dovrà', andra: 'andrà', verra: 'verrà', vorra: 'vorrà', sapra: 'saprà', ventitre: 'ventitré', trentatre: 'trentatré', pò: "po'",
}

// ── Palabras del español que suelen colarse ──
const spanish: Readonly<Record<string, string>> = {
  y: 'e', es: 'è', muy: 'molto', mucho: 'molto', mucha: 'molta', que: 'che', el: 'il', los: 'i', las: 'le', hay: "c'è", porque: 'perché',
  también: 'anche', tambien: 'anche', cuando: 'quando', donde: 'dove', bueno: 'buono', buena: 'buona', gracias: 'grazie', hola: 'ciao', yo: 'io',
  nosotros: 'noi', ellos: 'loro', ahora: 'adesso', siempre: 'sempre', nunca: 'mai', todo: 'tutto', todos: 'tutti', entonces: 'allora', aquí: 'qui',
  aqui: 'qui', ayer: 'ieri', mañana: 'domani', manana: 'domani', hoy: 'oggi', muchas: 'molte', muchos: 'molti',
}

// ── Artículos y contracciones ──
const contractions: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  di: { il: 'del', lo: 'dello', la: 'della', i: 'dei', gli: 'degli', le: 'delle', "l'": "dell'" },
  a: { il: 'al', lo: 'allo', la: 'alla', i: 'ai', gli: 'agli', le: 'alle', "l'": "all'" },
  da: { il: 'dal', lo: 'dallo', la: 'dalla', i: 'dai', gli: 'dagli', le: 'dalle', "l'": "dall'" },
  in: { il: 'nel', lo: 'nello', la: 'nella', i: 'nei', gli: 'negli', le: 'nelle', "l'": "nell'" },
  su: { il: 'sul', lo: 'sullo', la: 'sulla', i: 'sui', gli: 'sugli', le: 'sulle', "l'": "sull'" },
}
const contracted = new Set(Object.values(contractions).flatMap((row) => Object.values(row)).filter((value) => !value.endsWith("'")))
const masculineInA = new Set(['problema', 'tema', 'sistema', 'programma', 'cinema', 'clima', 'pianeta', 'poeta', 'papa', 'dramma', 'panorama', 'schema',
  'diploma', 'telegramma', 'pigiama', 'dilemma', 'enigma', 'idioma', 'collega', 'atleta', 'artista', 'giornalista', 'turista', 'dentista', 'pilota', 'profeta',
  'barista', 'autista', 'pianista', 'tassista', 'musicista', 'regista', 'farmacista', 'sofà', 'teorema', 'trauma', 'carisma', 'aroma', 'fantasma'])
const feminineInO = new Set(['mano', 'radio', 'foto', 'moto', 'auto', 'eco', 'dinamo', 'biro'])
const masculineVowel = new Set(['altro', 'amico', 'uomo', 'anno', 'albero', 'esempio', 'errore', 'ufficio', 'aereo', 'inverno', 'autobus', 'ospedale',
  'animale', 'orologio', 'occhio', 'uccello', 'argomento', 'appartamento', 'ospite', 'ombrello', 'insegnante', 'impiegato'])
const feminineVowel = new Set(['altra', 'amica', 'idea', 'ora', 'isola', 'estate', 'arte', 'acqua', 'aula', 'ombra', 'opera', 'occasione', 'università',
  'esperienza', 'offerta', 'azienda', 'insalata', 'automobile', 'attività', 'immagine', 'impresa', 'avventura', 'entrata', 'uscita', 'email'])

const startsWithVowel = (word: string) => /^[aeiouàèéìòóù]/iu.test(word)
/** Comienzos que piden «lo / uno / gli»: s + consonante, z, gn, ps, pn, x, y. */
const specialOnset = (word: string) => /^(s[^aeiouàèéìòóù]|z|gn|ps|pn|x|y)/iu.test(word)

// ── Auxiliares «ho / ha / hanno» ──
const haveNext = new Set(['fame', 'sete', 'freddo', 'caldo', 'paura', 'sonno', 'bisogno', 'tempo', 'ragione', 'torto', 'fretta', 'voglia', 'anni', 'un', 'una',
  'due', 'tre', 'molti', 'molte', 'molto', 'molta', 'tanto', 'tanta', 'già', 'sempre', 'mai', 'detto', 'fatto', 'visto', 'preso', 'messo', 'scritto', 'letto',
  'chiesto', 'risposto', 'perso', 'vinto', 'aperto', 'bevuto', 'un\'', 'una', 'il', 'la', 'lo', 'i', 'le', 'gli', 'niente', 'nulla', 'qualcosa', 'ancora'])
const irregularParticiples = new Set(['fatto', 'detto', 'visto', 'preso', 'letto', 'scritto', 'messo', 'aperto', 'chiuso', 'perso', 'speso', 'risposto', 'chiesto', 'deciso', 'vinto', 'scelto', 'rotto', 'bevuto', 'offerto', 'sofferto', 'acceso', 'spento', 'corso', 'vissuto', 'conosciuto', 'promesso', 'permesso', 'tradotto', 'prodotto', 'mosso', 'dipinto', 'pianto', 'riso', 'rimasto', 'nato', 'morto', 'stato'])
const participle = (word: string) => irregularParticiples.has(word) || (word.length > 4 && /(ato|ata|ati|ate|uto|uta|uti|ute|ito|ita|iti|ite)$/u.test(word))

// ── «e» / «è» ──
const beforeIs = new Set(['lui', 'lei', 'questo', 'questa', 'quello', 'quella', 'chi', 'cosa', 'dove', 'come', 'ciò', 'tutto', 'tutta', 'non', 'qui', 'lì', 'là', 'che', 'quale', 'qual', 'quanto'])
const afterIs = new Set(['molto', 'troppo', 'così', 'già', 'stato', 'stata', 'vero', 'vera', 'bello', 'bella', 'buono', 'buona', 'facile', 'difficile',
  'importante', 'possibile', 'impossibile', 'un', 'una', 'il', 'la', 'lo', 'mio', 'mia', 'tuo', 'tua', 'suo', 'sua', 'nostro', 'nostra', 'qui', 'lì', 'là',
  'a', 'in', 'di', 'da', 'per', 'sempre', 'ancora', 'proprio', 'tanto', 'più', 'meno', 'vicino', 'lontano', 'pronto', 'pronta', 'aperto', 'aperta', 'chiuso',
  'chiusa', 'giusto', 'giusta', 'tardi', 'presto', 'normale', 'strano', 'strana', 'meglio', 'peggio', 'ora', 'successo', 'arrivato', 'arrivata', 'andato', 'andata'])
const adjectiveLike = (word: string) => word.length > 4 && /(oso|osa|ale|ile|ante|ente|ato|ata|uto|uta|ito|ita)$/u.test(word)

// ── Sujeto → persona ──
const subjectPerson: Readonly<Record<string, number>> = { io: 0, tu: 1, lui: 2, lei: 2, noi: 3, voi: 4, loro: 5 }
const clitics = new Set(['mi', 'ti', 'si', 'ci', 'vi', 'lo', 'la', 'li', 'le', 'ne', 'gli', 'non'])
const prepositions = new Set(['con', 'per', 'di', 'a', 'da', 'in', 'su', 'tra', 'fra', 'senza', 'verso', 'come', 'secondo', 'tranne', 'contro', 'dopo', 'prima', 'presso'])
type Reading = { lemma: string; person: number; tense: ItalianTense }
let formIndex: ReadonlyMap<string, readonly Reading[]> | undefined
/** Formas de una sola palabra de todos los tiempos simples → verbo, persona y tiempo. */
function buildFormIndex(): ReadonlyMap<string, readonly Reading[]> {
  const index = new Map<string, Reading[]>()
  for (const lemma of availableVerbs('it')) {
    for (const tense of ['presente', 'imperfetto', 'futuro', 'condizionale', 'congiuntivo'] as const) {
      conjugateItalian(lemma, tense)?.forEach((form, person) => {
        const list = index.get(form) ?? []
        list.push({ lemma, person, tense })
        index.set(form, list)
      })
    }
  }
  return index
}
const personName = ['primera persona singular', 'segunda persona singular', 'tercera persona singular', 'primera persona plural', 'segunda persona plural', 'tercera persona plural']

type Token = { text: string; lower: string; start: number; end: number }
function tokenize(text: string): Token[] {
  const tokens: Token[] = []
  for (const match of text.matchAll(/\p{L}+(?:'(?=\p{L}))?|\p{L}+'/gu)) {
    const start = match.index ?? 0
    tokens.push({ text: match[0], lower: match[0].toLocaleLowerCase('it'), start, end: start + match[0].length })
  }
  return tokens
}

/** Candidatos a distancia 1 (una letra de más, de menos, cambiada o dos letras invertidas). */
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
  if (a === b) return false
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1
  if (a.length === b.length) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1)
}
const doubledDifference = (a: string, b: string) => a.replace(/(\p{L})\1/gu, '$1') === b.replace(/(\p{L})\1/gu, '$1')

export function correctItalian(text: string): CorrectionOutput & { suggestions: readonly CorrectionChange[] } {
  const known = words()
  formIndex ??= buildFormIndex()
  const forms = formIndex
  const tokens = tokenize(text)
  const candidates: Candidate[] = []
  const add = (start: number, end: number, replacement: string, explanation: string, applied = true) => {
    const original = text.slice(start, end)
    if (original === replacement && applied) return
    candidates.push({ start, end, replacement, explanation, applied })
  }

  // 1. Expresiones fijas con apóstrofo
  for (const match of text.matchAll(/\b(qual)'\s?(è|e)(?!\p{L})/giu)) add(match.index!, match.index! + match[0].length, matchCase(match[0], 'qual è'), '«Qual è» se escribe sin apóstrofo: «qual» no se apostrofa, se trunca.')
  for (const match of text.matchAll(/\b(un) (pò|po)(?!['\p{L}])/giu)) add(match.index!, match.index! + match[0].length, matchCase(match[0], "un po'"), "«Un po'» lleva apóstrofo (viene de «poco»), nunca tilde.")
  for (const match of text.matchAll(/\b([cC])'e(?!\p{L})/gu)) add(match.index!, match.index! + match[0].length, match[1] + "'è", "«C'è» (hay) lleva tilde: es «ci» + «è».")
  for (const match of text.matchAll(/(^|[^\p{L}])([eE])'(?=\s|$)/gu)) {
    const start = match.index! + match[1]!.length
    add(start, start + 2, match[2] === 'E' ? 'È' : 'è', 'El verbo «è» se escribe con tilde, no con apóstrofo.')
  }

  /** ¿La palabra anterior a «e» es un sustantivo precedido de artículo o posesivo («la città», «il problema»)? */
  const beforeSubject = (index: number) => {
    const noun = tokens[index - 1], determiner = tokens[index - 2]
    const determiners = ['il', 'lo', 'la', 'i', 'gli', 'le', 'questo', 'questa', 'quel', 'quella', 'mio', 'mia', 'tuo', 'tua', 'suo', 'sua', 'nostro', 'nostra']
    if (!noun) return false
    if (/^l'/iu.test(noun.lower)) return true
    return Boolean(determiner && determiners.includes(determiner.lower) && /^\s+$/u.test(text.slice(determiner.end, noun.start)))
  }
  tokens.forEach((token, index) => {
    const previous = tokens[index - 1], next = tokens[index + 1]
    const adjacent = (a: Token | undefined, b: Token | undefined) => a && b && /^\s+$/u.test(text.slice(a.end, b.start))
    const lower = token.lower

    // 1b. «piacere» concuerda con lo que gusta: «mi piace il libro», «mi piacciono i libri»
    const pleasure: Record<string, [string, string]> = { piace: ['piace', 'piacciono'], piacciono: ['piace', 'piacciono'], piaceva: ['piaceva', 'piacevano'], piacevano: ['piaceva', 'piacevano'], piacerebbe: ['piacerebbe', 'piacerebbero'], piacerebbero: ['piacerebbe', 'piacerebbero'] }
    if (pleasure[lower] && previous && adjacent(previous, token) && ['mi', 'ti', 'gli', 'le', 'ci', 'vi', 'non'].includes(previous.lower)) {
      let look = index + 1
      while (tokens[look] && ['molto', 'tanto', 'davvero', 'proprio', 'anche', 'tantissimo', 'moltissimo', 'ancora', 'più', 'poco', 'troppo'].includes(tokens[look]!.lower)) look += 1
      const what = tokens[look]
      const [singular, plural] = pleasure[lower]!
      if (what && !/[.!?;]/u.test(text.slice(token.end, what.start))) {
        const pluralThing = ['i', 'gli', 'le', 'questi', 'queste', 'quei', 'quegli', 'quelle', 'tutti', 'tutte', 'molti', 'molte', 'tanti', 'tante', 'miei', 'mie', 'tuoi', 'tue', 'suoi', 'sue', 'nostri', 'nostre', 'vostri', 'vostre'].includes(what.lower)
        const singularThing = ['il', 'lo', 'la', "l'", 'un', 'uno', 'una', "un'", 'questo', 'questa', 'quel', 'quello', 'quella'].includes(what.lower) || /(are|ere|ire)$/u.test(what.lower)
        if (pluralThing && lower !== plural) add(token.start, token.end, matchCase(token.text, plural), `«Piacere» concuerda con lo que gusta, que acá es plural («${what.text} …»): «${plural}».`)
        else if (singularThing && lower !== singular) add(token.start, token.end, matchCase(token.text, singular), `«Piacere» concuerda con lo que gusta, que acá es singular («${what.text} …»): «${singular}».`)
      }
    }

    // 1c. «c'è» con singular, «ci sono» con plural
    if (lower === "c'" && next?.lower === 'è' && next.start === token.end) {
      let look = index + 2
      while (tokens[look] && ['molto', 'tanto', 'ancora', 'sempre', 'anche', 'già', 'solo'].includes(tokens[look]!.lower)) look += 1
      const what = tokens[look]
      if (what && ['i', 'gli', 'le', 'molti', 'molte', 'tanti', 'tante', 'troppi', 'troppe', 'alcuni', 'alcune', 'due', 'tre', 'quattro', 'cinque', 'dieci', 'cento', 'parecchi', 'parecchie', 'pochi', 'poche'].includes(what.lower)) {
        add(token.start, next.end, matchCase(token.text, 'ci sono'), `Con un plural («${what.text} …») se usa «ci sono»; «c'è» es solo para el singular.`)
      }
    }
    if (lower === 'ci' && next?.lower === 'sono' && adjacent(token, next)) {
      const what = tokens[index + 2]
      if (what && adjacent(next, what) && ['un', 'uno', 'una', "un'"].includes(what.lower)) add(token.start, next.end, matchCase(token.text, "c'è"), `Con un singular («${what.text} …») se usa «c'è».`)
    }

    // 2. Interferencias del español
    if (spanish[lower] && !(lower === 'e')) {
      add(token.start, token.end, matchCase(token.text, spanish[lower]!), `«${token.text}» es español; en italiano se dice «${spanish[lower]}».`)
      return
    }
    // 3. Tildes obligatorias
    if (accented[lower] && !(['sara', 'pero'].includes(lower) && token.text[0] !== lower[0])) {
      const replacement = accented[lower]!
      const why = lower === 'pero' ? '«Pero» sin tilde es el peral. Si querías decir «pero», en italiano es «ma»; «però» significa «sin embargo».'
        : `Se escribe con tilde final: «${replacement}».`
      add(token.start, token.end, matchCase(token.text, lower === 'pero' ? 'ma' : replacement), why)
      return
    }
    // 4. Contracciones: «di il» → «del», «a la» → «alla»
    if (contractions[lower] && next && adjacent(token, next) && contractions[lower]![next.lower]) {
      const merged = contractions[lower]![next.lower]!
      add(token.start, next.end, matchCase(token.text, merged), `En italiano «${lower} + ${next.lower}» se une en una sola palabra: «${merged}».`)
      return
    }
    // 4b. «nel il», «della la»: la preposición articulada ya incluye el artículo
    if (contracted.has(lower) && next && adjacent(token, next) && ['il', 'lo', 'la', 'i', 'gli', 'le'].includes(next.lower)) {
      add(token.start, next.end, token.text, `«${token.text}» ya incluye el artículo; sobra «${next.text}».`)
      return
    }
    // 5. Artículo según la palabra siguiente
    const article = lower, nextLower = next?.lower ?? ''
    if (next && adjacent(token, next) && ['il', 'lo', 'la', 'i', 'un', 'una', "un'"].includes(article) && !(previous && contractions[previous.lower]?.[article] && adjacent(previous, token))) {
      const nounEndsA = nextLower.endsWith('a') && !masculineInA.has(nextLower) && known.has(plain(nextLower))
      const nounEndsO = nextLower.endsWith('o') && !feminineInO.has(nextLower) && known.has(plain(nextLower))
      if (article === 'un\'' && masculineVowel.has(nextLower)) add(token.start, token.end, matchCase(token.text, 'un'), `«${next.text}» es masculino: va «un» sin apóstrofo.`)
      else if (article === 'un' && feminineVowel.has(nextLower)) add(token.start, next.end, matchCase(token.text, "un'") + next.text, `«${next.text}» es femenino: delante de vocal, «una» se apostrofa («un'»).`)
      else if (article === 'una' && startsWithVowel(nextLower)) add(token.start, next.end, matchCase(token.text, "un'") + next.text, 'Delante de vocal, «una» se apostrofa: «un\'».')
      else if ((article === 'il' || article === 'lo' || article === 'la') && startsWithVowel(nextLower)) add(token.start, next.end, matchCase(token.text, "l'") + next.text, `Delante de vocal el artículo se apostrofa: «l'${next.text}».`)
      else if (article === 'i' && (startsWithVowel(nextLower) || specialOnset(nextLower))) add(token.start, token.end, matchCase(token.text, 'gli'), `Delante de vocal o de «s + consonante», «z», «gn», «ps» el plural masculino es «gli».`)
      else if (article === 'il' && specialOnset(nextLower)) add(token.start, token.end, matchCase(token.text, 'lo'), `Delante de «s + consonante», «z», «gn» o «ps» se usa «lo»: «lo ${next.text}».`)
      else if (article === 'un' && specialOnset(nextLower)) add(token.start, token.end, matchCase(token.text, 'uno'), `Delante de «s + consonante», «z», «gn» o «ps» se usa «uno»: «uno ${next.text}».`)
      else if (article === 'il' && nounEndsA && !specialOnset(nextLower)) add(token.start, token.end, matchCase(token.text, 'la'), `«${next.text}» parece femenino (termina en -a): va «la». Si es un sustantivo masculino como «problema», ignorá este cambio.`, false)
      else if (article === 'la' && nounEndsO) add(token.start, token.end, matchCase(token.text, 'il'), `«${next.text}» parece masculino (termina en -o): va «il».`, false)
      else if (article === 'una' && nounEndsO) add(token.start, token.end, matchCase(token.text, 'un'), `«${next.text}» parece masculino (termina en -o): va «un».`, false)
    }
    // 6. «o / a / anno» que deberían ser «ho / ha / hanno»
    const nextWantsHave = next && adjacent(token, next) && (haveNext.has(nextLower) || participle(nextLower))
    if (nextWantsHave && previous && adjacent(previous, token)) {
      const p = previous.lower
      const oAsHave = ['io', 'non', 'ne', 'ci', 'lo', 'la', 'li', 'le', 'gli', 'mi', 'ti', 'già', 'e', 'ma', 'poi', 'anche', 'quando', 'appena', 'perché', 'ieri', 'oggi', 'stamattina', 'stasera', 'sempre', 'mai', 'appena'].includes(p) && (!['e', 'ieri', 'oggi', 'stamattina', 'stasera', 'sempre', 'mai'].includes(p) || participle(nextLower))
      if (lower === 'o' && oAsHave) add(token.start, token.end, matchCase(token.text, 'ho'), 'Es el verbo «avere»: «io ho» se escribe con h.')
      if (lower === 'a' && ['lui', 'lei', 'chi', 'non', 'nessuno', 'ognuno', 'ne', 'ci', 'lo', 'la', 'gli', 'le'].includes(p)) add(token.start, token.end, matchCase(token.text, 'ha'), 'Es el verbo «avere»: «lui/lei ha» se escribe con h.')
      if (lower === 'anno' && ['loro', 'non', 'ne', 'ci', 'li', 'le', 'gli', 'che'].includes(p)) add(token.start, token.end, matchCase(token.text, 'hanno'), '«Anno» es el sustantivo (año). El verbo es «hanno».')
    }
    // 7. «e» que debería ser «è»
    if (lower === 'e' && previous && next && adjacent(previous, token) && adjacent(token, next) && beforeIs.has(previous.lower) && (afterIs.has(nextLower) || adjectiveLike(nextLower))) {
      add(token.start, token.end, token.text === 'E' ? 'È' : 'è', '«E» sin tilde es «y». El verbo («es») es «è».')
    }
    // 7b. «la città e molto bella»: sujeto con artículo + «e» + adjetivo o «che»
    const strongAfter = new Set(['molto', 'troppo', 'così', 'già', 'stato', 'stata', 'vero', 'vera', 'bello', 'bella', 'buono', 'buona', 'facile', 'difficile', 'importante', 'possibile', 'impossibile', 'sempre', 'ancora', 'che', 'davvero', 'proprio'])
    const subjectStart = beforeSubject(index)
    if (lower === 'e' && previous && next && adjacent(previous, token) && adjacent(token, next) && !beforeIs.has(previous.lower) && subjectStart && strongAfter.has(nextLower)) {
      add(token.start, token.end, token.text === 'E' ? 'È' : 'è', '«E» sin tilde es «y». Acá es el verbo («es»): «è».')
    }
    // 8. Concordancia sujeto–verbo
    if (subjectPerson[lower] !== undefined && !(previous && (prepositions.has(previous.lower) || ['e', 'ed', 'o', 'né'].includes(previous.lower)))
      && !(next && ['e', 'ed', 'o'].includes(next.lower))) {
      let verb = next, gap = 1
      while (verb && clitics.has(verb.lower) && gap < 3) { verb = tokens[index + 1 + gap]; gap += 1 }
      const readings = verb ? forms.get(verb.lower) : undefined
      const person = subjectPerson[lower]!
      if (verb && readings && !readings.some((reading) => reading.person === person) && /^[\s\p{L}]*$/u.test(text.slice(token.end, verb.start))) {
        const { lemma, tense } = readings[0]!
        const right = conjugateItalian(lemma, tense)?.[person]
        const tenseName = italianTenses.find((entry) => entry.id === tense)?.label.toLocaleLowerCase('it') ?? tense
        if (right) add(verb.start, verb.end, matchCase(verb.text, right), `Con «${lower}» el verbo «${lemma}» va en ${personName[person]} (${tenseName}): «${right}».`)
      }
    }
  })

  // 9. Ortografía: palabras que no están en el diccionario
  const touched = (token: Token) => candidates.some((c) => c.start < token.end && token.start < c.end)
  tokens.forEach((token, index) => {
    const word = token.lower.replace(/'$/u, '')
    if (word.length < 4 || touched(token) || /'/u.test(word)) return
    const sentenceStart = index === 0 || /[.!?]\s*$/u.test(text.slice(0, token.start))
    if (!sentenceStart && token.text[0] !== token.text[0]!.toLocaleLowerCase('it')) return // nombre propio
    if (known.has(plain(word)) || forms.has(word)) return
    const near = nearWords(plain(word))
    if (!near.length) {
      add(token.start, token.end, token.text, `«${token.text}» no figura en el diccionario. Revisá cómo se escribe.`, false)
      return
    }
    const doubled = near.filter((candidate) => doubledDifference(candidate, plain(word)))
    const best = doubled.length === 1 ? doubled : near.length === 1 ? near : []
    if (best.length === 1) {
      add(token.start, token.end, matchCase(token.text, best[0]!), doubled.length === 1
        ? `Error de consonante doble: se escribe «${best[0]}».`
        : `«${token.text}» no figura en el diccionario; lo más probable es «${best[0]}».`)
    } else {
      const options = near.slice(0, 3).map((value) => `«${value}»`).join(', ')
      add(token.start, token.end, token.text, `«${token.text}» no figura en el diccionario. ¿Quisiste decir ${options}?`, false)
    }
  })

  // 10. Espacios y mayúsculas
  const sentenceStarts = new Set<number>()
  for (const match of text.matchAll(/[ \t]+([,.;:!?])/gu)) add(match.index!, match.index! + match[0].length, match[1]!, 'Sin espacio antes del signo de puntuación.')
  for (const match of text.matchAll(/([,;:])(?=\p{L})/gu)) add(match.index!, match.index! + 1, match[1] + ' ', 'Falta un espacio después del signo de puntuación.')
  for (const match of text.matchAll(/(^\s*|[.!?]\s+)(\p{Ll})/gu)) {
    const start = match.index! + match[1]!.length
    sentenceStarts.add(start)
    add(start, start + 1, match[2]!.toLocaleUpperCase('it'), 'Mayúscula al comienzo de la oración.')
  }

  // Sin superposiciones: gana la primera regla que tocó ese tramo.
  const accepted: Candidate[] = []
  for (const candidate of candidates.sort((a, b) => a.start - b.start)) {
    if (accepted.some((other) => candidate.start < other.end && other.start < candidate.end)) continue
    if (sentenceStarts.has(candidate.start) && candidate.applied && /^\p{Ll}/u.test(candidate.replacement)) candidate.replacement = candidate.replacement[0]!.toLocaleUpperCase('it') + candidate.replacement.slice(1)
    accepted.push(candidate)
  }
  const changes = accepted.filter((c) => c.applied).map(({ start, end, replacement, explanation }) => ({ start, end, replacement, explanation }))
  const suggestions = accepted.filter((c) => !c.applied).map(({ start, end, replacement, explanation }) => ({ start, end, replacement, explanation }))
  let correctedText = text
  for (const change of [...changes].sort((a, b) => b.start - a.start)) correctedText = correctedText.slice(0, change.start) + change.replacement + correctedText.slice(change.end)
  return { correctedText, changes, suggestions }
}
