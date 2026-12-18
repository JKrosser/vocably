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
  const C = '[bcdfghjklmnpqrstvwxzJYSGKFTÑ§]'
  const Vx = '[aeiouyàâäéèêëîïôöûùüœOUÖEẼÃÕ]'
  // Mayúsculas = sonidos ya resueltos, para que otra regla no los vuelva a tocar.
  const rules: [RegExp, string][] = [
    [/^([ldmtsc])es$/u, '$1E'], [/(ez|et)$/u, 'E'],
    [/ge(?=[aoâu])/gu, 'J'], [/gu(?=[eiyéèêE])/gu, 'G'], [/g(?=[eiyéèêE])/gu, 'J'], [/j/gu, 'J'], [/ç/gu, 'S'], [/c(?=[eiyéèêE])/gu, 'S'],
    [/qu/gu, 'K'], [/ch/gu, '§'], [/ph/gu, 'F'], [/th/gu, 'T'], [/gn/gu, 'Ñ'], [/tion/gu, 'Sion'], [/h/gu, ''],
    [/^(v|m|tranK)ill/u, '$1il'], [/(?<=[aeou])il$/u, 'Y'], [/(?<=[aeou])ill/gu, 'Y'], [/ill/gu, 'iY'],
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

const transcribers: Partial<Record<LanguageId, (word: string) => string>> = { de: transcribeGermanWord, it: transcribeItalianWord, 'pt-BR': transcribePortugueseWord, fr: transcribeFrenchWord }

/** ¿Hay transcripción rioplatense para palabras de este idioma? */
export function hasRioplatensePhonetics(languageId: LanguageId): boolean { return Boolean(transcribers[languageId]) }

/** Transcribe palabra por palabra; signos y espacios se conservan. */
export function rioplatensePhonetics(languageId: LanguageId, text: string): string | undefined {
  const transcribe = transcribers[languageId]
  if (!transcribe) return undefined
  return text.replace(/[\p{L}]+/gu, (word) => transcribe(word))
}
