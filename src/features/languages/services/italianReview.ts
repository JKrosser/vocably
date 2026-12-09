import { describeSampleError, getSampler, parseJsonObject } from './claudeAssist.ts'

export type DeepReviewChange = Readonly<{ original: string; replacement: string; explanation: string }>
export type DeepReview =
  | Readonly<{ status: 'ready'; corrected: string; changes: readonly DeepReviewChange[]; comment: string }>
  | Readonly<{ status: 'unavailable'; message: string }>

const reviewLanguages = {
  it: { name: 'italiano', focus: 'gramática, tiempos y modos verbales, preposiciones, concordancias, ortografía, léxico y expresiones poco naturales' },
  de: { name: 'alemán', focus: 'gramática, casos y declinación (artículos y adjetivos), orden de la oración (verbo en segunda posición y al final en subordinadas), tiempos verbales, preposiciones, mayúsculas, ortografía, léxico y expresiones poco naturales' },
  'pt-BR': { name: 'portugués de Brasil', focus: 'gramática, contracciones, tiempos y modos verbales (incluido el futuro do subjuntivo y el infinitivo pessoal), colocación de pronombres, preposiciones y regencia, acentuación, falsos amigos con el español, léxico y expresiones poco naturales. Aceptá el portugués coloquial de Brasil («a gente», «pra», «tô», «eu vi ele») cuando el texto es informal' },
  en: { name: 'inglés', focus: 'gramática, tiempos verbales (present perfect frente a past simple), tercera persona, preposiciones y phrasal verbs, artículos, orden de las palabras, contables e incontables, falsos amigos con el español y expresiones poco naturales' },
} as const

/** Revisión completa de un texto en italiano con Claude: tiempos, preposiciones, léxico y naturalidad. */
export async function deepReviewItalian(text: string): Promise<DeepReview> { return deepReview(text, 'it') }

/** Revisión completa con Claude para los idiomas con corrector completo (italiano, alemán y portugués). */
export async function deepReview(text: string, languageId: keyof typeof reviewLanguages): Promise<DeepReview> {
  const language = reviewLanguages[languageId]
  const sampler = await getSampler()
  if (!sampler) return { status: 'unavailable', message: 'La revisión a fondo usa a Claude y funciona cuando abrís Vocably dentro de Claude.' }
  const prompt = [
    `Sos un profesor de ${language.name} para hispanohablantes rioplatenses. Revisá el texto en ${language.name} de abajo.`,
    `Corregí todo lo que esté mal: ${language.focus}.`,
    'No cambies el sentido ni el registro, y no reescribas lo que ya está bien.',
    'Respondé SOLO con un objeto JSON, sin texto alrededor:',
    '{"corrected": "texto completo corregido", "changes": [{"original": "fragmento original", "replacement": "fragmento corregido", "explanation": "por qué, en español rioplatense, una o dos oraciones"}], "comment": "una oración de devolución general"}',
    'Si no hay nada que corregir, devolvé el texto igual y "changes" vacío.',
    'Texto:', '<<<', text, '>>>',
  ].join('\n')
  try {
    const answer = await sampler(prompt, { modelTier: 'default' })
    const parsed = parseJsonObject<{ corrected?: unknown; changes?: unknown; comment?: unknown }>(answer.text)
    if (!parsed || typeof parsed.corrected !== 'string') return { status: 'unavailable', message: 'La respuesta de Claude no se pudo interpretar. Probá de nuevo.' }
    const changes = Array.isArray(parsed.changes) ? parsed.changes.flatMap((item) => {
      const change = item as Record<string, unknown>
      return typeof change.original === 'string' && typeof change.replacement === 'string'
        ? [{ original: change.original, replacement: change.replacement, explanation: typeof change.explanation === 'string' ? change.explanation : '' }]
        : []
    }) : []
    return { status: 'ready', corrected: parsed.corrected, changes, comment: typeof parsed.comment === 'string' ? parsed.comment : '' }
  } catch (error) {
    return { status: 'unavailable', message: describeSampleError(error) }
  }
}
