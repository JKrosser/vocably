import { availableVerbs, conjugatePresent, italianIsc } from './conjugation.ts'

/**
 * Tiempos del indicativo, condicional y subjuntivo italianos para los verbos de conjugation.ts.
 * Formas con «/» marcan la concordancia de género del participio con «essere» («andato/a»):
 * en los ejercicios se acepta cualquiera de las dos.
 */

export type ItalianTense = 'presente' | 'passato-prossimo' | 'imperfetto' | 'futuro' | 'condizionale' | 'congiuntivo'

export const italianTenses: readonly Readonly<{ id: ItalianTense; label: string; note: string }>[] = Object.freeze([
  { id: 'presente', label: 'Presente', note: 'Acciones habituales o del momento: «Parlo italiano».' },
  { id: 'passato-prossimo', label: 'Passato prossimo', note: 'Pasado terminado, con «avere» o «essere» + participio: «Ho mangiato», «Sono andata».' },
  { id: 'imperfetto', label: 'Imperfetto', note: 'Pasado habitual, descripciones y acciones en curso: «Da bambino giocavo a calcio».' },
  { id: 'futuro', label: 'Futuro semplice', note: 'Futuro y suposiciones: «Domani partirò», «Saranno le dieci».' },
  { id: 'condizionale', label: 'Condizionale presente', note: 'Cortesía, deseos e hipótesis: «Vorrei un caffè».' },
  { id: 'congiuntivo', label: 'Congiuntivo presente', note: 'Después de «penso che», «voglio che», «è importante che»: «Penso che sia vero».' },
])

/** Verbos que forman el passato prossimo con «essere». */
const withEssere = new Set(['essere', 'andare', 'venire', 'stare', 'uscire', 'rimanere', 'arrivare', 'partire', 'tornare', 'entrare', 'restare', 'scendere'])

const participles: Readonly<Record<string, string>> = {
  essere: 'stato', fare: 'fatto', dire: 'detto', venire: 'venuto', prendere: 'preso', leggere: 'letto', scrivere: 'scritto', vedere: 'visto',
  correre: 'corso', vivere: 'vissuto', aprire: 'aperto', rimanere: 'rimasto', bere: 'bevuto', stare: 'stato', dare: 'dato', sapere: 'saputo',
  chiudere: 'chiuso', decidere: 'deciso', mettere: 'messo', perdere: 'perso', rispondere: 'risposto', chiedere: 'chiesto', vincere: 'vinto',
  spendere: 'speso', ridere: 'riso', scendere: 'sceso', offrire: 'offerto', soffrire: 'sofferto', conoscere: 'conosciuto',
  potere: 'potuto', volere: 'voluto', dovere: 'dovuto', tenere: 'tenuto', avere: 'avuto', andare: 'andato', uscire: 'uscito',
}

/** Raíz de futuro y condicional (sin terminación). */
const futureStems: Readonly<Record<string, string>> = {
  essere: 'sar', avere: 'avr', andare: 'andr', fare: 'far', dire: 'dir', venire: 'verr', potere: 'potr', volere: 'vorr', dovere: 'dovr',
  stare: 'star', dare: 'dar', sapere: 'sapr', bere: 'berr', tenere: 'terr', rimanere: 'rimarr', vedere: 'vedr', vivere: 'vivr',
}

const imperfectIrregular: Readonly<Record<string, readonly string[]>> = {
  essere: ['ero', 'eri', 'era', 'eravamo', 'eravate', 'erano'],
  fare: ['facevo', 'facevi', 'faceva', 'facevamo', 'facevate', 'facevano'],
  dire: ['dicevo', 'dicevi', 'diceva', 'dicevamo', 'dicevate', 'dicevano'],
  bere: ['bevevo', 'bevevi', 'beveva', 'bevevamo', 'bevevate', 'bevevano'],
}

const subjunctiveIrregular: Readonly<Record<string, readonly string[]>> = {
  essere: ['sia', 'sia', 'sia', 'siamo', 'siate', 'siano'], avere: ['abbia', 'abbia', 'abbia', 'abbiamo', 'abbiate', 'abbiano'],
  andare: ['vada', 'vada', 'vada', 'andiamo', 'andiate', 'vadano'], fare: ['faccia', 'faccia', 'faccia', 'facciamo', 'facciate', 'facciano'],
  dire: ['dica', 'dica', 'dica', 'diciamo', 'diciate', 'dicano'], venire: ['venga', 'venga', 'venga', 'veniamo', 'veniate', 'vengano'],
  potere: ['possa', 'possa', 'possa', 'possiamo', 'possiate', 'possano'], volere: ['voglia', 'voglia', 'voglia', 'vogliamo', 'vogliate', 'vogliano'],
  dovere: ['debba', 'debba', 'debba', 'dobbiamo', 'dobbiate', 'debbano'], stare: ['stia', 'stia', 'stia', 'stiamo', 'stiate', 'stiano'],
  dare: ['dia', 'dia', 'dia', 'diamo', 'diate', 'diano'], sapere: ['sappia', 'sappia', 'sappia', 'sappiamo', 'sappiate', 'sappiano'],
  uscire: ['esca', 'esca', 'esca', 'usciamo', 'usciate', 'escano'], bere: ['beva', 'beva', 'beva', 'beviamo', 'beviate', 'bevano'],
  tenere: ['tenga', 'tenga', 'tenga', 'teniamo', 'teniate', 'tengano'], rimanere: ['rimanga', 'rimanga', 'rimanga', 'rimaniamo', 'rimaniate', 'rimangano'],
}

const isc = italianIsc
const ending = (lemma: string) => lemma.slice(-3)
const stemOf = (lemma: string) => lemma.slice(0, -3)

function participle(lemma: string): string {
  if (participles[lemma]) return participles[lemma]!
  const end = ending(lemma), stem = stemOf(lemma)
  return stem + (end === 'are' ? 'ato' : end === 'ere' ? 'uto' : 'ito')
}

function futureStem(lemma: string): string {
  if (futureStems[lemma]) return futureStems[lemma]!
  const end = ending(lemma)
  let stem = stemOf(lemma)
  if (end === 'are') {
    if (/(ci|gi)$/u.test(stem)) stem = stem.slice(0, -1)          // mangiare → manger-
    else if (/[cg]$/u.test(stem)) stem += 'h'                      // cercare → cercher-
    return stem + 'er'
  }
  return stem + (end === 'ere' ? 'er' : 'ir')
}

function imperfect(lemma: string): readonly string[] {
  if (imperfectIrregular[lemma]) return imperfectIrregular[lemma]!
  const base = lemma.slice(0, -2) // parla-, crede-, dormi-
  return ['vo', 'vi', 'va', 'vamo', 'vate', 'vano'].map((suffix) => base + suffix)
}

function subjunctive(lemma: string): readonly string[] {
  if (subjunctiveIrregular[lemma]) return subjunctiveIrregular[lemma]!
  const end = ending(lemma), stem = stemOf(lemma)
  if (end === 'are') {
    const hard = /[cg]$/u.test(stem) ? 'h' : ''
    const soft = stem.endsWith('i') ? stem.slice(0, -1) : stem
    const singular = soft + hard + 'i'
    return [singular, singular, singular, soft + hard + 'iamo', soft + hard + 'iate', soft + hard + 'ino']
  }
  if (isc.has(lemma)) return [stem + 'isca', stem + 'isca', stem + 'isca', stem + 'iamo', stem + 'iate', stem + 'iscano']
  return [stem + 'a', stem + 'a', stem + 'a', stem + 'iamo', stem + 'iate', stem + 'ano']
}

const avere = ['ho', 'hai', 'ha', 'abbiamo', 'avete', 'hanno']
const essere = ['sono', 'sei', 'è', 'siamo', 'siete', 'sono']

function passatoProssimo(lemma: string): readonly string[] {
  const p = participle(lemma)
  if (!withEssere.has(lemma)) return avere.map((aux) => aux + ' ' + p)
  const root = p.slice(0, -1)
  return essere.map((aux, person) => aux + ' ' + (person < 3 ? root + 'o/a' : root + 'i/e'))
}

/** Formas de un verbo italiano en el tiempo pedido (una por persona: io, tu, lui/lei, noi, voi, loro). */
export function conjugateItalian(lemmaInput: string, tense: ItalianTense): readonly string[] | undefined {
  const lemma = lemmaInput.trim().toLocaleLowerCase('it')
  if (!availableVerbs('it').includes(lemma)) return undefined
  switch (tense) {
    case 'presente': return conjugatePresent('it', lemma)
    case 'passato-prossimo': return passatoProssimo(lemma)
    case 'imperfetto': return imperfect(lemma)
    case 'futuro': { const stem = futureStem(lemma); return ['ò', 'ai', 'à', 'emo', 'ete', 'anno'].map((suffix) => stem + suffix) }
    case 'condizionale': { const stem = futureStem(lemma); return ['ei', 'esti', 'ebbe', 'emmo', 'este', 'ebbero'].map((suffix) => stem + suffix) }
    case 'congiuntivo': return subjunctive(lemma)
  }
}

/** «sono andato/a» → ["sono andato", "sono andata"]; en francés, «suis allé(e)» → ["suis allé", "suis allée"]. */
export function expandAlternatives(form: string): readonly string[] {
  const optional = /^(.*?)\((\p{L}+)\)(\p{L}*)$/u.exec(form)
  if (optional) return [optional[1]! + optional[3]!, optional[1]! + optional[2]! + optional[3]!]
  const match = /^(.*?)(\p{L}+)\/(\p{L})$/u.exec(form)
  if (!match) return [form]
  const [, prefix, word, alternative] = match
  return [prefix! + word!, prefix! + word!.slice(0, -1) + alternative!]
}

/** Tiempos que entran en el minijuego según la dificultad del nivel. */
export function tensesForDifficulty(difficulty: number): readonly ItalianTense[] {
  if (difficulty <= 1) return ['presente']
  if (difficulty === 2) return ['presente', 'passato-prossimo']
  if (difficulty === 3) return ['presente', 'passato-prossimo', 'imperfetto', 'futuro']
  return ['passato-prossimo', 'imperfetto', 'futuro', 'condizionale', 'congiuntivo']
}
