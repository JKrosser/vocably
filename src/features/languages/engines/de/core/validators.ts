import { nouns, pronouns, verbParadigm } from './lexicon.ts'

const nounForms = new Map<string, { lemma: string; gender: string; number: string }>()
for (const noun of nouns) {
  nounForms.set(noun.lemma, { lemma: noun.lemma, gender: noun.gender, number: 'singular' })
  nounForms.set(noun.plural, { lemma: noun.lemma, gender: noun.gender, number: 'plural' })
}
const definite: Record<string, { gender: string; number: string; case: string }> = {
  der: { gender: 'masculine', number: 'singular', case: 'nominative' }, den: { gender: 'masculine', number: 'singular', case: 'accusative' },
  die: { gender: 'feminine', number: 'singular', case: 'nominative-or-accusative' }, das: { gender: 'neuter', number: 'singular', case: 'nominative-or-accusative' },
}
const indefinite: Record<string, { gender: string; number: string; case: string }> = {
  ein: { gender: 'masculine-or-neuter', number: 'singular', case: 'nominative-or-accusative' }, einen: { gender: 'masculine', number: 'singular', case: 'accusative' }, eine: { gender: 'feminine', number: 'singular', case: 'nominative-or-accusative' },
}
const finiteToLemma = new Map<string, string[]>()
for (const lemma of ['sein', 'haben', 'werden', 'gehen', 'machen', 'sprechen', 'lernen', 'kaufen', 'wohnen', 'spielen']) {
  const paradigm = verbParadigm(lemma)!
  for (const form of paradigm.forms) finiteToLemma.set(form, [...(finiteToLemma.get(form) ?? []), lemma])
}
const subjectForms = new Set(['ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr'])
function isSubjectForm(value: string) { return subjectForms.has(value.toLocaleLowerCase('de-DE')) || value === 'Sie' }
const unambiguousNominativePronouns = new Set(['ich', 'du', 'er', 'wir', 'ihr'])
const transitiveFrames = new Set(['haben', 'sehen', 'kaufen', 'machen'])
const tokenPattern = /[\p{L}\p{M}]+/gu
type Token = { text: string; lower: string; start: number; end: number }
type Issue = { start: number; end: number; code: string; message: string; kind: 'error'; domain: 'orthography' | 'morphology' | 'syntax' | 'grammar'; suggestion?: string }

export function analyzeGerman(text: string) {
  const annotations: { start: number; end: number; category: string; value: string; lemma?: string; features?: Record<string, string> }[] = []
  for (const match of text.matchAll(tokenPattern)) {
    const value = match[0], start = match.index ?? 0, end = start + value.length, lower = value.toLocaleLowerCase('de-DE')
    const noun = nounForms.get(value) ?? nounForms.get(lower)
    if (noun) annotations.push({ start, end, category: 'noun', value, lemma: noun.lemma, features: { gender: noun.gender, number: noun.number } })
    const readings = pronouns.filter((p) => p.form.toLocaleLowerCase('de-DE') === lower)
    for (const reading of readings) annotations.push({ start, end, category: 'pronoun', value, lemma: reading.form, features: { person: String(reading.person), number: reading.number, case: reading.case, ...(reading.gender ? { gender: reading.gender } : {}) } })
    for (const [lemma, paradigm] of [['sein', verbParadigm('sein')!], ['haben', verbParadigm('haben')!], ['werden', verbParadigm('werden')!], ['gehen', verbParadigm('gehen')!], ['machen', verbParadigm('machen')!], ['sprechen', verbParadigm('sprechen')!], ['lernen', verbParadigm('lernen')!], ['kaufen', verbParadigm('kaufen')!], ['wohnen', verbParadigm('wohnen')!], ['spielen', verbParadigm('spielen')!]] as const) {
      paradigm.forms.forEach((form, index) => { if (form === lower) annotations.push({ start, end, category: 'verb', value, lemma, features: { person: ['1','2','3','1','2','3'][index]!, number: index < 3 ? 'singular' : 'plural', mood: 'indicative', tense: 'present' } }) })
    }
    const art = definite[lower] ?? indefinite[lower]
    if (art) annotations.push({ start, end, category: 'article', value, features: art })
  }
  return annotations.sort((a, b) => a.start - b.start || a.category.localeCompare(b.category))
}

function tokensOf(text: string): Token[] { return [...text.matchAll(tokenPattern)].map((m) => ({ text: m[0], lower: m[0].toLocaleLowerCase('de-DE'), start: m.index ?? 0, end: (m.index ?? 0) + m[0].length })) }
function isSentenceBreakBetween(text: string, left: Token, right: Token) { return /[.!?\n]/u.test(text.slice(left.end, right.start)) }
function issue(start: number, end: number, code: string, message: string, domain: Issue['domain'], suggestion?: string): Issue { return { start, end, code, message, kind: 'error', domain, ...(suggestion ? { suggestion } : {}) } }

export function validateGerman(text: string): Issue[] {
  const tokens = tokensOf(text), issues: Issue[] = []
  // Only registered nouns are checked for capitalization; unknown words remain unjudged.
  for (const token of tokens) {
    const known = [...nouns].find((n) => n.lemma.toLocaleLowerCase('de-DE') === token.lower || n.plural.toLocaleLowerCase('de-DE') === token.lower)
    if (known && token.text === token.text.toLocaleLowerCase('de-DE')) issues.push(issue(token.start, token.end, 'DE-NOUN-CAPITALIZATION', `El sustantivo registrado «${token.text}» lleva mayúscula en alemán.`, 'orthography', known.lemma.toLocaleLowerCase('de-DE') === token.lower ? known.lemma : known.plural))
  }
  for (let i = 0; i < tokens.length - 1; i++) {
    const a = tokens[i]!, b = tokens[i + 1]!
    if (isSentenceBreakBetween(text, a, b)) continue
    const noun = nounForms.get(b.text)
    if (!noun || !['der','den','die','das','ein','einen','eine','kein','keinen','keine'].includes(a.lower)) continue
    // Check case only in two closed frames: initial nominal subject, or object after listed transitive verbs.
    let grammaticalCase: 'nominative' | 'accusative' | undefined
    if (i === 0 || (i === 1 && isSubjectForm(tokens[0]!.text))) grammaticalCase = 'nominative'
    else if (i >= 1 && [...(finiteToLemma.get(tokens[i - 1]!.lower) ?? [])].some((lemma) => transitiveFrames.has(lemma))) grammaticalCase = 'accusative'
    if (!grammaticalCase) continue
    // Initial der + feminine noun can be a dative phrase; dative is outside coverage, so keep it unresolved.
    if (grammaticalCase === 'nominative' && a.lower === 'der' && noun.gender === 'feminine') continue
    const table = a.lower in definite ? definite[a.lower]! : indefinite[a.lower] ?? ({ kein: indefinite.ein, keinen: indefinite.einen, keine: indefinite.eine } as Record<string, typeof indefinite.ein>)[a.lower]
    if (!table) continue
    const caseOk = table.case === 'nominative-or-accusative' || table.case === grammaticalCase
    const pluralArticle = noun.number === 'plural' && (a.lower === 'die' || a.lower === 'keine')
    const genderOk = pluralArticle || table.gender === noun.gender || (table.gender === 'masculine-or-neuter' && ['masculine', 'neuter'].includes(noun.gender))
    const numberOk = table.number === noun.number || pluralArticle
    if (!caseOk || !genderOk || !numberOk) {
      const correctArticle = grammaticalCase === 'accusative' && noun.gender === 'masculine' && noun.number === 'singular' ? (a.lower.startsWith('kein') ? 'keinen' : a.lower.startsWith('ein') ? 'einen' : 'den')
        : noun.number === 'plural' ? (a.lower.startsWith('kein') ? 'keine' : 'die')
        : noun.gender === 'masculine' ? (a.lower.startsWith('kein') ? 'kein' : a.lower.startsWith('ein') ? 'ein' : 'der')
        : noun.gender === 'feminine' ? (a.lower.startsWith('kein') ? 'keine' : a.lower.startsWith('ein') ? 'eine' : 'die')
        : (a.lower.startsWith('kein') ? 'kein' : a.lower.startsWith('ein') ? 'ein' : 'das')
      issues.push(issue(a.start, b.end, 'DE-ARTICLE-AGREEMENT', `El artículo «${a.text}» no concuerda con «${b.text}» en el ${grammaticalCase === 'nominative' ? 'nominativo' : 'acusativo'} cubierto.`, 'grammar', correctArticle))
    }
  }
  // Pronoun case is judged only in the same adjacent subject/object frames; ambiguous sie/es stay unresolved.
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]!
    if (i >= 2 && [...(finiteToLemma.get(tokens[i - 1]!.lower) ?? [])].some((lemma) => transitiveFrames.has(lemma)) && unambiguousNominativePronouns.has(token.lower)) {
      issues.push(issue(token.start, token.end, 'DE-PRONOUN-CASE', `«${token.text}» es una forma nominativa; este marco de objeto requiere una forma acusativa.`, 'grammar'))
    }
  }
  // Subject + finite-verb agreement in adjacent, registered pronoun frames.
  for (let i = 0; i < tokens.length - 1; i++) {
    const subject = tokens[i]!, verb = tokens[i + 1]!
    if (isSentenceBreakBetween(text, subject, verb) || !isSubjectForm(subject.text)) continue
    const normalizedSubject = subject.text.toLocaleLowerCase('de-DE')
    const readings = pronouns.filter((p) => p.form.toLocaleLowerCase('de-DE') === normalizedSubject && p.case === 'nominative')
    const matching = readings.some((r) => ['sein','haben','werden','gehen','machen','sprechen','lernen','kaufen','wohnen','spielen'].some((lemma) => {
      const paradigm = verbParadigm(lemma)!
      const index = r.number === 'singular' ? r.person - 1 : r.person === 1 ? 3 : r.person === 2 ? 4 : 5
      return paradigm.forms[index] === verb.lower
    }))
    if (!matching && [...finiteToLemma.keys()].includes(verb.lower)) issues.push(issue(verb.start, verb.end, 'DE-SUBJECT-VERB-AGREEMENT', `La forma verbal registrada «${verb.text}» no concuerda con el sujeto «${subject.text}».`, 'grammar'))
  }
  // Basic main clauses and simple questions only; subordinate/complex clauses are not inferred.
  for (let i = 0; i < tokens.length; i++) {
    const first = tokens[i]!
    if (i > 0 && !isSentenceBreakBetween(text, tokens[i - 1]!, first)) continue
    const interrogatives = new Set(['wer', 'was', 'wann', 'wo', 'warum', 'wie', 'wohin', 'woher'])
    if (interrogatives.has(first.lower) && tokens[i + 1] && finiteToLemma.has(tokens[i + 1]!.lower)) continue
    const hasPronounSubject = tokens[i + 1] && isSubjectForm(tokens[i + 1]!.text)
    const hasNominalSubject = tokens[i + 2] && nounForms.has(tokens[i + 2]!.text) && ['der','die','das','ein','eine'].includes(tokens[i + 1]!.lower)
    if (interrogatives.has(first.lower) && (hasPronounSubject || hasNominalSubject)) {
      const finiteAfterSubject = tokens.slice(i + 2 + (hasNominalSubject ? 1 : 0)).find((token) => finiteToLemma.has(token.lower))
      if (finiteAfterSubject) issues.push(issue(first.start, finiteAfterSubject.end, 'DE-QUESTION-WORD-ORDER', 'En esta pregunta W simple cubierta, el verbo finito sigue a la palabra interrogativa.', 'syntax'))
      continue
    }
    if (text.trimEnd().endsWith('?') && finiteToLemma.has(first.lower) && tokens[i + 1] && isSubjectForm(tokens[i + 1]!.text)) continue
    if (!isSubjectForm(first.text)) continue
    let finiteIndex = -1
    for (let j = i + 1; j < tokens.length; j++) {
      if (isSentenceBreakBetween(text, tokens[j - 1]!, tokens[j]!)) break
      if (finiteToLemma.has(tokens[j]!.lower)) { finiteIndex = j; break }
    }
    if (finiteIndex > i + 1) issues.push(issue(first.start, tokens[finiteIndex]!.end, 'DE-MAIN-CLAUSE-V2', 'En esta oración principal cubierta, el verbo finito debe ocupar la segunda posición.', 'syntax'))
  }
  return issues
}

export const issueExplanations: Readonly<Record<string, string>> = Object.freeze({
  'DE-NOUN-CAPITALIZATION': 'Los sustantivos alemanes se escriben con inicial mayúscula. Esta comprobación se limita a sustantivos registrados.',
  'DE-ARTICLE-AGREEMENT': 'En los marcos nominativos o acusativos cubiertos, el artículo debe concordar con género y número del sustantivo y expresar el caso correspondiente.',
  'DE-SUBJECT-VERB-AGREEMENT': 'La forma finita debe concordar con persona y número del sujeto en los paradigmas registrados.',
  'DE-PRONOUN-CASE': 'En los marcos cubiertos, el pronombre debe llevar nominativo como sujeto o acusativo como objeto. Las formas ambiguas no se fuerzan a una lectura.',
  'DE-MAIN-CLAUSE-V2': 'En las oraciones principales declarativas cubiertas, el verbo finito ocupa la segunda posición sintáctica (V2).',
  'DE-QUESTION-WORD-ORDER': 'En la pregunta W simple cubierta, el verbo finito ocupa la segunda posición, después de la palabra interrogativa.',
})
