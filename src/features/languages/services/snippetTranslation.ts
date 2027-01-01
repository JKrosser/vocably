import type { LanguageId } from '../types.ts'
import { explanationLanguage } from '../../onboarding/baseLanguage.ts'
import { languageProfiles } from '../catalog.ts'
import { describeSampleError, getSampler, parseJsonObject } from './claudeAssist.ts'

export type SnippetResult = Readonly<{ status: 'ready'; text: string; note: string }> | Readonly<{ status: 'unavailable'; message: string }>

const languageName = (id: LanguageId) => (languageProfiles.find((profile) => profile.id === id)?.name ?? id).toLocaleLowerCase('es')

/** Traduce una palabra o una frase corta con Claude; con «context» se traduce la palabra según la oración en la que aparece. */
export async function translateSnippet(input: Readonly<{ text: string; context?: string; from: LanguageId; to: LanguageId }>): Promise<SnippetResult> {
  const sampler = await getSampler()
  if (!sampler) return { status: 'unavailable', message: 'Esta palabra no está en el vocabulario de Vocably. Las traducciones de palabras y frases sueltas usan a Claude y funcionan cuando abrís Vocably dentro de Claude.' }
  const single = !/\s/u.test(input.text.trim())
  const prompt = [
    `Traducí ${single ? 'la palabra' : 'el texto'} «${input.text}» del ${languageName(input.from)} al ${languageName(input.to)}.`,
    input.context && single ? `Aparece en esta oración: «${input.context}». Traducila con el sentido que tiene ahí.` : '',
    'Respondé SOLO con un objeto JSON, sin texto alrededor:',
    `{"translation": "traducción", "note": "${single ? 'categoría y forma base si es una forma conjugada o declinada (por ejemplo: «adjetivo, de groß»), ' + `en ${explanationLanguage()}, muy breve` : `vacío o una aclaración muy breve en ${explanationLanguage()}`}"}`,
  ].filter(Boolean).join('\n')
  try {
    const answer = await sampler(prompt, { modelTier: 'quick' })
    const parsed = parseJsonObject<{ translation?: unknown; note?: unknown }>(answer.text)
    if (!parsed || typeof parsed.translation !== 'string') return { status: 'ready', text: answer.text.trim(), note: '' }
    return { status: 'ready', text: parsed.translation, note: typeof parsed.note === 'string' ? parsed.note : '' }
  } catch (error) {
    return { status: 'unavailable', message: describeSampleError(error) }
  }
}
