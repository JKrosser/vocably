import type { ValidationIssue } from '../../../contract.ts'
import { regionalFormNotes } from './data.ts'

/** Exact, documented token checks. This is not a general morphological analyzer. */
export function validateRegionalForms(text: string): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  for (const note of regionalFormNotes) {
    const expression = new RegExp(`\\b${note.form}\\b`, 'giu')
    for (const match of text.matchAll(expression)) {
      const start = match.index ?? 0
      issues.push({ start, end: start + match[0].length, code: note.code, kind: note.kind, domain: note.domain, message: note.message, suggestion: note.suggestion })
    }
  }
  return issues.sort((a, b) => a.start - b.start)
}
