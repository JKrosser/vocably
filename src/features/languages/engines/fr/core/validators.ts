import type { ValidationIssue } from '../../contract.ts'
import { analyzeAdjective, analyzeNounReadings, analyzeSubject, analyzeVerb, conjugatePresent, nounEntry, type NounAnalysis } from './morphology.ts'
import type { Gender, NumberValue } from './lexicon.ts'

type Token = { value: string; start: number; end: number }
type ArticleInfo = { gender: Gender | 'common'; number: NumberValue; kind: 'definite' | 'indefinite'; elided?: boolean }
export const articleForms: Readonly<Record<string, ArticleInfo>> = Object.freeze({
  le: { gender: 'masculine', number: 'singular', kind: 'definite' }, la: { gender: 'feminine', number: 'singular', kind: 'definite' },
  "l'": { gender: 'common', number: 'singular', kind: 'definite', elided: true }, les: { gender: 'common', number: 'plural', kind: 'definite' },
  un: { gender: 'masculine', number: 'singular', kind: 'indefinite' }, une: { gender: 'feminine', number: 'singular', kind: 'indefinite' },
  des: { gender: 'common', number: 'plural', kind: 'indefinite' },
})
const words = (text: string): Token[] => [...text.replace(/’/gu, "'").matchAll(/[\p{L}\p{M}]+'?/gu)].map((match) => ({ value: match[0], start: match.index ?? 0, end: (match.index ?? 0) + match[0].length }))
const lower = (value: string) => value.toLocaleLowerCase('fr-FR')
/** «l'ami» va pegado; el resto, separado por espacios. */
const adjacent = (text: string, left: Token, right: Token) => left.value.endsWith("'") ? left.end === right.start : /^\s+$/u.test(text.slice(left.end, right.start))

export function expectedArticle(noun: NounAnalysis, kind: ArticleInfo['kind']): string {
  if (noun.number === 'plural') return kind === 'definite' ? 'les' : 'des'
  if (kind === 'indefinite') return noun.gender === 'masculine' ? 'un' : 'une'
  if (nounEntry(noun.lemma)?.onset === 'vowel') return "l'"
  return noun.gender === 'masculine' ? 'le' : 'la'
}

function validateNominal(text: string, tokens: Token[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (let i = 0; i < tokens.length; i += 1) {
    const articleToken = tokens[i]!
    const article = articleForms[lower(articleToken.value)]
    if (!article) continue
    const nounAt = [i + 1, i + 2].find((position) => position < tokens.length && adjacent(text, tokens[position - 1]!, tokens[position]!) && analyzeNounReadings(tokens[position]!.value).length > 0
      && (position === i + 1 || analyzeAdjective(tokens[i + 1]!.value) !== undefined))
    if (nounAt === undefined) continue
    const nounToken = tokens[nounAt]!
    const readings = analyzeNounReadings(nounToken.value)
    const noun = readings.find((reading) => reading.number === article.number) ?? readings[0]!
    const expected = expectedArticle(noun, article.kind)
    // Delante de un adjetivo no hay elisión: «la petite école», «le grand homme».
    const expectedHere = nounAt === i + 2 && expected === "l'" ? (noun.gender === 'masculine' ? 'le' : 'la') : expected
    if (lower(articleToken.value) !== expectedHere) {
      const code = nounEntry(noun.lemma)?.onset !== 'consonant' && (article.elided || expected === "l'") ? 'FR-ARTICLE-ELISION' : 'FR-NOMINAL-ARTICLE-AGREEMENT'
      issues.push({ start: articleToken.start, end: articleToken.end, code, kind: 'error', domain: 'grammar', message: `L’article « ${articleToken.value} » ne s’accorde pas avec « ${noun.form} ».`, suggestion: expectedHere })
    }
    const adjectiveIndex = nounAt === i + 1 ? nounAt + 1 : i + 1
    const adjectiveToken = tokens[adjectiveIndex]
    const adjective = adjectiveToken && analyzeAdjective(adjectiveToken.value)
    const near = adjectiveToken && (adjectiveIndex === nounAt + 1 ? adjacent(text, nounToken, adjectiveToken) : adjacent(text, adjectiveToken, nounToken))
    if (adjective && near && (adjective.number !== noun.number || (adjective.gender !== 'common' && adjective.gender !== noun.gender))) {
      issues.push({ start: adjectiveToken.start, end: adjectiveToken.end, code: 'FR-NOMINAL-ADJECTIVE-AGREEMENT', kind: 'error', domain: 'grammar', message: `L’adjectif « ${adjective.form} » ne s’accorde pas avec le nom « ${noun.form} ».` })
    }
  }
  return issues
}

function validateSubjectVerb(text: string, tokens: Token[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (let i = 0; i < tokens.length - 1; i += 1) {
    const subject = analyzeSubject(tokens[i]!.value)
    const verbToken = tokens[i + 1]!
    if (!subject || !adjacent(text, tokens[i]!, verbToken)) continue
    const readings = analyzeVerb(verbToken.value)
    if (readings.length === 0 || readings.some((verb) => verb.person === subject.person && verb.number === subject.number)) continue
    const expected = conjugatePresent(readings[0]!.lemma, subject.person, subject.number)
    if (!expected) continue
    issues.push({ start: verbToken.start, end: verbToken.end, code: 'FR-VERB-PRESENT-AGREEMENT', kind: 'error', domain: 'grammar', message: `La forme « ${verbToken.value} » ne correspond pas au sujet « ${tokens[i]!.value} » au présent.`, suggestion: expected })
  }
  return issues
}

/** «je» delante de vocal o h muda se apostrofa: j'aime, j'habite. */
function validateElision(text: string, tokens: Token[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (let i = 0; i < tokens.length - 1; i += 1) {
    const token = tokens[i]!
    const next = tokens[i + 1]!
    if (!/^(je|me|te|se|ne)$/iu.test(token.value) || !/^\s+$/u.test(text.slice(token.end, next.start))) continue
    if (!/^[aeiouyàâéèêîôûh]/iu.test(next.value) || analyzeVerb(next.value).length === 0) continue
    issues.push({ start: token.start, end: next.start, code: 'FR-ARTICLE-ELISION', kind: 'error', domain: 'orthography', message: `« ${token.value} » s’élide devant une voyelle : « ${token.value[0]}'${next.value} ».`, suggestion: token.value[0] + "'" })
  }
  return issues
}

export function validateFrenchText(text: string): ValidationIssue[] {
  const tokens = words(text)
  return [...validateNominal(text, tokens), ...validateSubjectVerb(text, tokens), ...validateElision(text, tokens)].sort((left, right) => left.start - right.start)
}
