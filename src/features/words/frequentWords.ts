import type { LanguageId } from '../languages/types.ts'
import rawFrequent from './frequent-words.json' with { type: 'json' }
import { bareWord, topics } from './topics.ts'
import { languageKey, vocabularyV39 } from '../game/v39/content.ts'

/**
 * Las 1000 palabras más usadas de cada idioma.
 * Ranking: frecuencia en subtítulos de películas y series (OpenSubtitles 2018, listas de hermitdave/FrequencyWords),
 * agrupada por palabra base (voy, vas, va → ir) y curada a mano: sin nombres propios, muletillas ni insultos.
 * Cada fila trae la traducción a los seis idiomas de Vocably. Cómo se armó: scripts/frequent-words/README.md.
 */
type FrequentFile = { source: string; rows: string[][]; lists: Record<string, [number, string][]> }
export type FrequentWord = Readonly<{ id: string; rank: number; word: string; translations: Readonly<Record<LanguageId, string>>; inApp: boolean }>

const data = rawFrequent as unknown as FrequentFile
const columns: readonly LanguageId[] = ['es-AR', 'en', 'de', 'it', 'pt-BR', 'fr']
const listKey: Readonly<Record<LanguageId, string>> = { 'es-AR': 'es', en: 'en', de: 'de', it: 'it', 'pt-BR': 'pt', fr: 'fr' }
export const FREQUENT_SOURCE = data.source

/** Para comparar con las palabras que ya estaban en «Temas» y en «Deslizar»: sin artículo, sin aclaraciones. */
const comparable = (text: string) => bareWord(text.replace(/\s*\(.*?\)/gu, '').split(' / ')[0] ?? '').replace(/^(un|une|uno|una|um|uma|ein|eine)\s+/u, '')

const cache = new Map<LanguageId, readonly FrequentWord[]>()
export function frequentWordsFor(languageId: LanguageId): readonly FrequentWord[] {
  const cached = cache.get(languageId)
  if (cached) return cached
  const existing = new Set<string>()
  for (const topic of topics) for (const item of topic.words) existing.add(comparable(item.words[languageId]))
  for (const item of vocabularyV39) existing.add(comparable(item[languageKey[languageId]].word))
  const list = (data.lists[listKey[languageId]] ?? []).map(([row, word], index) => {
    const cells = data.rows[row] ?? []
    const translations = Object.fromEntries(columns.map((id, column) => [id, cells[column] ?? ''])) as Record<LanguageId, string>
    return Object.freeze({ id: `top-${listKey[languageId]}-${index + 1}`, rank: index + 1, word, translations: Object.freeze(translations), inApp: existing.has(comparable(word)) })
  })
  cache.set(languageId, list)
  return list
}
