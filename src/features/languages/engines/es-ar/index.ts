import type { AnalysisOutput, CorrectionOutput, CorrectionRequest, EngineCapabilities, EngineResult, ExplanationOutput, ExplanationRequest, LanguageEngine, TextRequest, ValidationOutput } from '../contract.ts'
import type { LanguageId, RegionalVariantId } from '../../types.ts'
import { createUnconfiguredEngine } from '../shared/unconfiguredEngine.ts'
import { analyzeRegularVerbForm, explainKnownIssue, findDocumentedVoseoConstructions, findKnownForm, findKnownNominalForm, validateSpanishText } from './core/index.ts'

const engineId: LanguageId = 'es-AR'
const variantId: RegionalVariantId = 'es-AR'
const capabilities: EngineCapabilities = Object.freeze({ analysis: true, validation: true, explanation: true, learning: false, translation: false, correction: true })
const unconfigured = createUnconfiguredEngine(engineId, [variantId])
const assertVariant = (requested: RegionalVariantId) => {
  if (requested !== variantId) throw new Error(`Variant ${requested} is not supported by ${engineId}`)
}

function analyze(request: TextRequest): Promise<EngineResult<AnalysisOutput>> {
  assertVariant(request.variantId)
  const annotations: AnalysisOutput['annotations'][number][] = []
  const tokens = /[\p{L}\p{M}]+/gu
  for (const match of request.text.matchAll(tokens)) {
    const token = match[0]
    const start = match.index ?? 0
    const entry = findKnownForm(token)
    if (entry) annotations.push({ start, end: start + token.length, category: entry.partOfSpeech, value: token, lemma: entry.lemma, features: entry.features })
    const regularVerb = analyzeRegularVerbForm(token)
    if (!entry && regularVerb) annotations.push({ start, end: start + token.length, category: regularVerb.partOfSpeech, value: token, lemma: regularVerb.lemma, features: { person: String(regularVerb.person), number: regularVerb.number, mood: regularVerb.mood, tense: regularVerb.tense, treatment: regularVerb.treatment, formation: regularVerb.formation } })
    const noun = findKnownNominalForm(token)
    if (noun) annotations.push({ start, end: start + token.length, category: 'noun', value: token, lemma: noun.lemma, features: { gender: noun.gender, number: noun.number, formation: noun.formation } })
  }
  for (const match of findDocumentedVoseoConstructions(request.text)) {
    annotations.push({ start: match.start, end: match.end, category: 'construction', value: match.text, features: { pattern: match.pattern, status: 'documented-valid' } })
  }
  annotations.sort((left, right) => left.start - right.start || right.end - left.end)
  return Promise.resolve({ status: 'ready', engineId, variantId, value: { annotations } })
}

function validate(request: TextRequest): Promise<EngineResult<ValidationOutput>> {
  assertVariant(request.variantId)
  return Promise.resolve({ status: 'ready', engineId, variantId, value: { issues: validateSpanishText(request.text) } })
}

function explain(request: ExplanationRequest): Promise<EngineResult<ExplanationOutput> | Extract<EngineResult<ExplanationOutput>, { status: 'not-configured' }>> {
  assertVariant(request.variantId)
  const presentInText = validateSpanishText(request.text).some((issue) => issue.code === request.issueCode)
  const explanation = presentInText ? explainKnownIssue(request.issueCode) : undefined
  if (!explanation) return unconfigured.explain(request)
  return Promise.resolve({ status: 'ready', engineId, variantId, value: { explanation } })
}

function correct(request: CorrectionRequest): Promise<EngineResult<CorrectionOutput>> {
  assertVariant(request.variantId)
  const issues = validateSpanishText(request.text)
  const automaticChanges = issues.filter((issue) => issue.kind === 'error' && issue.suggestion && issue.code === 'ESAR-VOSEO-SOS-ACCENT')
    .filter((issue) => !isQuotedSpan(request.text, issue.start, issue.end))
    .map((issue) => ({ start: issue.start, end: issue.end, replacement: preserveCase(request.text.slice(issue.start, issue.end), issue.suggestion!), explanation: issue.message }))
  let correctedText = request.text
  for (const change of [...automaticChanges].sort((left, right) => right.start - left.start)) {
    correctedText = correctedText.slice(0, change.start) + change.replacement + correctedText.slice(change.end)
  }
  return Promise.resolve({ status: 'ready', engineId, variantId, value: { correctedText, changes: automaticChanges } })
}

function preserveCase(original: string, replacement: string): string {
  if (original === original.toLocaleUpperCase('es-AR')) return replacement.toLocaleUpperCase('es-AR')
  if (original[0] === original[0]?.toLocaleUpperCase('es-AR')) return replacement[0]!.toLocaleUpperCase('es-AR') + replacement.slice(1)
  return replacement
}

function isQuotedSpan(text: string, start: number, end: number): boolean {
  const quotePairs = [['«', '»'], ['“', '”'], ['‘', '’'], ['"', '"'], ['`', '`']]
  return quotePairs.some(([open, close]) => {
    const before = text.lastIndexOf(open!, start)
    const after = text.indexOf(close!, end)
    return before !== -1 && after !== -1 && before < start && after >= end
  })
}

export const engine: LanguageEngine = Object.freeze({
  ...unconfigured,
  getCapabilities(requested: RegionalVariantId) { assertVariant(requested); return capabilities },
  analyze,
  validate,
  explain,
  correction: Object.freeze({ correct }),
})
