import type { ValidationIssue } from '../../contract.ts'
import { analyzeAdjective, analyzeNoun, analyzePronoun, analyzeVerb, conjugatePresent } from './morphology.ts'
import type { Gender, NumberValue } from './lexicon.ts'

type Token = { value: string; start: number; end: number }
type ArticleInfo = { gender: Gender; number: NumberValue; kind: 'definite' | 'indefinite'; family?: 'de' | 'em' | 'por' | 'a' }
type SubjectInfo = { form: string; endToken: number; person: 1 | 2 | 3; number: NumberValue }
const articles: Readonly<Record<string, ArticleInfo>> = Object.freeze({
  o: { gender: 'masculine', number: 'singular', kind: 'definite' }, a: { gender: 'feminine', number: 'singular', kind: 'definite' },
  os: { gender: 'masculine', number: 'plural', kind: 'definite' }, as: { gender: 'feminine', number: 'plural', kind: 'definite' },
  um: { gender: 'masculine', number: 'singular', kind: 'indefinite' }, uma: { gender: 'feminine', number: 'singular', kind: 'indefinite' },
  uns: { gender: 'masculine', number: 'plural', kind: 'indefinite' }, umas: { gender: 'feminine', number: 'plural', kind: 'indefinite' },
})
const contractions: Readonly<Record<string, ArticleInfo>> = Object.freeze({
  do: { gender: 'masculine', number: 'singular', kind: 'definite', family: 'de' }, da: { gender: 'feminine', number: 'singular', kind: 'definite', family: 'de' },
  dos: { gender: 'masculine', number: 'plural', kind: 'definite', family: 'de' }, das: { gender: 'feminine', number: 'plural', kind: 'definite', family: 'de' },
  no: { gender: 'masculine', number: 'singular', kind: 'definite', family: 'em' }, na: { gender: 'feminine', number: 'singular', kind: 'definite', family: 'em' },
  nos: { gender: 'masculine', number: 'plural', kind: 'definite', family: 'em' }, nas: { gender: 'feminine', number: 'plural', kind: 'definite', family: 'em' },
  pelo: { gender: 'masculine', number: 'singular', kind: 'definite', family: 'por' }, pela: { gender: 'feminine', number: 'singular', kind: 'definite', family: 'por' },
  pelos: { gender: 'masculine', number: 'plural', kind: 'definite', family: 'por' }, pelas: { gender: 'feminine', number: 'plural', kind: 'definite', family: 'por' },
  ao: { gender: 'masculine', number: 'singular', kind: 'definite', family: 'a' }, 'à': { gender: 'feminine', number: 'singular', kind: 'definite', family: 'a' },
  aos: { gender: 'masculine', number: 'plural', kind: 'definite', family: 'a' }, 'às': { gender: 'feminine', number: 'plural', kind: 'definite', family: 'a' },
  num: { gender: 'masculine', number: 'singular', kind: 'indefinite', family: 'em' }, numa: { gender: 'feminine', number: 'singular', kind: 'indefinite', family: 'em' },
})
const familyForms: Readonly<Record<NonNullable<ArticleInfo['family']>, Readonly<Record<Gender, readonly [string, string]>>>> = Object.freeze({
  de: { masculine: ['do', 'dos'], feminine: ['da', 'das'] },
  em: { masculine: ['no', 'nos'], feminine: ['na', 'nas'] },
  por: { masculine: ['pelo', 'pelos'], feminine: ['pela', 'pelas'] },
  a: { masculine: ['ao', 'aos'], feminine: ['à', 'às'] },
})
const words = (text: string): Token[] => [...text.matchAll(/[\p{L}\p{M}]+/gu)].map((match) => ({ value: match[0], start: match.index ?? 0, end: (match.index ?? 0) + match[0].length }))
const adjacent = (text: string, left: Token, right: Token) => /^\s*$/u.test(text.slice(left.end, right.start))

function expectedArticle(kind: ArticleInfo['kind'], gender: Gender, number: NumberValue): string {
  if (kind === 'definite') return gender === 'masculine' ? number === 'singular' ? 'o' : 'os' : number === 'singular' ? 'a' : 'as'
  return gender === 'masculine' ? number === 'singular' ? 'um' : 'uns' : number === 'singular' ? 'uma' : 'umas'
}
function expectedContraction(family: NonNullable<ArticleInfo['family']>, gender: Gender, number: NumberValue, kind: ArticleInfo['kind']): string | undefined {
  if (family === 'em' && kind === 'indefinite') return number === 'singular' ? gender === 'masculine' ? 'num' : 'numa' : undefined
  const forms = familyForms[family][gender]
  return forms[number === 'singular' ? 0 : 1]
}

function validateNominal(text: string, tokens: Token[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const reportedAdjectives = new Set<number>()
  for (let i = 0; i < tokens.length; i += 1) {
    const modifier = tokens[i]!
    const modifierForm = modifier.value.toLocaleLowerCase('pt-BR')
    const article = articles[modifierForm]
    const contraction = contractions[modifierForm]
    const determiner = article ?? contraction
    const nounAt = [i + 1, i + 2].find((position) => position < tokens.length && adjacent(text, tokens[position - 1]!, tokens[position]!) && analyzeNoun(tokens[position]!.value) && (position === i + 1 || (adjacent(text, modifier, tokens[i + 1]!) && analyzeAdjective(tokens[i + 1]!.value))))
    if (determiner && nounAt !== undefined) {
      const nounToken = tokens[nounAt]!
      const noun = analyzeNoun(nounToken.value)!
      const expected = determiner.family ? expectedContraction(determiner.family, noun.gender, noun.number, determiner.kind) : expectedArticle(determiner.kind, noun.gender, noun.number)
      const invalidNumberForIndefiniteContraction = Boolean(determiner.family && determiner.kind === 'indefinite' && noun.number === 'plural')
      if (determiner.gender !== noun.gender || determiner.number !== noun.number || invalidNumberForIndefiniteContraction) {
        const code = determiner.family ? 'PTBR-CONTRACTION-AGREEMENT' : 'PTBR-NOMINAL-ARTICLE-AGREEMENT'
        issues.push({ start: modifier.start, end: modifier.end, code, kind: 'error', domain: 'grammar', message: `A forma «${modifier.value}» não concorda em gênero e número com «${noun.form}».`, ...(expected ? { suggestion: expected } : {}) })
      }
      const adjectiveIndex = nounAt === i + 1 ? nounAt + 1 : i + 1
      const adjectiveToken = tokens[adjectiveIndex]
      const adjective = adjectiveToken && analyzeAdjective(adjectiveToken.value)
      const nounAndAdjectiveAdjacent = adjectiveToken && (adjectiveIndex === nounAt + 1 ? adjacent(text, nounToken, adjectiveToken) : adjacent(text, adjectiveToken, nounToken))
      if (adjective && nounAndAdjectiveAdjacent && (adjective.number !== noun.number || (adjective.gender !== 'common' && adjective.gender !== noun.gender))) {
        issues.push({ start: adjectiveToken.start, end: adjectiveToken.end, code: 'PTBR-NOMINAL-ADJECTIVE-AGREEMENT', kind: 'error', domain: 'grammar', message: `O adjetivo «${adjective.form}» não concorda com o substantivo «${noun.form}».` })
        reportedAdjectives.add(adjectiveIndex)
      }
    }

    const noun = analyzeNoun(modifier.value)
    const adjectiveToken = tokens[i + 1]
    const adjective = adjectiveToken && analyzeAdjective(adjectiveToken.value)
    if (noun && adjective && adjacent(text, modifier, adjectiveToken) && (noun.number !== adjective.number || noun.gender !== adjective.gender && adjective.gender !== 'common')) {
      if (!reportedAdjectives.has(i + 1)) issues.push({ start: adjectiveToken.start, end: adjectiveToken.end, code: 'PTBR-NOMINAL-ADJECTIVE-AGREEMENT', kind: 'error', domain: 'grammar', message: `O adjetivo «${adjective.form}» não concorda com o substantivo «${noun.form}».` })
    }
  }
  return issues
}

function subjectAt(text: string, tokens: Token[], index: number): SubjectInfo | undefined {
  const first = tokens[index]!.value.toLocaleLowerCase('pt-BR')
  if (first === 'a' && tokens[index + 1]?.value.toLocaleLowerCase('pt-BR') === 'gente' && adjacent(text, tokens[index]!, tokens[index + 1]!)) return { form: 'a gente', endToken: index + 1, person: 3, number: 'singular' }
  const pronoun = analyzePronoun(first).find((entry) => entry.role === 'subject')
  return pronoun ? { form: first, endToken: index, person: pronoun.agreementPerson, number: pronoun.number } : undefined
}

function validateVerbAgreement(text: string, tokens: Token[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (let i = 0; i < tokens.length - 1; i += 1) {
    const subject = subjectAt(text, tokens, i)
    if (!subject) continue
    const verbIndex = subject.endToken + 1
    const verbToken = tokens[verbIndex]
    if (!verbToken || !adjacent(text, tokens[subject.endToken]!, verbToken)) continue
    const readings = analyzeVerb(verbToken.value)
    if (!readings.length || readings.some((reading) => reading.person === subject.person && reading.number === subject.number)) continue
    const tuThirdSingular = subject.form === 'tu' && readings.every((reading) => reading.person === 3 && reading.number === 'singular')
    if (tuThirdSingular) {
      issues.push({ start: verbToken.start, end: verbToken.end, code: 'PTBR-TU-VARIANT-AGREEMENT', kind: 'style', domain: 'register', message: 'Esta concordância de «tu» com forma de terceira pessoa está documentada em variedades brasileiras; não é classificada aqui como erro nacional.' })
      continue
    }
    const expected = conjugatePresent(readings[0]!.lemma, subject.person, subject.number)
    if (expected) issues.push({ start: verbToken.start, end: verbToken.end, code: 'PTBR-VERB-PRESENT-AGREEMENT', kind: 'error', domain: 'grammar', message: `A forma «${verbToken.value}» não concorda com o sujeito «${subject.form}» no presente do indicativo.`, suggestion: expected })
  }
  return issues
}

export function validatePortugueseText(text: string): ValidationIssue[] {
  const tokens = words(text)
  return [...validateNominal(text, tokens), ...validateVerbAgreement(text, tokens)].sort((a, b) => a.start - b.start)
}

export { articles as articleForms, contractions as contractionForms }
