import type { ValidationIssue } from '../../contract.ts'
import { analyzeAdjective, analyzeNoun, analyzeVerb, conjugatePresent, type VerbNumber, type VerbPerson } from './morphology.ts'
import { nouns } from './lexicon.ts'
import type { Gender, NumberValue } from './lexicon.ts'

type Token = { value: string; start: number; end: number }
type Article = { gender: Gender | 'common'; number: NumberValue; kind: 'definite' | 'indefinite' }
const articleForms: Readonly<Record<string, Article>> = Object.freeze({
  il: { gender: 'masculine', number: 'singular', kind: 'definite' }, lo: { gender: 'masculine', number: 'singular', kind: 'definite' }, "l'": { gender: 'common', number: 'singular', kind: 'definite' }, 'l’': { gender: 'common', number: 'singular', kind: 'definite' },
  i: { gender: 'masculine', number: 'plural', kind: 'definite' }, gli: { gender: 'masculine', number: 'plural', kind: 'definite' },
  la: { gender: 'feminine', number: 'singular', kind: 'definite' }, le: { gender: 'feminine', number: 'plural', kind: 'definite' },
  un: { gender: 'masculine', number: 'singular', kind: 'indefinite' }, uno: { gender: 'masculine', number: 'singular', kind: 'indefinite' },
  una: { gender: 'feminine', number: 'singular', kind: 'indefinite' }, "un'": { gender: 'feminine', number: 'singular', kind: 'indefinite' }, "un’": { gender: 'feminine', number: 'singular', kind: 'indefinite' },
})
const specialOnsets = new Set(['s-cluster', 'z', 'gn', 'ps', 'pn', 'x', 'y'])
const vowelInitial = (value: string) => /^[aeiouàèéìòóù]/iu.test(value)
const tokens = (text: string): Token[] => [...text.matchAll(/[\p{L}\p{M}]+(?:['’])?/gu)].map((match) => ({ value: match[0], start: match.index ?? 0, end: (match.index ?? 0) + match[0].length }))

function expectedArticle(noun: NonNullable<ReturnType<typeof analyzeNoun>>, kind: Article['kind']): string | undefined {
  const entry = noun.lemma
  const record = nounOnsets.get(entry)
  if (!record) return undefined
  const special = specialOnsets.has(record.onset)
  const vowel = record.onset === 'vowel'
  if (kind === 'indefinite' && noun.number === 'plural') return undefined // Italian has no plural indefinite article.
  if (kind === 'indefinite') {
    if (noun.gender === 'feminine') return vowel ? "un'" : 'una'
    return special ? 'uno' : 'un'
  }
  if (noun.gender === 'feminine') return noun.number === 'plural' ? 'le' : vowel ? "l'" : 'la'
  if (noun.number === 'plural') return special || vowel ? 'gli' : 'i'
  return vowel ? "l'" : special ? 'lo' : 'il'
}
const nounOnsets = new Map(nouns.map((entry) => [entry.lemma, entry]))

function articleIssue(articleToken: Token, noun: NonNullable<ReturnType<typeof analyzeNoun>>, suggested: string): ValidationIssue {
  return { start: articleToken.start, end: articleToken.end, code: 'IT-NOMINAL-ARTICLE-FORM', kind: 'error', domain: 'grammar', message: `L’articolo non concorda con la forma registrata «${noun.form}».`, suggestion: suggested }
}

function validateNounPhrase(text: string, parts: Token[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (let i = 0; i < parts.length; i += 1) {
    const articleToken = parts[i]!
    const articleKey = articleToken.value.toLocaleLowerCase('it-IT')
    const article = articleForms[articleKey]
    if (!article) continue
    // Article + (optional known adjective) + known noun; only these reviewed sequences are checked.
    const candidates = [i + 1, i + 2]
    const nounIndex = candidates.find((candidate) => candidate < parts.length && /^\s*$/u.test(text.slice(parts[candidate - 1]!.end, parts[candidate]!.start)) && analyzeNoun(parts[candidate]!.value) !== undefined && (candidate === i + 1 || (analyzeAdjective(parts[i + 1]!.value) !== undefined && /^\s*$/u.test(text.slice(parts[i]!.end, parts[i + 1]!.start)))))
    if (nounIndex === undefined) continue
    const nounToken = parts[nounIndex]!
    const noun = analyzeNoun(nounToken.value)!
    const suggested = expectedArticle(noun, article.kind)
    if (!suggested) continue
    const expectedVariants = new Set([suggested])
    if (article.kind === 'indefinite' && noun.gender === 'feminine' && noun.number === 'singular' && vowelInitial(noun.form)) expectedVariants.add('una') // Treccani records the full form as an accepted written alternative.
    const actual = articleToken.value.toLocaleLowerCase('it-IT').replace('’', "'")
    if ((article.gender !== 'common' && article.gender !== noun.gender) || article.number !== noun.number || !expectedVariants.has(actual)) {
      issues.push(articleIssue(articleToken, noun, suggested))
    }
    const adjectiveIndex = nounIndex === i + 1 ? nounIndex + 1 : i + 1
    const adjectiveToken = parts[adjectiveIndex]
    const adjective = adjectiveToken ? analyzeAdjective(adjectiveToken.value) : undefined
    const adjacent = adjectiveToken && (adjectiveIndex === nounIndex + 1
      ? /^\s*$/u.test(text.slice(nounToken.end, adjectiveToken.start))
      : /^\s*$/u.test(text.slice(adjectiveToken.end, nounToken.start)))
    if (adjective && adjacent && (adjective.number !== noun.number || (adjective.gender !== 'common' && adjective.gender !== noun.gender))) {
      issues.push({ start: adjectiveToken!.start, end: adjectiveToken!.end, code: 'IT-NOMINAL-ADJECTIVE-AGREEMENT', kind: 'error', domain: 'grammar', message: `L’aggettivo «${adjective.form}» non concorda con il nome «${noun.form}».` })
    }
  }
  return issues
}

const subjectPerson: Readonly<Record<string, { person: VerbPerson; number: VerbNumber }>> = Object.freeze({ io: { person: 1, number: 'singular' }, tu: { person: 2, number: 'singular' }, lui: { person: 3, number: 'singular' }, lei: { person: 3, number: 'singular' }, noi: { person: 1, number: 'plural' }, voi: { person: 2, number: 'plural' }, loro: { person: 3, number: 'plural' } })
function validateSubjectVerb(text: string, parts: Token[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (let i = 0; i < parts.length - 1; i += 1) {
    const subject = subjectPerson[parts[i]!.value.toLocaleLowerCase('it-IT')]
    const verbToken = parts[i + 1]!
    if (!/^\s*$/u.test(text.slice(parts[i]!.end, verbToken.start))) continue
    const readings = analyzeVerb(verbToken.value)
    if (!subject || readings.length === 0 || readings.some((verb) => subject.person === verb.person && subject.number === verb.number)) continue
    const verb = readings[0]!
    const expected = conjugatePresent(verb.lemma, subject.person, subject.number)
    if (!expected) continue
    issues.push({ start: verbToken.start, end: verbToken.end, code: 'IT-VERB-PRESENT-AGREEMENT', kind: 'error', domain: 'grammar', message: `La forma «${verb.form}» non corrisponde al soggetto «${parts[i]!.value}» nel presente indicativo.`, suggestion: expected })
  }
  return issues
}

export function validateItalianText(text: string): ValidationIssue[] {
  const parts = tokens(text)
  return [...validateNounPhrase(text, parts), ...validateSubjectVerb(text, parts)].sort((left, right) => left.start - right.start)
}

export function expectedArticleForLemma(form: string, kind: Article['kind']): string | undefined {
  const noun = analyzeNoun(form)
  return noun ? expectedArticle(noun, kind) : undefined
}
