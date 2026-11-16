import type { ValidationIssue } from '../../contract.ts'
import type { RegionalPair } from './regionalTypes.ts'
import { analyzeNoun, analyzePresentParticiple, analyzePresentSimple, analyzePronoun, conjugatePresentSimple, nounEntry } from './morphology.ts'

type Token = { value: string; start: number; end: number }
type Subject = { person: number; number: 'singular' | 'plural' }
const wordTokens = (text: string): Token[] => [...text.matchAll(/[\p{L}\p{M}]+/gu)].map((match) => ({ value: match[0], start: match.index ?? 0, end: (match.index ?? 0) + match[0].length }))
const articleWords = new Set(['a', 'an', 'the'])
const beForms = new Set(['am', 'is', 'are'])
const contiguous = (text: string, before: Token, after: Token) => /^\s*$/u.test(text.slice(before.end, after.start))

function regionalIssue(token: Token, pair: RegionalPair): ValidationIssue {
  const type = pair.category === 'spelling' ? 'ortografía de variante' : 'equivalencia léxica regional'
  return { start: token.start, end: token.end, code: pair.category === 'spelling' ? 'EN-REGIONAL-SPELLING' : 'EN-REGIONAL-LEXICAL', kind: 'style', domain: pair.category === 'spelling' ? 'orthography' : 'register', message: `«${token.value}» es una forma reconocida de otra variante; para la configuración seleccionada se prefiere «${pair.preferred}» (${type}).`, suggestion: pair.preferred }
}

function validateRegionalForms(tokens: Token[], regionalPairs: readonly RegionalPair[]): ValidationIssue[] {
  const pairByAlternative = new Map(regionalPairs.map((pair) => [pair.alternative.toLocaleLowerCase('en-US'), pair]))
  return tokens.flatMap((token) => {
    const pair = pairByAlternative.get(token.value.toLocaleLowerCase('en-US'))
    return pair ? [regionalIssue(token, pair)] : []
  })
}

function validateArticles(text: string, tokens: Token[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (let index = 0; index < tokens.length - 1; index += 1) {
    const articleToken = tokens[index]!
    const article = articleToken.value.toLocaleLowerCase('en-US')
    if (!articleWords.has(article)) continue
    const nounToken = tokens[index + 1]!
    if (!contiguous(text, articleToken, nounToken)) continue
    const noun = analyzeNoun(nounToken.value)
    if (!noun) continue
    if (article === 'the') continue
    if (noun.countability === 'uncountable') {
      issues.push({ start: articleToken.start, end: nounToken.end, code: 'EN-ARTICLE-COUNTABILITY', kind: 'error', domain: 'grammar', message: `“${noun.form}” está marcado como incontable en el lexicón básico y no admite “${article}” en este uso.` })
      continue
    }
    if (noun.number === 'plural') {
      issues.push({ start: articleToken.start, end: articleToken.end, code: 'EN-ARTICLE-SINGULAR-COUNT', kind: 'error', domain: 'grammar', message: `“${article}” solo precede aquí a un sustantivo contable singular.` })
      continue
    }
    const entry = nounEntry(noun.lemma)
    if (!entry) continue
    const expected = entry.initialSound === 'vowel' ? 'an' : 'a'
    if (article !== expected) issues.push({ start: articleToken.start, end: articleToken.end, code: 'EN-ARTICLE-A-AN', kind: 'error', domain: 'grammar', message: `La forma del artículo depende del sonido inicial de «${noun.lemma}».`, suggestion: expected })
  }
  return issues
}

function subjectsFor(token: Token): Subject[] {
  const pronouns = analyzePronoun(token.value).filter((entry) => entry.grammaticalCase === 'subject')
  if (pronouns.length) return pronouns.map(({ person, number }) => ({ person, number }))
  const noun = analyzeNoun(token.value)
  if (noun) return [{ person: 3, number: noun.number }]
  return []
}

function expectedBe(subject: Subject): string { return subject.person === 1 && subject.number === 'singular' ? 'am' : subject.person === 3 && subject.number === 'singular' ? 'is' : 'are' }

function validateVerbAgreement(text: string, tokens: Token[], regionalOverrides: Readonly<Record<string, string>>): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (let index = 0; index < tokens.length; index += 1) {
    const subjectToken = tokens[index]!
    const subjects = subjectsFor(subjectToken)
    if (!subjects.length) continue
    const next = tokens[index + 1]
    if (!next || !contiguous(text, subjectToken, next)) continue
    const nextForm = next.value.toLocaleLowerCase('en-US')
    const simpleReadings = analyzePresentSimple(nextForm)
    const following = tokens[index + 2]
    const isProgressiveFrame = beForms.has(nextForm) && following && contiguous(text, next, following) && analyzePresentParticiple(following.value, regionalOverrides)
    if (simpleReadings.length && !isProgressiveFrame) {
      const mismatches = subjects.filter((subject) => !simpleReadings.some((reading) => reading.person === subject.person && reading.number === subject.number))
      const expected = mismatches.length ? conjugatePresentSimple(simpleReadings[0]!.lemma, mismatches[0]!.person, mismatches[0]!.number) : undefined
      if (expected) issues.push({ start: next.start, end: next.end, code: 'EN-PRESENT-SIMPLE-AGREEMENT', kind: 'error', domain: 'grammar', message: `La forma «${next.value}» no concuerda con «${subjectToken.value}» en presente simple.`, suggestion: expected })
    }

    if (beForms.has(nextForm)) {
      const expectedSet = new Set(subjects.map(expectedBe))
      if (!expectedSet.has(nextForm)) issues.push({ start: next.start, end: next.end, code: 'EN-PRESENT-CONTINUOUS-FORM', kind: 'error', domain: 'grammar', message: `La forma presente de “be” no concuerda con «${subjectToken.value}».`, suggestion: [...expectedSet][0] })
      const participleToken = following
      if (participleToken && contiguous(text, next, participleToken) && analyzePresentParticiple(participleToken.value, regionalOverrides)) continue
    }

    const participleLemma = analyzePresentParticiple(nextForm, regionalOverrides)
    if (participleLemma) {
      const suggestion = [...new Set(subjects.map(expectedBe))][0]
      issues.push({ start: next.start, end: next.end, code: 'EN-PRESENT-CONTINUOUS-FORM', kind: 'error', domain: 'grammar', message: `Falta la forma de “be” antes del participio presente «${next.value}».`, suggestion })
    }
  }
  return issues
}

export function validateEnglishText(text: string, regionalPairs: readonly RegionalPair[], regionalOverrides: Readonly<Record<string, string>>): ValidationIssue[] {
  const tokens = wordTokens(text)
  return [...validateRegionalForms(tokens, regionalPairs), ...validateArticles(text, tokens), ...validateVerbAgreement(text, tokens, regionalOverrides)].sort((left, right) => left.start - right.start)
}
