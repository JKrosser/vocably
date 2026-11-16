import type { ValidationIssue } from '../../contract.ts'
import { validateRegionalForms } from '../regional/es-AR/validators.ts'

const openingMarks = new Set(['¿', '¡'])
const closingMarks = new Set(['?', '!'])
const isOpening = (value: string) => openingMarks.has(value)
const isClosing = (value: string) => closingMarks.has(value)

function isDocumentedPair(opening: string, closing: string): boolean {
  const reverseMap: Readonly<Record<string, string>> = { '¿': '?', '¡': '!' }
  const symmetricalClosing = [...opening].reverse().map((mark) => reverseMap[mark]).join('')
  if (opening.length === 1 && closing.length === 1) return symmetricalClosing === closing
  if (opening.length <= 2 && closing === symmetricalClosing) return true
  const homogeneous = (value: string) => [...value].every((mark) => mark === value[0])
  return opening.length >= 1 && opening.length <= 3 && closing.length === opening.length && homogeneous(opening) && homogeneous(closing)
}

function missingOpening(start: number, end: number, mark: string): ValidationIssue {
  const expected = mark === '?' ? '¿' : '¡'
  return { start, end, code: mark === '?' ? 'ESAR-ORTHO-MISSING-OPEN-QUESTION' : 'ESAR-ORTHO-MISSING-OPEN-EXCLAMATION', kind: 'error', domain: 'orthography', message: `La interrogación/exclamación directa requiere el signo de apertura «${expected}».` }
}

function missingClosing(start: number, end: number, mark: string): ValidationIssue {
  const expected = mark === '¿' ? '?' : '!'
  return { start, end, code: 'ESAR-ORTHO-MISSING-CLOSE', kind: 'error', domain: 'orthography', message: `Falta el signo de cierre «${expected}».` }
}

function validatePairedPunctuation(text: string): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  let index = 0
  while (index < text.length) {
    // FundéuRAE documents standalone (?) and (!) as parenthetical doubt/surprise markers.
    if (text[index] === '(' && (text[index + 1] === '?' || text[index + 1] === '!') && text[index + 2] === ')') {
      index += 3
      continue
    }
    if (isClosing(text[index])) {
      const start = index
      while (index < text.length && isClosing(text[index])) index += 1
      issues.push(missingOpening(start, index, text[start]))
      continue
    }
    if (!isOpening(text[index])) { index += 1; continue }

    const openingStart = index
    while (index < text.length && isOpening(text[index])) index += 1
    const opening = text.slice(openingStart, index)
    let marker = index
    while (marker < text.length && !isOpening(text[marker]) && !isClosing(text[marker])) marker += 1

    if (marker >= text.length || isOpening(text[marker])) {
      issues.push(missingClosing(openingStart, index, opening[0]))
      index = marker >= text.length ? text.length : marker
      continue
    }

    let closingEnd = marker
    while (closingEnd < text.length && isClosing(text[closingEnd])) closingEnd += 1
    const closing = text.slice(marker, closingEnd)
    if (!isDocumentedPair(opening, closing)) {
      issues.push({ start: openingStart, end: closingEnd, code: 'ESAR-ORTHO-UNPAIRED-SIGNS', kind: 'error', domain: 'orthography', message: 'Los signos de apertura y cierre de una pregunta o exclamación combinada deben corresponderse.' })
    }
    index = closingEnd
  }
  return issues
}

export function validateSpanishOrthography(text: string): ValidationIssue[] { return validatePairedPunctuation(text) }

export function validateSpanishText(text: string): ValidationIssue[] {
  return [...validateSpanishOrthography(text), ...validateRegionalForms(text)].sort((a, b) => a.start - b.start)
}
