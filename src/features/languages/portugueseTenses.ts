import { availableVerbs, conjugatePresent } from './conjugation.ts'

/**
 * Tiempos del portugués de Brasil para los verbos de conjugation.ts.
 * Cinco personas, como en el resto de la app: eu, você, ele/ela, nós, eles/elas.
 * El futuro es el de todos los días («vou falar»); el sintético («falarei») queda para la lectura.
 */

export type PortugueseTense = 'presente' | 'perfeito' | 'imperfeito' | 'futuro' | 'condicional' | 'subjuntivo'

export const portugueseTenses: readonly Readonly<{ id: PortugueseTense; label: string; note: string }>[] = Object.freeze([
  { id: 'presente', label: 'Presente', note: 'Acciones habituales o del momento: «Eu falo português».' },
  { id: 'perfeito', label: 'Pretérito perfeito', note: 'Pasado terminado; en Brasil se usa también donde el español dice «he hecho»: «Eu já comi».' },
  { id: 'imperfeito', label: 'Pretérito imperfeito', note: 'Pasado habitual, descripciones y acciones en curso: «Quando era criança, eu brincava na rua».' },
  { id: 'futuro', label: 'Futuro com «ir»', note: 'El futuro de la conversación: «ir» + infinitivo, sin «a»: «Amanhã eu vou viajar».' },
  { id: 'condicional', label: 'Futuro do pretérito', note: 'El condicional: cortesía, deseos e hipótesis: «Eu gostaria de um café».' },
  { id: 'subjuntivo', label: 'Presente do subjuntivo', note: 'Después de «espero que», «talvez», «tomara que»: «Espero que você venha».' },
])

const perfectIrregular: Readonly<Record<string, readonly string[]>> = {
  ser: ['fui', 'foi', 'foi', 'fomos', 'foram'], ir: ['fui', 'foi', 'foi', 'fomos', 'foram'],
  estar: ['estive', 'esteve', 'esteve', 'estivemos', 'estiveram'], ter: ['tive', 'teve', 'teve', 'tivemos', 'tiveram'],
  fazer: ['fiz', 'fez', 'fez', 'fizemos', 'fizeram'], dizer: ['disse', 'disse', 'disse', 'dissemos', 'disseram'],
  poder: ['pude', 'pôde', 'pôde', 'pudemos', 'puderam'], querer: ['quis', 'quis', 'quis', 'quisemos', 'quiseram'],
  vir: ['vim', 'veio', 'veio', 'viemos', 'vieram'], ver: ['vi', 'viu', 'viu', 'vimos', 'viram'], dar: ['dei', 'deu', 'deu', 'demos', 'deram'],
  saber: ['soube', 'soube', 'soube', 'soubemos', 'souberam'], trazer: ['trouxe', 'trouxe', 'trouxe', 'trouxemos', 'trouxeram'],
  pôr: ['pus', 'pôs', 'pôs', 'pusemos', 'puseram'],
}

const imperfectIrregular: Readonly<Record<string, readonly string[]>> = {
  ser: ['era', 'era', 'era', 'éramos', 'eram'], ter: ['tinha', 'tinha', 'tinha', 'tínhamos', 'tinham'],
  vir: ['vinha', 'vinha', 'vinha', 'vínhamos', 'vinham'], pôr: ['punha', 'punha', 'punha', 'púnhamos', 'punham'],
}

const subjunctiveIrregular: Readonly<Record<string, readonly string[]>> = {
  ser: ['seja', 'seja', 'seja', 'sejamos', 'sejam'], estar: ['esteja', 'esteja', 'esteja', 'estejamos', 'estejam'],
  ir: ['vá', 'vá', 'vá', 'vamos', 'vão'], dar: ['dê', 'dê', 'dê', 'demos', 'deem'], saber: ['saiba', 'saiba', 'saiba', 'saibamos', 'saibam'],
  querer: ['queira', 'queira', 'queira', 'queiramos', 'queiram'],
}

/** Raíz del condicional cuando no es el infinitivo entero. */
const conditionalStems: Readonly<Record<string, string>> = { fazer: 'far', dizer: 'dir', trazer: 'trar', pôr: 'por' }

const ending = (lemma: string) => lemma.slice(-2)
const stemOf = (lemma: string) => lemma.slice(0, -2)
/** sair, cair: la -i- lleva tilde cuando queda sola delante de otra vocal o cierra la forma (saí, saímos, saía). */
const hiatus = (lemma: string) => /air$/u.test(lemma)

/** La consonante final de la raíz se ajusta delante de -e: ficar → fiquei, chegar → cheguei, começar → comecei. */
function beforeE(stem: string): string {
  if (stem.endsWith('c')) return stem.slice(0, -1) + 'qu'
  if (stem.endsWith('g')) return stem + 'u'
  if (stem.endsWith('ç')) return stem.slice(0, -1) + 'c'
  return stem
}

function perfect(lemma: string): readonly string[] {
  if (perfectIrregular[lemma]) return perfectIrregular[lemma]!
  const stem = stemOf(lemma)
  if (ending(lemma) === 'ar') return [beforeE(stem) + 'ei', stem + 'ou', stem + 'ou', stem + 'amos', stem + 'aram']
  if (ending(lemma) === 'er') return [stem + 'i', stem + 'eu', stem + 'eu', stem + 'emos', stem + 'eram']
  if (hiatus(lemma)) return [stem + 'í', stem + 'iu', stem + 'iu', stem + 'ímos', stem + 'íram']
  return [stem + 'i', stem + 'iu', stem + 'iu', stem + 'imos', stem + 'iram']
}

function imperfect(lemma: string): readonly string[] {
  if (imperfectIrregular[lemma]) return imperfectIrregular[lemma]!
  const stem = stemOf(lemma)
  if (ending(lemma) === 'ar') return [stem + 'ava', stem + 'ava', stem + 'ava', stem + 'ávamos', stem + 'avam']
  if (hiatus(lemma)) return [stem + 'ía', stem + 'ía', stem + 'ía', stem + 'íamos', stem + 'íam']
  return [stem + 'ia', stem + 'ia', stem + 'ia', stem + 'íamos', stem + 'iam']
}

function conditional(lemma: string): readonly string[] {
  const stem = conditionalStems[lemma] ?? lemma
  return [stem + 'ia', stem + 'ia', stem + 'ia', stem + 'íamos', stem + 'iam']
}

/** El subjuntivo sale de la forma de «eu» del presente: tenho → tenha, faço → faça, durmo → durma. */
function subjunctive(lemma: string): readonly string[] {
  if (subjunctiveIrregular[lemma]) return subjunctiveIrregular[lemma]!
  const first = conjugatePresent('pt-BR', lemma)?.[0] ?? ''
  if (ending(lemma) === 'ar') {
    const stem = beforeE(stemOf(lemma))
    return [stem + 'e', stem + 'e', stem + 'e', stem + 'emos', stem + 'em']
  }
  const stem = first.endsWith('o') ? first.slice(0, -1) : stemOf(lemma)
  return [stem + 'a', stem + 'a', stem + 'a', stem + 'amos', stem + 'am']
}

const ir = ['vou', 'vai', 'vai', 'vamos', 'vão']

/** Formas de un verbo portugués en el tiempo pedido (una por persona: eu, você, ele/ela, nós, eles/elas). */
export function conjugatePortuguese(lemmaInput: string, tense: PortugueseTense): readonly string[] | undefined {
  const lemma = lemmaInput.trim().toLocaleLowerCase('pt')
  if (!availableVerbs('pt-BR').includes(lemma)) return undefined
  switch (tense) {
    case 'presente': return conjugatePresent('pt-BR', lemma)
    case 'perfeito': return perfect(lemma)
    case 'imperfeito': return imperfect(lemma)
    case 'futuro': return ir.map((form) => form + ' ' + lemma)
    case 'condicional': return conditional(lemma)
    case 'subjuntivo': return subjunctive(lemma)
  }
}

/** Tiempos que entran en el minijuego según la dificultad del nivel. */
export function portugueseTensesForDifficulty(difficulty: number): readonly PortugueseTense[] {
  if (difficulty <= 1) return ['presente']
  if (difficulty === 2) return ['presente', 'perfeito']
  if (difficulty === 3) return ['presente', 'perfeito', 'imperfeito', 'futuro']
  return ['perfeito', 'imperfeito', 'futuro', 'condicional', 'subjuntivo']
}
