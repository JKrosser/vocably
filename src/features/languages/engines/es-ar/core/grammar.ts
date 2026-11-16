import { documentedVoseoConstructions } from './syntax.ts'

export function findDocumentedVoseoConstructions(text: string) {
  const found: Array<{ start: number; end: number; text: string; pattern: string }> = []
  for (const rule of documentedVoseoConstructions) {
    const expression = new RegExp(rule.expression.source, rule.expression.flags)
    for (const match of text.matchAll(expression)) {
      const start = match.index ?? 0
      found.push({ start, end: start + match[0].length, text: match[0], pattern: rule.pattern })
    }
  }
  return found.sort((left, right) => left.start - right.start || right.end - left.end)
}
