import type { LanguageId } from './types.ts'

/**
 * Transcripción fonética aproximada con la ortografía del español rioplatense, para leer en voz alta
 * una palabra de otro idioma. La vocal tónica va con tilde cuando se puede deducir por reglas.
 * Es una ayuda de lectura, no AFI: ö y ü se mantienen porque el español no tiene esos sonidos.
 */

const STRESS = 'ˈ'
const accentMap: Readonly<Record<string, string>> = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }
const vowelGroup = /(ˈ?)(ä|ö|ü|ai|au|ei|eu|äu|ie|aa|ee|oo|[aeiouy])/gu

function markStress(word: string, vowelIndex: number): string {
  let count = -1
  return word.replace(vowelGroup, (_match, marker: string, group: string) => {
    count += 1
    return count === vowelIndex ? STRESS + group : marker + group
  })
}
/** Marcadores provisorios para que una regla no vuelva a tocar lo que otra ya escribió. */
const finish = (text: string) => text.replace(/§/gu, 'sh').replace(/ǰ/gu, 'j').replace(/¢/gu, 'ch')
function applyAccent(text: string, syllables: number): string {
  // Solo se marca la tónica si la palabra tiene más de una sílaba.
  if (syllables < 2) return finish(text.replace(STRESS, ''))
  return finish(text.replace(/ˈ([^aeiouöü]*)([aeiou])/u, (_, before: string, vowel: string) => before + accentMap[vowel]!).replace(STRESS, ''))
}

// ───────────── Alemán ─────────────
const germanUnstressedPrefix = /^(be|ge|er|ver|zer|ent|emp|miss)(?=[^aeiouäöü]*[aeiouäöü])/u
const germanFinalStress: [RegExp, (word: string) => number][] = [
  [/(ion|ität|ie|ei|erei|ur|ant|ent|ist|ieren|ik|ös|ell|al|är|ent|enz|anz|ade|age|ine|ette|ee|ismus|ismus)$/u, (word) => {
    const groups = [...word.matchAll(vowelGroup)].length
    if (/ieren$/u.test(word)) return groups - 2
    if (/(ismus)$/u.test(word)) return groups - 2
    if (/(ade|age|ine|ette)$/u.test(word)) return groups - 2
    return groups - 1
  }],
]
function germanStressIndex(word: string): number {
  for (const [pattern, index] of germanFinalStress) if (pattern.test(word) && [...word.matchAll(vowelGroup)].length > 1) return Math.max(0, index(word))
  const prefix = germanUnstressedPrefix.exec(word)
  if (!prefix) return 0
  // «gehen», «Gegner»: lo que sigue es solo una terminación, así que «ge-» no es prefijo.
  const rest = word.slice(prefix[0].length)
  const restGroups = [...rest.matchAll(vowelGroup)].length
  if (restGroups === 1 && /^[^aeiouäöü]*(en|er|e|el|n|t)$/u.test(rest)) return 0
  return 1
}
function transcribeGermanWord(input: string): string {
  const word = input.toLocaleLowerCase('de')
  let s = markStress(word, germanStressIndex(word))
  const rules: [RegExp, string][] = [
    [/j/gu, 'i'], [/(?<!en)tsch/gu, '¢'], [/sch/gu, '§'], [/chs/gu, 'ks'], [/ch/gu, 'ǰ'], [/ck/gu, 'k'], [/ph/gu, 'f'], [/qu/gu, 'kv'], [/th/gu, 't'], [/dt/gu, 't'],
    [/^(ˈ?)sp/u, '$1§p'], [/^(ˈ?)st/u, '$1§t'], [/t(?=iˈ?on)/gu, 'ts'],
    [/tz/gu, 'ts'], [/z/gu, 'ts'], [/ß/gu, 's'], [/x/gu, 'ks'],
    [/ie/gu, 'i'], [/ei/gu, 'ai'], [/äu|eu/gu, 'oi'], [/ä/gu, 'e'], [/aa/gu, 'a'], [/ee/gu, 'e'], [/oo/gu, 'o'], [/y/gu, 'ü'],
    [/ig$/u, 'iǰ'], [/g(?=ˈ?[ei])/gu, 'gu'], [/c(?=ˈ?[ei])/gu, 'ts'], [/c/gu, 'k'],
    [/(?<=[aeiouöü]ˈ?)h/gu, ''], [/h/gu, 'ǰ'], [/v/gu, 'f'], [/w/gu, 'v'],
    [/(?<!ˈ)er$/u, 'a'], [/([bdfgklmnprstv])\1/gu, '$1'], [/ss/gu, 's'],
  ]
  for (const [pattern, replacement] of rules) s = s.replace(pattern, replacement)
  // Consonante final sorda (Auslautverhärtung): d → t, b → p, g → k
  s = s.replace(/d$/u, 't').replace(/b$/u, 'p').replace(/(?<!n)g$/u, 'k')
  return applyAccent(s, [...word.matchAll(vowelGroup)].length)
}

// ───────────── Italiano ─────────────
function transcribeItalianWord(input: string): string {
  let s = input.toLocaleLowerCase('it')
  const finalAccent = /[àèéìòóù]$/u.test(s)
  s = s.replace(/[àá]/gu, 'a').replace(/[èé]/gu, 'e').replace(/[ìí]/gu, 'i').replace(/[òó]/gu, 'o').replace(/[ùú]/gu, 'u')
  const rules: [RegExp, string][] = [
    [/sci(?=[aou])/gu, '§'], [/sc(?=[ei])/gu, '§'], [/gli/gu, 'li'], [/gn/gu, 'ñ'],
    [/cci(?=[aou])/gu, '¢'], [/cc(?=[ei])/gu, '¢'], [/ci(?=[aou])/gu, '¢'], [/c(?=[ei])/gu, '¢'], [/ch/gu, 'k'], [/c/gu, 'k'],
    [/ggi(?=[aou])/gu, 'y'], [/gg(?=[ei])/gu, 'y'], [/gi(?=[aou])/gu, 'y'], [/g(?=[ei])/gu, 'y'], [/gh/gu, 'gu'],
    [/qu/gu, 'ku'], [/zz/gu, 'ts'], [/z/gu, 'ts'], [/h/gu, ''], [/j/gu, 'i'],
  ]
  for (const [pattern, replacement] of rules) s = s.replace(pattern, replacement)
  if (finalAccent) s = s.replace(/([aeiou])([^aeiou]*)$/u, (_, vowel: string, rest: string) => accentMap[vowel]! + rest)
  return finish(s)
}

// ───────────── Portugués (sur de Brasil) ─────────────
function portugueseStressIndex(word: string): number | undefined {
  const plain = word.normalize('NFD')
  const groups = [...word.matchAll(/[aeiouáéíóúâêôãõ]+/gu)]
  if (groups.length < 2) return undefined
  const accented = groups.findIndex((match) => /[áéíóúâêô]/u.test(match[0]))
  if (accented >= 0) return accented
  if (/ã|õ/u.test(plain.normalize('NFC'))) return groups.findIndex((match) => /[ãõ]/u.test(match[0]))
  if (/([aeo]s?|em|ens|am)$/u.test(word)) return groups.length - 2
  return groups.length - 1
}
function transcribePortugueseWord(input: string): string {
  // «qu» y «gu» delante de e/i: la u no suena ni cuenta como sílaba.
  const word = input.toLocaleLowerCase('pt-BR').replace(/qu(?=[eiéêí])/gu, 'K').replace(/gu(?=[eiéêí])/gu, 'G')
  const stress = portugueseStressIndex(word)
  let count = -1
  let s = stress === undefined ? word : word.replace(/[aeiouáéíóúâêôãõ]+/gu, (group) => { count += 1; return count === stress ? STRESS + group : group })
  s = s.replace(/[áâ]/gu, 'a').replace(/[éê]/gu, 'e').replace(/í/gu, 'i').replace(/[óô]/gu, 'o').replace(/ú/gu, 'u')
  const rules: [RegExp, string][] = [
    [/ãos$/u, 'auns'], [/ão/gu, 'aun'], [/ões/gu, 'oins'], [/ãe/gu, 'ain'], [/ã/gu, 'an'], [/õ/gu, 'on'],
    [/em$/u, 'ein'], [/ens$/u, 'eins'], [/am$/u, 'aun'], [/im$/u, 'in'], [/om$/u, 'on'], [/um$/u, 'un'], [/m(?=[^aeiouˈ]|$)/gu, 'n'],
    [/lh/gu, 'li'], [/nh/gu, 'ñ'], [/ch/gu, '§'], [/x/gu, '§'], [/ç/gu, 's'], [/c(?=ˈ?[ei])/gu, 's'], [/K/gu, 'k'], [/c/gu, 'k'], [/q/gu, 'k'],
    [/g(?=ˈ?[ei])/gu, 'y'], [/G/gu, 'gu'], [/j/gu, 'y'],
    [/rr/gu, 'ǰ'], [/^(ˈ?)r/u, '$1ǰ'], [/ss/gu, 's'], [/z/gu, 's'], [/h/gu, ''],
    [/l$/u, 'u'], [/l(?=[^aeiouˈ])/gu, 'u'], [/o$/u, 'u'], [/os$/u, 'us'], [/ou/gu, 'o'],
  ]
  for (const [pattern, replacement] of rules) s = s.replace(pattern, replacement)
  return applyAccent(s, [...word.matchAll(/[aeiouáéíóúâêôãõ]+/gu)].length)
}

// ───────────── Francés ─────────────
/**
 * El acento cae siempre en la última sílaba que suena, así que no se marca.
 * La «j» y la «g» suave suenan como la «y» rioplatense; «u» y «eu» no existen en español: quedan «ü» y «ö».
 */
function transcribeFrenchWord(input: string): string {
  const word = input.toLocaleLowerCase('fr').normalize('NFC')
  const syllables = [...word.matchAll(/[aeiouyàâäéèêëîïôöûùüœ]+/gu)].length
  const C = '[bcdfghjklmnpqrstvwxzJY¥SGKFTÑ§]'
  const Vx = '[aeiouyàâäéèêëîïôöûùüœOUÖEẼÃÕ]'
  // Mayúsculas = sonidos ya resueltos, para que otra regla no los vuelva a tocar.
  const rules: [RegExp, string][] = [
    [/^([ldmtsc])es$/u, '$1E'], [/(ez|et)$/u, 'E'],
    [/ge(?=[aoâu])/gu, 'J'], [/gu(?=[eiyéèêE])/gu, 'G'], [/g(?=[eiyéèêE])/gu, 'J'], [/j/gu, 'J'], [/ç/gu, 'S'], [/c(?=[eiyéèêE])/gu, 'S'],
    [/qu/gu, 'K'], [/ch/gu, '§'], [/ph/gu, 'F'], [/th/gu, 'T'], [/gn/gu, 'Ñ'], [/tion/gu, 'Sion'], [/h/gu, ''],
    [/^(v|m|tranK)ill/u, '$1il'], [/(?<=[aeou])il$/u, '¥'], [/(?<=[aeou])ill/gu, '¥'], [/ill/gu, 'i¥'],
    [/eau|au/gu, 'O'], [/oin(?![aeiouy])/gu, 'UẼ'], [/ien(?![aeiouyn])/gu, 'IẼ'],
    [new RegExp(`(ain|ein|aim|in|im|un|um|yn)(?!${Vx}|n|m)`, 'gu'), 'Ẽ'], [new RegExp(`(an|am|en|em)(?!${Vx}|n|m)`, 'gu'), 'Ã'], [new RegExp(`(on|om)(?!${Vx}|n|m)`, 'gu'), 'Õ'],
    [/oi/gu, 'UA'], [/ou|où|oû/gu, 'U'], [/œu|eu|œ/gu, 'Ö'], [/ai|ei|[éèêë]/gu, 'E'],
  ]
  let s = word.replace(/er$/u, syllables > 1 ? 'E' : 'er')
  for (const [pattern, replacement] of rules) s = s.replace(pattern, replacement)
  // Letras finales que no suenan: -e, -es, -s, -t, -d, -x, -z, -p, -g
  if (syllables > 1 && /es?$/u.test(s)) s = s.replace(/es?$/u, '')
  else s = s.replace(/(?<=.)s$/u, '').replace(/(?<=.)[tdxzpg]$/u, '')
  // La «e» sin tilde en sílaba abierta suena como una «ö» breve: petit → pöti, je → yö.
  s = s.replace(new RegExp(`e(?=${C}${Vx})`, 'gu'), 'ö').replace(/e$/u, 'ö')
  s = s.replace(/[àâä]/gu, 'a').replace(/[îï]/gu, 'i').replace(/ô/gu, 'o').replace(/[ûùü]/gu, 'u').replace(/u/gu, 'ü').replace(/y/gu, 'i').replace(/x/gu, 'ks').replace(/z/gu, 's').replace(/[cq]/gu, 'k')
  if (syllables > 1) s = s.replace(/E$/u, 'é')
  s = s.replace(/J$/u, '§').replace(/J/gu, 'y').replace(/Ẽ/gu, 'en').replace(/Ã/gu, 'an').replace(/Õ/gu, 'on').replace(/Ö/gu, 'ö').replace(/[A-ZÑ]/gu, (letter) => letter.toLocaleLowerCase())
  s = s.replace(/ss/gu, 's').replace(/([bdfgklmnprtv])\1/gu, '$1')
  return finish(s)
}

// ───────────── Español rioplatense (para quien no lo habla) ─────────────
const spanishStrong = /[aeoáéíóú]/u
/** Núcleos vocálicos: dos vocales fuertes (a, e, o, o una débil con tilde) van en sílabas distintas. */
function spanishNuclei(word: string): [number, number][] {
  const nuclei: [number, number][] = []
  for (const match of word.matchAll(/[aeiouáéíóúü]+/gu)) {
    let start = match.index
    const group = match[0]
    for (let index = 1; index < group.length; index += 1) {
      if (spanishStrong.test(group[index - 1]!) && spanishStrong.test(group[index]!)) { nuclei.push([start, match.index + index]); start = match.index + index }
    }
    nuclei.push([start, match.index + group.length])
  }
  return nuclei
}
function transcribeSpanishWord(input: string): string {
  // «qu» y «gu» delante de e/i: la u no suena.
  const word = input.toLocaleLowerCase('es')
  const nuclei = spanishNuclei(word)
  let s = word
  if (nuclei.length > 1 && !/[áéíóú]/u.test(word)) {
    const index = /[aeiouns]$/u.test(word) ? nuclei.length - 2 : nuclei.length - 1
    const [start, end] = nuclei[index]!
    const group = word.slice(start, end)
    // La tilde va en la vocal fuerte del núcleo; si las dos son débiles («ui»), en la segunda.
    const at = /[aeo]/u.test(group) ? group.search(/[aeo]/u) : group.length - 1
    const vowel = group[at]!
    s = word.slice(0, start + at) + (accentMap[vowel] ?? vowel) + word.slice(start + at + 1)
  }
  if (nuclei.length < 2) s = s.replace(/[áéíóú]/gu, (vowel) => vowel.normalize('NFD')[0]!)
  const rules: [RegExp, string][] = [
    [/qu(?=[eiéí])/gu, 'k'], [/gü/gu, 'gw'], [/ch/gu, '¢'], [/ll/gu, '§'], [/y(?=[aeiouáéíóú])/gu, '§'], [/y/gu, 'i'],
    [/c(?=[eiéí])/gu, 's'], [/z/gu, 's'], [/c/gu, 'k'], [/g(?=[eiéí])/gu, 'ǰ'], [/j/gu, 'ǰ'], [/h/gu, ''],
    [/v/gu, 'b'], [/x/gu, 'ks'], [/rr/gu, 'r'],
  ]
  for (const [pattern, replacement] of rules) s = s.replace(pattern, replacement)
  return finish(s)
}

/**
 * Cada idioma se transcribe primero con la ortografía rioplatense (que es casi fonética).
 * Para quien habla otro idioma, esa transcripción se pasa a sonidos y se vuelve a escribir con la ortografía de su idioma.
 */
const transcribers: Partial<Record<LanguageId, (word: string) => string>> = { de: transcribeGermanWord, it: transcribeItalianWord, 'pt-BR': transcribePortugueseWord, fr: transcribeFrenchWord, 'es-AR': transcribeSpanishWord }

// ───────────── De la transcripción rioplatense a sonidos ─────────────
type Item = { kind: 'C'; sound: string } | { kind: 'V'; vowels: string[]; stressed: boolean }
const plainOf: Readonly<Record<string, string>> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' }

function toSounds(spelling: string, language: LanguageId): Item[] {
  const items: Item[] = []
  const consonant = (sound: string) => items.push({ kind: 'C', sound })
  for (let index = 0; index < spelling.length;) {
    const char = spelling[index]!
    const pair = spelling.slice(index, index + 2)
    if (/[aeiouöüáéíóú]/u.test(char)) {
      const last = items.at(-1)
      const vowel = plainOf[char] ?? char
      if (last?.kind === 'V') { last.vowels.push(vowel); last.stressed ||= vowel !== char } else items.push({ kind: 'V', vowels: [vowel], stressed: vowel !== char })
      index += 1; continue
    }
    if (pair === 'ch') { consonant('tʃ'); index += 2; continue }
    if (pair === 'sh') { consonant('ʃ'); index += 2; continue }
    if (pair === 'ts') { consonant('ts'); index += 2; continue }
    if (pair === 'gu' && /[eiéí]/u.test(spelling[index + 2] ?? '')) { consonant('g'); index += 2; continue }
    const single: Readonly<Record<string, string[]>> = { y: [language === 'it' ? 'dʒ' : 'ʒ'], '¥': ['j'], j: ['x'], ñ: ['ɲ'], c: ['k'], q: ['k'], x: ['k', 's'], h: [] }
    for (const sound of single[char] ?? [char]) consonant(sound)
    index += 1
  }
  return items
}

// ───────────── De sonidos a la ortografía de quien lee ─────────────
type Reader = Exclude<LanguageId, 'es-AR'>
type Context = { next?: Item; previous?: Item; first: boolean; last: boolean }
const frontNext = (context: Context) => context.next?.kind === 'V' && /^[eiöü]/u.test(context.next.vowels[0]!)
const vowelNext = (context: Context) => context.next?.kind === 'V'
const betweenVowels = (context: Context) => context.previous?.kind === 'V' && context.next?.kind === 'V'

const consonantSpelling: Readonly<Record<Reader, (sound: string, context: Context) => string>> = {
  en: (sound, context) => ({ tʃ: 'ch', ʃ: 'sh', ʒ: 'zh', dʒ: 'j', x: 'kh', ɲ: 'ny', j: 'y', g: frontNext(context) ? 'gh' : 'g' } as Record<string, string>)[sound] ?? sound,
  de: (sound, context) => ({ tʃ: 'tsch', ʃ: 'sch', ʒ: 'sch', dʒ: 'dsch', x: 'ch', ɲ: 'nj', ts: 'z', j: 'j', v: 'w', w: 'u', z: 's', s: vowelNext(context) ? 'ss' : 's' } as Record<string, string>)[sound] ?? sound,
  it: (sound, context) => ({
    // Sin vocal después, «c», «g» y «sc» se leerían k, g y sk: van «c'», «g'» y «sh».
    tʃ: frontNext(context) ? 'c' : vowelNext(context) ? 'ci' : "c'", dʒ: frontNext(context) ? 'g' : vowelNext(context) ? 'gi' : "g'",
    ʃ: frontNext(context) ? 'sc' : vowelNext(context) ? 'sci' : 'sh', ʒ: 'j', x: 'kh', ɲ: 'gn', ts: 'z', j: 'i', w: 'u',
    k: frontNext(context) ? 'ch' : 'c', g: frontNext(context) ? 'gh' : 'g',
  } as Record<string, string>)[sound] ?? sound,
  'pt-BR': (sound, context) => ({
    tʃ: 'tch', ʃ: 'ch', ʒ: 'j', dʒ: 'dj', x: context.first ? 'r' : 'rr', ɲ: 'nh', j: 'i', w: 'u',
    k: frontNext(context) ? 'qu' : 'c', g: frontNext(context) ? 'gu' : 'g', s: betweenVowels(context) ? 'ss' : 's',
  } as Record<string, string>)[sound] ?? sound,
  fr: (sound, context) => {
    const spelled = ({ tʃ: 'tch', ʃ: 'ch', ʒ: 'j', dʒ: 'dj', x: 'kh', ɲ: 'gn', j: 'y', w: 'ou', g: frontNext(context) ? 'gu' : 'g', s: betweenVowels(context) ? 'ss' : 's' } as Record<string, string>)[sound] ?? sound
    // En francés, la consonante final no suena y la n o la m nasalizan la vocal: se escriben de modo que se lean.
    if (context.last && context.previous?.kind === 'V' && !/^[rlfʃ]$/u.test(sound)) return sound === 's' ? 'sse' : spelled + 'e'
    if (/^[nm]$/u.test(sound) && context.previous?.kind === 'V' && !vowelNext(context) && !(context.next?.kind === 'C' && /^[gk]$/u.test(context.next.sound))) return spelled + spelled
    return spelled
  },
}

/** Vocales y diptongos, según cómo los escribiría alguien que habla ese idioma. */
const vowelSpelling: Readonly<Record<Reader, Readonly<{ single: Record<string, string>; pairs: Record<string, string>; glide?: Record<string, string> }>>> = {
  en: { single: { a: 'ah', e: 'eh', i: 'ee', o: 'oh', u: 'oo', ö: 'ur', ü: 'ew' }, pairs: { ai: 'eye', ei: 'ay', oi: 'oy', au: 'ow', ao: 'ow' }, glide: { i: 'y', u: 'w' } },
  de: { single: { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', ö: 'ö', ü: 'ü' }, pairs: { ai: 'ai', ei: 'ej', oi: 'eu', au: 'au' }, glide: { i: 'j', u: 'u' } },
  it: { single: { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', ö: 'ö', ü: 'ü' }, pairs: {} },
  'pt-BR': { single: { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', ö: 'ö', ü: 'ü' }, pairs: {} },
  fr: { single: { a: 'a', e: 'é', i: 'i', o: 'o', u: 'ou', ö: 'eu', ü: 'u' }, pairs: { ai: 'aï', ei: 'eï', oi: 'oï', au: 'aou', ui: 'oui' }, glide: { i: 'y', u: 'ou' } },
}

function spellNucleus(vowels: readonly string[], reader: Reader, place: Readonly<{ wordFinal: boolean; closed: boolean; stressed: boolean }>): string {
  const table = vowelSpelling[reader]
  let out = ''
  for (let index = 0; index < vowels.length;) {
    const pair = vowels[index]! + (vowels[index + 1] ?? '')
    if (table.pairs[pair]) { out += table.pairs[pair]; index += 2; continue }
    const vowel = vowels[index]!
    if (table.glide && index + 1 < vowels.length && table.glide[vowel]) { out += table.glide[vowel]; index += 1; continue }
    out += table.single[vowel] ?? vowel
    index += 1
  }
  if (vowels.length === 1 && place.wordFinal && !place.stressed) {
    // «e» y «o» finales: en alemán la «e» se diría muda y en Brasil se leerían «i» y «u».
    if (reader === 'de' && vowels[0] === 'e') return 'eh'
    if (reader === 'pt-BR' && vowels[0] === 'e') return 'ê'
    if (reader === 'pt-BR' && vowels[0] === 'o') return 'ô'
  }
  if (reader === 'fr' && place.closed && out === 'é') return 'è'
  return out
}

const onsetPair = /^[pbtdkgf][rl]$/u
/** Sílabas separadas con guiones y la tónica en mayúsculas: así se marca en guías de pronunciación de inglés, alemán, italiano, portugués y francés. */
function spellWord(spelling: string, language: LanguageId, reader: Reader): string {
  const items = toSounds(spelling, language)
  const spelled = items.map((item, index) => {
    const context: Context = { next: items[index + 1], previous: items[index - 1], first: index === 0, last: index === items.length - 1 }
    if (item.kind === 'C') return consonantSpelling[reader](item.sound, context)
    const after = items.slice(index + 1)
    const closed = after.length > 0 && after[0]!.kind === 'C' && (after.length === 1 || after[1]!.kind === 'C')
    return spellNucleus(item.vowels, reader, { wordFinal: index === items.length - 1, closed, stressed: item.stressed })
  })
  const nuclei = items.flatMap((item, index) => item.kind === 'V' ? [index] : [])
  if (nuclei.length < 2) return spelled.join('')
  // Corte de sílaba: una consonante entre vocales va con la siguiente; de un grupo, la última (o «pr», «bl»…).
  const cuts: number[] = []
  for (let k = 1; k < nuclei.length; k += 1) {
    const from = nuclei[k - 1]! + 1
    const to = nuclei[k]!
    const cluster = items.slice(from, to).map((item) => item.kind === 'C' ? item.sound : '')
    const take = cluster.length >= 2 && onsetPair.test(cluster.slice(-2).join('')) ? 2 : Math.min(1, cluster.length)
    cuts.push(to - take)
  }
  const syllables: { text: string; stressed: boolean }[] = []
  let start = 0
  for (const cut of [...cuts, items.length]) {
    const range = items.slice(start, cut)
    syllables.push({ text: spelled.slice(start, cut).join(''), stressed: range.some((item) => item.kind === 'V' && item.stressed) })
    start = cut
  }
  return syllables.map((syllable) => syllable.stressed ? syllable.text.toLocaleUpperCase() : syllable.text).join('-')
}

/** ¿Hay transcripción de este idioma para quien lee en ese otro? */
export function hasPhonetics(languageId: LanguageId, reader: LanguageId): boolean {
  return languageId !== reader && Boolean(transcribers[languageId])
}

/** Cómo se lee un texto, escrito con la ortografía del idioma de quien lee. Signos y espacios se conservan. */
export function phonetics(languageId: LanguageId, text: string, reader: LanguageId): string | undefined {
  if (!hasPhonetics(languageId, reader)) return undefined
  const transcribe = transcribers[languageId]!
  return text.replace(/[\p{L}]+/gu, (word) => {
    const spelling = transcribe(word)
    return reader === 'es-AR' ? spelling.replace(/¥/gu, 'y') : spellWord(spelling, languageId, reader)
  })
}

/** Texto de ayuda para el título de la transcripción (la capa de interfaz lo traduce). */
export function phoneticsHint(reader: LanguageId): string {
  return reader === 'es-AR' ? 'Cómo se lee, con la ortografía del español rioplatense (la tilde marca la sílaba tónica)' : 'Cómo se lee, escrito como en tu idioma (la sílaba tónica va en mayúsculas)'
}

/** ¿Hay transcripción rioplatense para palabras de este idioma? */
export function hasRioplatensePhonetics(languageId: LanguageId): boolean { return hasPhonetics(languageId, 'es-AR') }

/** Transcribe palabra por palabra con la ortografía rioplatense; signos y espacios se conservan. */
export function rioplatensePhonetics(languageId: LanguageId, text: string): string | undefined { return phonetics(languageId, text, 'es-AR') }
