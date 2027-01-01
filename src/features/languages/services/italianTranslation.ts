import type { LanguageId, RegionalVariantId } from '../types.ts'
import { explanationLanguage } from '../../onboarding/baseLanguage.ts'
import { languageProfiles } from '../catalog.ts'
import { vocabularyV39, languageKey } from '../../game/v39/content.ts'
import { describeSampleError, getSampler, parseJsonObject } from './claudeAssist.ts'

export type TranslationRequestInput = Readonly<{ sourceLanguageId: LanguageId; sourceVariantId: RegionalVariantId; targetLanguageId: LanguageId; targetVariantId: RegionalVariantId; text: string }>
export type TranslationAlternative = Readonly<{ text: string; note: string }>
export type GlossaryEntry = Readonly<{ source: string; target: string }>
export type TranslationResult =
  | Readonly<{ status: 'ready'; text: string; notes: readonly string[]; source: 'claude' | 'dictionary'; alternatives?: readonly TranslationAlternative[]; glossary?: readonly GlossaryEntry[] }>
  | Readonly<{ status: 'unavailable'; message: string }>

/** Idiomas con traductor completo: cualquier par que incluya uno de ellos está habilitado. */
export const translationLanguages: readonly LanguageId[] = Object.freeze(['it', 'de'])

/** Con Claude se traduce entre cualquier par de idiomas del espacio; italiano y alemán tienen además corrector y fonética. */
export function isTranslationAvailable(sourceLanguageId: LanguageId, targetLanguageId: LanguageId): boolean {
  return sourceLanguageId !== targetLanguageId
}

const languageName = (id: LanguageId) => (languageProfiles.find((profile) => profile.id === id)?.name ?? id).toLocaleLowerCase('es')
const variantNotes: Partial<Record<RegionalVariantId, string>> = {
  'es-AR': 'español rioplatense de Argentina, con voseo («vos tenés») y léxico argentino',
  'pt-BR': 'portugués de Brasil, registro informal del sur (cercano a Paraná)',
  'it-IT': 'italiano estándar de Italia',
  'fr-FR': 'francés estándar de Francia; «tu» o «vous» según el registro del original',
  'en-US': 'inglés de Estados Unidos', 'en-GB': 'inglés británico', 'de-DE': 'alemán estándar de Alemania (Hochdeutsch); usá «du» o «Sie» según el registro del original',
}

/** Respaldo sin conexión: palabras sueltas del vocabulario de la Aventura. */
function dictionaryLookup(request: TranslationRequestInput): TranslationResult | undefined {
  const query = request.text.trim().replace(/[.,;:!?¡¿«»"]+/gu, '').normalize('NFC').toLocaleLowerCase()
  if (!query || /\s/u.test(query.replace(/^(to|zu) /u, ''))) return undefined
  const from = languageKey[request.sourceLanguageId], to = languageKey[request.targetLanguageId]
  const entry = vocabularyV39.find((item) => item[from].word.toLocaleLowerCase() === query)
  if (!entry) return undefined
  return { status: 'ready', text: entry[to].word, notes: [entry[to].definition, entry[to].example], source: 'dictionary' }
}

export async function translateWithItalian(request: TranslationRequestInput, options: { onPartial?: (text: string) => void; signal?: AbortSignal } = {}): Promise<TranslationResult> {
  if (!isTranslationAvailable(request.sourceLanguageId, request.targetLanguageId)) {
    return { status: 'unavailable', message: 'Elegí dos idiomas distintos.' }
  }
  const sampler = await getSampler()
  if (!sampler) {
    return dictionaryLookup(request) ?? {
      status: 'unavailable',
      message: 'La traducción de frases usa a Claude y funciona cuando abrís Vocably dentro de Claude. En esta copia local solo se traducen palabras sueltas del vocabulario.',
    }
  }
  const prompt = [
    `Traducí el siguiente texto del ${languageName(request.sourceLanguageId)} (${variantNotes[request.sourceVariantId] ?? request.sourceVariantId})`,
    `al ${languageName(request.targetLanguageId)} (${variantNotes[request.targetVariantId] ?? request.targetVariantId}).`,
    'Mantené el registro, el tono y los saltos de línea del original. Traducí el sentido, no palabra por palabra.',
    'Respondé SOLO con un objeto JSON, sin texto alrededor, con esta forma y en este orden:',
    '{"translation": "texto traducido", "alternatives": [{"text": "otra forma de decirlo", "note": "cuándo conviene (más formal, más coloquial…)"}], "glossary": [{"source": "palabra o expresión del original", "target": "su traducción"}], "notes": ["nota breve"]}',
    '"alternatives": hasta 2 versiones distintas que valgan la pena (otro registro u otra expresión natural); si el texto es una sola palabra, sinónimos o acepciones. Lista vacía si no aportan nada.',
    '"glossary": hasta 6 palabras o expresiones clave del original, útiles para aprender, con su traducción en este contexto (formas base; en alemán, sustantivos con artículo).',
    `"notes": hasta 3 notas breves en ${explanationLanguage()} sobre decisiones importantes (registro, expresiones idiomáticas, falsos amigos, gramática). Lista vacía si no hace falta.`,
    'Texto:', '<<<', request.text, '>>>',
  ].join('\n')
  try {
    const answer = await sampler(prompt, {
      modelTier: 'default', signal: options.signal,
      // Mientras llega la respuesta se muestra la traducción a medida que se escribe.
      onText: options.onPartial ? ({ text }) => { const partial = /"translation"\s*:\s*"((?:[^"\\]|\\.)*)/u.exec(text)?.[1]; if (partial) options.onPartial!(partial.replace(/\\n/gu, '\n').replace(/\\"/gu, '"')) } : undefined,
    })
    const parsed = parseJsonObject<{ translation?: unknown; notes?: unknown; alternatives?: unknown; glossary?: unknown }>(answer.text)
    const translation = typeof parsed?.translation === 'string' ? parsed.translation : answer.text.trim()
    const notes = Array.isArray(parsed?.notes) ? parsed!.notes.filter((note): note is string => typeof note === 'string').slice(0, 3) : []
    const alternatives = Array.isArray(parsed?.alternatives) ? parsed!.alternatives.flatMap((item) => {
      const value = item as Record<string, unknown>
      return typeof value.text === 'string' && value.text.trim() && value.text.trim() !== translation.trim() ? [{ text: value.text, note: typeof value.note === 'string' ? value.note : '' }] : []
    }).slice(0, 2) : []
    const glossary = Array.isArray(parsed?.glossary) ? parsed!.glossary.flatMap((item) => {
      const value = item as Record<string, unknown>
      return typeof value.source === 'string' && typeof value.target === 'string' ? [{ source: value.source, target: value.target }] : []
    }).slice(0, 6) : []
    return { status: 'ready', text: translation, notes, source: 'claude', alternatives, glossary }
  } catch (error) {
    return dictionaryLookup(request) ?? { status: 'unavailable', message: describeSampleError(error) }
  }
}

/** Mismo traductor, con nombre neutral para los pares con alemán. */
export const translateText = translateWithItalian
