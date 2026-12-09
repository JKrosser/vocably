import { availableVerbs, conjugatePresent } from './conjugation.ts'

/**
 * Tiempos del inglés para los verbos de conjugation.ts.
 * Cinco personas, como en el resto de la app: I, you, he/she/it, we, they.
 */
export type EnglishTense = 'present' | 'past' | 'continuous' | 'perfect' | 'future' | 'conditional'

export const englishTenses: readonly Readonly<{ id: EnglishTense; label: string; note: string }>[] = Object.freeze([
  { id: 'present', label: 'Present simple', note: 'Hábitos y hechos. Solo cambia la tercera persona, que suma «-s»: «She works here».' },
  { id: 'past', label: 'Past simple', note: 'Pasado terminado, con momento dicho o sobreentendido: «I worked yesterday». Los irregulares hay que saberlos: «went, saw, bought».' },
  { id: 'continuous', label: 'Present continuous', note: 'Lo que pasa ahora o en estos días: «be» + verbo en «-ing»: «I am working».' },
  { id: 'perfect', label: 'Present perfect', note: 'Experiencias y pasado que llega hasta hoy: «have/has» + participio: «I have lived here for two years».' },
  { id: 'future', label: 'Future with «will»', note: 'Decisiones del momento, promesas y predicciones: «I will call you».' },
  { id: 'conditional', label: 'Conditional («would»)', note: 'Cortesía e hipótesis: «I would like a coffee», «I would travel more».' },
])

/** Pasado y participio de los verbos irregulares de la lista. */
const irregular: Readonly<Record<string, readonly [string, string]>> = {
  be: ['was', 'been'], have: ['had', 'had'], do: ['did', 'done'], go: ['went', 'gone'], speak: ['spoke', 'spoken'], read: ['read', 'read'],
  write: ['wrote', 'written'], eat: ['ate', 'eaten'], drink: ['drank', 'drunk'], sleep: ['slept', 'slept'], buy: ['bought', 'bought'],
  come: ['came', 'come'], take: ['took', 'taken'], make: ['made', 'made'], know: ['knew', 'known'], think: ['thought', 'thought'],
  say: ['said', 'said'], teach: ['taught', 'taught'],
}

function regularPast(lemma: string): string {
  if (lemma.endsWith('e')) return lemma + 'd'
  if (/[^aeiou]y$/u.test(lemma)) return lemma.slice(0, -1) + 'ied'
  return lemma + 'ed'
}
export function englishPast(lemma: string): string { return irregular[lemma]?.[0] ?? regularPast(lemma) }
export function englishParticiple(lemma: string): string { return irregular[lemma]?.[1] ?? regularPast(lemma) }
export function englishGerund(lemma: string): string {
  if (lemma === 'be') return 'being'
  if (lemma.endsWith('ie')) return lemma.slice(0, -2) + 'ying'
  if (lemma.endsWith('e') && !lemma.endsWith('ee')) return lemma.slice(0, -1) + 'ing'
  return lemma + 'ing'
}

const be = ['am', 'are', 'is', 'are', 'are']
const have = ['have', 'have', 'has', 'have', 'have']

/** Formas de un verbo inglés en el tiempo pedido (una por persona: I, you, he/she/it, we, they). */
export function conjugateEnglish(lemmaInput: string, tense: EnglishTense): readonly string[] | undefined {
  const lemma = lemmaInput.trim().toLocaleLowerCase('en')
  if (!availableVerbs('en').includes(lemma)) return undefined
  switch (tense) {
    case 'present': return conjugatePresent('en', lemma)
    case 'past': return lemma === 'be' ? ['was', 'were', 'was', 'were', 'were'] : Array(5).fill(englishPast(lemma))
    case 'continuous': return be.map((form) => form + ' ' + englishGerund(lemma))
    case 'perfect': return have.map((form) => form + ' ' + englishParticiple(lemma))
    case 'future': return Array(5).fill('will ' + lemma)
    case 'conditional': return Array(5).fill('would ' + lemma)
  }
}

/** Tiempos que entran en el minijuego según la dificultad del nivel. */
export function englishTensesForDifficulty(difficulty: number): readonly EnglishTense[] {
  if (difficulty <= 1) return ['present']
  if (difficulty === 2) return ['present', 'past']
  if (difficulty === 3) return ['present', 'past', 'continuous', 'future']
  return ['past', 'continuous', 'perfect', 'future', 'conditional']
}
