import type { LanguageId } from '../types.ts'
import { getSampler, parseJsonObject } from './claudeAssist.ts'
import { registers, type Register } from './multiTranslation.ts'

const names: Record<LanguageId, string> = { 'es-AR': 'español rioplatense', it: 'italiano', en: 'inglés', de: 'alemán', 'pt-BR': 'portugués de Brasil', fr: 'francés' }

/** Instrucción para reescribir un texto, en su mismo idioma, en los cuatro tonos del traductor. */
export function buildTonePrompt(text: string, languageId: LanguageId): string {
  return [
    `Reescribí el texto de abajo en ${names[languageId]}, sin cambiar de idioma ni de sentido, en cuatro tonos:`,
    '- slang: muy informal, como le escribís a un amigo cercano, con expresiones coloquiales actuales.',
    '- chat: informal y natural, como en un mensaje de WhatsApp.',
    '- neutral: correcto y sin marcas, sirve en cualquier situación.',
    '- formal: cortés y profesional, con el trato formal del idioma.',
    'Cada versión tiene que ser correcta, sonar a un hablante nativo y decir lo mismo que el original, con un largo parecido.',
    'Respondé SOLO con un objeto JSON, sin texto alrededor:',
    '{"slang": "…", "chat": "…", "neutral": "…", "formal": "…"}',
    'Texto:', '<<<', text, '>>>',
  ].join('\n')
}

/** Lee la respuesta; null si falta algún tono. */
export function parseToneOutput(output: string): Record<Register, string> | null {
  const parsed = parseJsonObject<Record<string, unknown>>(output)
  if (!parsed) return null
  const found = registers.map((register) => (typeof parsed[register] === 'string' ? (parsed[register] as string).trim() : ''))
  if (found.some((text) => !text)) return null
  return Object.fromEntries(registers.map((register, index) => [register, found[index]])) as Record<Register, string>
}

/** El mismo texto en los cuatro tonos, con Claude. null si no se pudo. */
export async function toneVariants(text: string, languageId: LanguageId): Promise<Record<Register, string> | null> {
  try {
    const sampler = await getSampler()
    if (!sampler) return null
    const answer = await sampler(buildTonePrompt(text, languageId), { modelTier: 'default' })
    return parseToneOutput(answer.text)
  } catch {
    return null
  }
}
