import type { LanguageId } from '../types.ts'
import { describeSampleError, getSampler } from './claudeAssist.ts'

/**
 * Traductor contextual: una frase → varios idiomas a la vez → cuatro registros por idioma.
 * Una sola consulta a Claude, con salida en líneas etiquetadas para poder mostrarla mientras se escribe.
 * La pronunciación de cada variante la escribe el modelo; si falta, se usa la de reglas de phonetics.ts.
 */
export const registers = ['slang', 'chat', 'neutral', 'formal'] as const
export type Register = (typeof registers)[number]
export type Variant = Readonly<{ text: string; phonetic?: string }>
export type MultiTranslation = Partial<Record<LanguageId, Partial<Record<Register, Variant>>>>
export type MultiResult =
  | Readonly<{ status: 'ready'; translations: MultiTranslation }>
  | Readonly<{ status: 'unavailable'; message: string }>

export const registerLabels: Record<Register, string> = { slang: 'Slang / informal', chat: 'Chat', neutral: 'Neutral', formal: 'Formal' }

const languageBrief: Record<LanguageId, string> = {
  'es-AR': 'español rioplatense de Argentina (voseo: «vos tenés»; formal: «usted»)',
  it: 'italiano contemporáneo de Italia (informal: «tu»; formal: «Lei»)',
  en: 'inglés británico, con contracciones naturales (formal: cortesía profesional)',
  de: 'alemán estándar, con construcciones naturales y accesibles (informal: «du»; formal: «Sie»)',
  'pt-BR': 'portugués de Brasil, con el habla informal del sur (Paraná), sin regionalismos forzados (formal: «o senhor / a senhora» cuando corresponda)',
  fr: 'francés de Francia, natural y contemporáneo (informal: «tu»; formal: «vous»)',
}
const tag: Record<LanguageId, string> = { 'es-AR': 'es', it: 'it', en: 'en', de: 'de', 'pt-BR': 'pt', fr: 'fr' }
const fromTag = Object.fromEntries(Object.entries(tag).map(([id, value]) => [value, id])) as Record<string, LanguageId>

export function buildMultiPrompt(input: Readonly<{ text: string; source: LanguageId; targets: readonly LanguageId[]; context?: readonly string[]; phonetics?: boolean }>): string {
  // La pronunciación la arman las reglas de phonetics.ts sin costo. A Claude solo se le pide si se indica
  // expresamente, porque duplica el largo de la respuesta.
  const withPhonetics = input.phonetics === true && input.source === 'es-AR'
  return [
    'Sos un traductor multilingüe especializado en comunicación cotidiana. No traducís literal: cada versión tiene que sonar escrita por un hablante nativo.',
    `Idioma original: ${languageBrief[input.source]}.`,
    'Traducí el MENSAJE directamente desde su significado (sin pasar por un idioma intermedio) a estos idiomas:',
    ...input.targets.map((id) => `- ${tag[id]}: ${languageBrief[id]}`),
    '',
    'Para cada idioma, cuatro registros:',
    '- slang: como le hablarías a un amigo; coloquial, con modismos reales del idioma, sin jerga forzada.',
    '- chat: como se escribe en WhatsApp; corto, natural y actual, no necesariamente con jerga.',
    '- neutral: estándar, correcto y claro; sirve en cualquier situación.',
    '- formal: profesional y cortés, con el tratamiento formal del idioma; educado, no burocrático.',
    '',
    'Reglas: interpretá primero el sentido y la intención; usá la expresión idiomática equivalente cuando exista; conservá tono, humor, ironía, intensidad y vulgaridad del original (no suavices); respetá nombres propios, números, fechas y datos; no agregues información. Los cuatro registros dicen lo mismo y se diferencian solo por el registro; si dos no necesitan diferencias, no las inventes.',
    input.context?.length ? '\nMensajes anteriores de la misma conversación (solo sirven de contexto, NO los traduzcas):\n' + input.context.map((line) => `- ${line}`).join('\n') : '',
    '',
    ...(withPhonetics ? [
      '',
      'Pronunciación (_fon): transcribí la traducción completa, palabra por palabra, para que la lea en voz alta un argentino sin saber fonética. Usá solo la ortografía del español rioplatense, nunca AFI. Marcá con tilde la vocal tónica de cada palabra de más de una sílaba. Tiene que corresponder exactamente a la traducción de la línea anterior y ser consistente entre registros.',
      'Convenciones: «j» para el sonido de la jota (alemán ch/h aspirada, inglés h), «sh» para sch/sc(i,e)/sh/ch portuguesa, «ch» para c(i,e) italiana, «k» para c/ch/qu duras, «ts» para z alemana e italiana, «v» para w alemana, «y»/«dj» para g(i,e) italiana y d(i) portuguesa. Conservá ö y ü.',
      'Ejemplos de estilo: it «So che è un problema» → «Só ke è un probléma»; en «I don\'t really know» → «Ai dóunt ríali nóu»; de «Ich weiß nicht, wie» → «Ij váis nijt, vi»; pt «Sei que é um problema de pressão» → «Sêi ki é um probléma dji presáun».',
    ] : []),
    'Formato de salida OBLIGATORIO: solo estas líneas, sin introducción, sin comentarios, sin markdown, cada traducción en UNA sola línea:',
    ...input.targets.flatMap((id) => [`@@ ${tag[id]}`, ...registers.flatMap((register) => [
      `${register}: <traducción>`,
      ...(withPhonetics ? [`${register}_fon: <pronunciación de esa traducción>`] : []),
    ])]),
    '',
    'MENSAJE:',
    input.text.trim(),
  ].filter((line) => line !== '').join('\n')
}

/** Lee la salida (aunque esté incompleta, mientras llega) y arma el resultado. */
export function parseMultiOutput(output: string): MultiTranslation {
  const result: Record<string, Record<string, { text: string; phonetic?: string }>> = {}
  let language: LanguageId | undefined
  let last: { register: Register; field: 'text' | 'phonetic' } | undefined
  for (const rawLine of output.split('\n')) {
    const line = rawLine.trim()
    if (!line) continue
    const header = /^@@\s*([a-z]{2})\b/iu.exec(line)
    if (header) { language = fromTag[header[1]!.toLocaleLowerCase()]; last = undefined; continue }
    if (!language) continue
    const field = /^(slang|chat|neutral|formal)(_fon)?\s*:\s*(.*)$/iu.exec(line)
    if (field) {
      const register = field[1]!.toLocaleLowerCase() as Register
      const entry = ((result[language] ??= {})[register] ??= { text: '' })
      if (field[2]) { entry.phonetic = field[3]!; last = { register, field: 'phonetic' } } else { entry.text = field[3]!; last = { register, field: 'text' } }
    } else if (last) {
      // Línea suelta: continuación de la traducción anterior.
      const entry = result[language]![last.register]!
      if (last.field === 'text') entry.text += ' ' + line; else entry.phonetic = (entry.phonetic ?? '') + ' ' + line
    }
  }
  for (const variants of Object.values(result)) for (const [register, variant] of Object.entries(variants)) if (!variant.text.trim()) delete variants[register]
  return result as MultiTranslation
}

export function isComplete(translations: MultiTranslation, targets: readonly LanguageId[]): boolean {
  return targets.every((id) => registers.every((register) => translations[id]?.[register]?.text))
}

export async function translateMulti(
  input: Readonly<{ text: string; source: LanguageId; targets: readonly LanguageId[]; context?: readonly string[]; phonetics?: boolean }>,
  options: { onPartial?: (translations: MultiTranslation) => void; signal?: AbortSignal } = {},
): Promise<MultiResult> {
  const sampler = await getSampler()
  if (!sampler) return { status: 'unavailable', message: 'La traducción a varios idiomas usa a Claude y funciona cuando abrís Vocably dentro de Claude. Las frases que ya tradujiste siguen disponibles en tu memoria.' }
  try {
    const answer = await sampler(buildMultiPrompt(input), {
      modelTier: 'default', signal: options.signal,
      onText: options.onPartial ? ({ text }) => options.onPartial!(parseMultiOutput(text)) : undefined,
    })
    const translations = parseMultiOutput(answer.text)
    if (!Object.keys(translations).length) return { status: 'unavailable', message: 'La respuesta de Claude no se pudo interpretar. Probá de nuevo.' }
    return { status: 'ready', translations }
  } catch (error) {
    if ((error as { name?: string } | null)?.name === 'AbortError') return { status: 'unavailable', message: 'Traducción cancelada.' }
    return { status: 'unavailable', message: describeSampleError(error) }
  }
}
