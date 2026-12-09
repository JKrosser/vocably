import type { CorrectionChange, CorrectionOutput } from '../contract.ts'
import { englishPast, englishParticiple } from '../../englishTenses.ts'

/**
 * Corrector de inglés basado en reglas, pensado para hispanohablantes.
 * Aplica solo los cambios inequívocos: la «-s» de tercera persona, «don't/doesn't», calcos del español
 * («I have 25 years», «I am agree»), preposiciones fijas, plurales irregulares, a/an y mayúsculas.
 * Lo dudoso (falsos amigos, «arrive to») queda como sugerencia, sin tocar el texto.
 */
type Candidate = CorrectionChange & { applied: boolean }
const lower = (value: string) => value.toLocaleLowerCase('en')
const matchCase = (original: string, replacement: string) =>
  original[0] && original[0] !== lower(original[0]) && replacement ? replacement[0]!.toLocaleUpperCase('en') + replacement.slice(1) : replacement

const baseVerbs = ['work', 'play', 'live', 'study', 'watch', 'finish', 'try', 'cook', 'listen', 'open', 'help', 'walk', 'talk', 'need', 'want', 'like', 'speak', 'read', 'write', 'eat', 'drink', 'sleep', 'buy', 'come', 'take', 'make', 'know', 'think', 'say', 'teach', 'go', 'do', 'love', 'hate', 'call', 'start', 'feel', 'look', 'use', 'give', 'see', 'get', 'tell', 'ask', 'run', 'pay', 'meet', 'understand', 'travel', 'arrive', 'leave', 'stay', 'wait', 'believe', 'remember', 'prefer', 'enjoy']
const third = (lemma: string) => lemma === 'have' ? 'has' : /[^aeiou]y$/u.test(lemma) ? lemma.slice(0, -1) + 'ies' : /(s|x|z|ch|sh|o)$/u.test(lemma) ? lemma + 'es' : lemma + 's'
const pastToBase = new Map<string, string>()
for (const lemma of [...baseVerbs, 'be', 'have']) { pastToBase.set(englishPast(lemma), lemma); pastToBase.set(englishParticiple(lemma), lemma) }
for (const [past, base] of [['saw', 'see'], ['gave', 'give'], ['got', 'get'], ['told', 'tell'], ['ran', 'run'], ['paid', 'pay'], ['met', 'meet'], ['understood', 'understand'], ['left', 'leave'], ['felt', 'feel'], ['were', 'be']] as const) pastToBase.set(past, base)

/** Pares fijos: lo que se escribe por calco del español → lo que se dice en inglés. */
const fixed: readonly (readonly [string, string, string])[] = [
  ['depends of', 'depends on', '«Depend» va con «on»: «it depends on the weather».'],
  ['depend of', 'depend on', '«Depend» va con «on»: «it depends on the weather».'],
  ['married with', 'married to', 'Se dice «married to someone», no «with».'],
  ['listen music', 'listen to music', '«Listen» lleva «to»: «listen to music».'],
  ['listening music', 'listening to music', '«Listen» lleva «to»: «listening to music».'],
  ['explain me', 'explain to me', 'Después de «explain» va «to»: «explain it to me».'],
  ['more better', 'better', '«Better» ya es el comparativo de «good»; no lleva «more».'],
  ['more worse', 'worse', '«Worse» ya es el comparativo de «bad»; no lleva «more».'],
  ['more easy', 'easier', 'Los adjetivos cortos forman el comparativo con «-er»: «easier».'],
  ['more big', 'bigger', 'Los adjetivos cortos forman el comparativo con «-er»: «bigger».'],
  ['more cheap', 'cheaper', 'Los adjetivos cortos forman el comparativo con «-er»: «cheaper».'],
  ['more old', 'older', 'Los adjetivos cortos forman el comparativo con «-er»: «older».'],
  ['do a mistake', 'make a mistake', 'Los errores se «hacen» con «make»: «make a mistake».'],
  ['did a mistake', 'made a mistake', 'Los errores se «hacen» con «make»: «made a mistake».'],
  ['make a question', 'ask a question', 'Las preguntas se «hacen» con «ask»: «ask a question».'],
  ['make a party', 'have a party', 'Una fiesta se «hace» con «have»: «have a party».'],
  ['make (my|your|his|her|our|their|the) homework', 'do $1 homework', 'La tarea va con «do»: «do my homework».'],
  ['(?:the )?people is', 'people are', '«People» es plural: «people are».'],
  ['(?:the )?people was', 'people were', '«People» es plural: «people were».'],
  ['(?:the )?people has', 'people have', '«People» es plural: «people have».'],
  ['in the night', 'at night', 'Se dice «at night» (pero «in the morning», «in the afternoon»).'],
  ['all the days', 'every day', '«Todos los días» es «every day».'],
  ['i am agree', 'I agree', '«Agree» es un verbo: «I agree», sin «am».'],
  ["i'm agree", 'I agree', '«Agree» es un verbo: «I agree», sin «am».'],
  ['i am not agree', "I don't agree", '«Agree» es un verbo: «I don\'t agree».'],
  ['thanks god', 'thank God', 'La expresión es «thank God».'],
  ['in this moment', 'at the moment', '«En este momento» es «at the moment» o «right now».'],
]
const uncountable: Readonly<Record<string, string>> = { informations: 'information', advices: 'advice', furnitures: 'furniture', homeworks: 'homework', luggages: 'luggage', equipments: 'equipment', knowledges: 'knowledge', childs: 'children', childrens: 'children', mans: 'men', womans: 'women', foots: 'feet', tooths: 'teeth', mouses: 'mice', peoples: 'people' }
const proper = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'january', 'february', 'april', 'june', 'july', 'august', 'september', 'october', 'november', 'december', 'english', 'spanish', 'german', 'italian', 'portuguese', 'french', 'argentina', 'brazil', 'italy', 'germany', 'spain']
const spanish: Readonly<Record<string, string>> = { pero: 'but', porque: 'because', muy: 'very', también: 'also', y: 'and', con: 'with', para: 'for', gracias: 'thanks', hola: 'hello' }
const falseFriends: readonly (readonly [string, string])[] = [
  ['actually', '«Actually» significa «en realidad». «Actualmente» es «currently» o «nowadays».'],
  ['eventually', '«Eventually» significa «al final, con el tiempo». «Eventualmente» es «possibly».'],
  ['sensible', '«Sensible» significa «sensato». «Sensible» (de sensibilidad) es «sensitive».'],
  ['assist to', '«Assist» es «ayudar». «Asistir a» un lugar es «attend».'],
  ['arrive to', 'Con «arrive» va «at» (un lugar puntual) o «in» (ciudad, país): «arrive at the station», «arrive in Rome».'],
  ['carpet', '«Carpet» es «alfombra». Una «carpeta» es «folder».'],
  ['library', '«Library» es «biblioteca». Una «librería» es «bookshop» o «bookstore».'],
]
const silentH = new Set(['hour', 'hours', 'honest', 'honor', 'honour', 'heir'])
const consonantSound = /^(uni|use|usu|eu|one|once|ufo)/u

export function correctEnglish(text: string): CorrectionOutput & { suggestions: readonly CorrectionChange[] } {
  const candidates: Candidate[] = []
  const add = (start: number, end: number, replacement: string, explanation: string, applied = true) => {
    if (text.slice(start, end) === replacement && applied) return
    candidates.push({ start, end, replacement, explanation, applied })
  }
  const B = "(?<![\\p{L}\\p{M}'’])", E = "(?![\\p{L}\\p{M}'’])"
  const each = (pattern: string, flags = 'giu') => text.matchAll(new RegExp(pattern, flags))
  const sentenceStarts = new Set<number>()

  // 1. Calcos fijos del español
  for (const [pattern, replacement, explanation] of fixed) for (const match of each(`${B}${pattern}${E}`)) {
    const value = replacement.replace('$1', match[1] ?? '')
    add(match.index!, match.index! + match[0].length, /^I\b/u.test(value) ? value : matchCase(match[0], value), explanation)
  }
  // 2. La edad va con «be»: «I have 25 years» → «I am 25 years old»
  const beFor: Readonly<Record<string, string>> = { i: 'I am', you: 'you are', he: 'he is', she: 'she is', we: 'we are', they: 'they are' }
  for (const match of each(`${B}(i|you|he|she|we|they) (?:have|has) (\\d{1,3}) years(?: old)?${E}`)) {
    add(match.index!, match.index! + match[0].length, matchCase(match[0], beFor[lower(match[1]!)]!) + ` ${match[2]} years old`, 'La edad va con «be»: «I am 25 years old», no «I have 25 years».')
  }
  // 3. Tercera persona: «he work» → «he works», «she don't» → «she doesn't», «she have» → «she has»
  for (const match of each(`${B}(he|she|it) (${[...baseVerbs, 'have'].join('|')})${E}`)) {
    const [whole, subject, verb] = match
    add(match.index!, match.index! + whole.length, `${subject} ${third(lower(verb!))}`, `Con «he», «she» e «it» el verbo en presente suma «-s»: «${lower(subject!)} ${third(lower(verb!))}».`)
  }
  for (const match of each(`${B}(he|she|it) (don't|don’t|do not)${E}`)) {
    add(match.index!, match.index! + match[0].length, `${match[1]} ${lower(match[2]!) === 'do not' ? 'does not' : "doesn't"}`, 'Con «he», «she» e «it» la negación es «doesn\'t».')
  }
  for (const match of each(`${B}(i|you|we|they) (doesn't|doesn’t|does not)${E}`)) {
    add(match.index!, match.index! + match[0].length, `${match[1]} ${lower(match[2]!) === 'does not' ? 'do not' : "don't"}`, 'Con «I», «you», «we» y «they» la negación es «don\'t».')
  }
  // 4. Después de «did», «didn't», «does», «doesn't», «to» y los modales, el verbo va en su forma base
  for (const match of each(`${B}(did|didn't|didn’t|did not|doesn't|doesn’t|does not|can|could|will|would|should|must) (${[...pastToBase.keys()].join('|')})${E}`)) {
    const [whole, auxiliary, verb] = match
    const base = pastToBase.get(lower(verb!))!
    if (base === lower(verb!) || (base === 'be' && !/did/iu.test(auxiliary!))) continue
    add(match.index!, match.index! + whole.length, `${auxiliary} ${base}`, `Después de «${lower(auxiliary!)}» el verbo va en su forma base: «${lower(auxiliary!)} ${base}».`)
  }
  for (const match of each(`${B}(can|could|will|would|should|must|may|might) to (${baseVerbs.join('|')}|be|have)${E}`)) {
    add(match.index!, match.index! + match[0].length, `${match[1]} ${match[2]}`, `Los modales no llevan «to»: «${lower(match[1]!)} ${lower(match[2]!)}».`)
  }
  // 5. Doble negación
  for (const match of each(`${B}(don't|don’t|doesn't|doesn’t|didn't|didn’t|can't|can’t|won't|won’t) (\\w+) (nothing|nobody|never)${E}`)) {
    const swap: Readonly<Record<string, string>> = { nothing: 'anything', nobody: 'anybody', never: 'ever' }
    add(match.index!, match.index! + match[0].length, `${match[1]} ${match[2]} ${swap[lower(match[3]!)]}`, 'El inglés no admite doble negación: «I don\'t have anything».')
  }
  // 6. «since» + cantidad de tiempo → «for»
  for (const match of each(`${B}since (\\d+|one|two|three|four|five|six|ten|many|some|a few) (minutes?|hours?|days?|weeks?|months?|years?)${E}`)) {
    add(match.index!, match.index! + 5, matchCase(match[0], 'for'), '«For» va con una duración («for two years»); «since», con el momento de inicio («since 2020»).')
  }
  // 7. Días con «on», meses y años con «in»
  for (const match of each(`${B}(in|at) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?${E}`)) add(match.index!, match.index! + match[1]!.length, matchCase(match[1]!, 'on'), 'Los días de la semana van con «on»: «on Monday».')
  // 8. Plurales irregulares e incontables
  for (const match of each(`${B}(${Object.keys(uncountable).join('|')})${E}`)) {
    const fix = uncountable[lower(match[1]!)]!
    add(match.index!, match.index! + match[0].length, matchCase(match[0], fix), fix.endsWith('n') && fix !== 'information' ? `El plural es irregular: «${fix}».` : `«${fix}» no tiene plural con «-s».`)
  }
  // 9. a / an según el sonido que sigue
  for (const match of each(`${B}(a|an) ([a-z]+)${E}`)) {
    const next = lower(match[2]!)
    const vowelSound = silentH.has(next) || (/^[aeiou]/u.test(next) && !consonantSound.test(next))
    const right = vowelSound ? 'an' : 'a'
    if (lower(match[1]!) !== right) add(match.index!, match.index! + match[1]!.length, matchCase(match[1]!, right), vowelSound ? '«An» va delante de sonido de vocal: «an apple», «an hour».' : '«A» va delante de sonido de consonante: «a car», «a university».')
  }
  // 10. Palabras del español que se cuelan
  for (const match of each(`${B}(${Object.keys(spanish).join('|')})${E}`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], spanish[lower(match[1]!)]!), `«${lower(match[1]!)}» es español; en inglés es «${spanish[lower(match[1]!)]}».`)
  // 11. Mayúsculas: «I», días, meses, idiomas y países
  for (const match of text.matchAll(/(?<![\p{L}'’])i(?=[\s,.!?;:]|['’](?:m|ve|ll|d)\b|$)/gu)) add(match.index!, match.index! + 1, 'I', 'El pronombre «I» se escribe siempre con mayúscula.')
  for (const match of each(`${B}(${proper.join('|')})${E}`, 'gu')) add(match.index!, match.index! + 1, match[0][0]!.toLocaleUpperCase('en'), 'En inglés los días, los meses, los idiomas y los países llevan mayúscula.')
  // 12. Sugerencias: falsos amigos y casos que dependen del sentido
  for (const [term, note] of falseFriends) for (const match of each(`${B}${term}${E}`)) add(match.index!, match.index! + match[0].length, match[0], note, false)
  for (const match of each(`${B}(want|wants|wanted) that (i|you|he|she|we|they)${E}`)) add(match.index!, match.index! + match[0].length, match[0], '«Querer que alguien haga algo» es «want someone to do»: «I want you to come», sin «that».', false)

  // Puntuación y mayúscula inicial
  for (const match of text.matchAll(/ +([,.;:!?])/gu)) add(match.index!, match.index! + match[0].length, match[1]!, 'No va espacio antes del signo de puntuación.')
  for (const match of text.matchAll(/([,;:])(?=\p{L})/gu)) add(match.index!, match.index! + 1, match[1] + ' ', 'Falta un espacio después del signo de puntuación.')
  for (const match of text.matchAll(/[¿¡]/gu)) add(match.index!, match.index! + 1, '', 'En inglés no se usan los signos de apertura «¿» y «¡».')
  for (const match of text.matchAll(/(^\s*|[.!?]\s+)(\p{Ll})/gu)) {
    const start = match.index! + match[1]!.length
    sentenceStarts.add(start)
    add(start, start + 1, match[2]!.toLocaleUpperCase('en'), 'Mayúscula al comienzo de la oración.')
  }

  // Sin superposiciones: gana la primera regla que tocó ese tramo.
  const accepted: Candidate[] = []
  for (const candidate of candidates.map((c, order) => ({ c, order })).sort((a, b) => a.c.start - b.c.start || a.order - b.order).map(({ c }) => c)) {
    if (accepted.some((other) => candidate.start < other.end && other.start < candidate.end)) continue
    if (sentenceStarts.has(candidate.start) && candidate.applied && /^\p{Ll}/u.test(candidate.replacement)) candidate.replacement = candidate.replacement[0]!.toLocaleUpperCase('en') + candidate.replacement.slice(1)
    accepted.push(candidate)
  }
  const strip = ({ start, end, replacement, explanation }: Candidate) => ({ start, end, replacement, explanation })
  const changes = accepted.filter((c) => c.applied).map(strip)
  const suggestions = accepted.filter((c) => !c.applied).map(strip)
  let correctedText = text
  for (const change of [...changes].sort((a, b) => b.start - a.start)) correctedText = correctedText.slice(0, change.start) + change.replacement + correctedText.slice(change.end)
  return { correctedText, changes, suggestions }
}
