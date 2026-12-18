import type { LanguageId } from '../types.ts'

/**
 * Detección rápida del idioma de un texto (español, italiano, alemán, inglés, portugués o francés)
 * por palabras muy frecuentes y letras propias de cada idioma. Sirve para elegir sola la dirección del traductor.
 */
const stopwords: Readonly<Record<LanguageId, readonly string[]>> = {
  'es-AR': ['el', 'la', 'los', 'las', 'que', 'de', 'y', 'en', 'un', 'una', 'es', 'por', 'con', 'para', 'pero', 'como', 'muy', 'también', 'yo', 'vos', 'tenés', 'sos', 'estoy', 'está', 'hay', 'lo', 'le', 'se', 'del', 'al', 'mi', 'qué', 'cómo', 'cuando', 'porque', 'esto', 'eso', 'bien', 'hoy', 'mañana', 'ayer', 'ahora', 'quiero', 'tengo', 'hola', 'gracias', 'nos', 'ya', 'sí', 'si', 'no'],
  it: ['il', 'lo', 'la', 'gli', 'le', 'che', 'di', 'e', 'è', 'in', 'un', 'una', 'per', 'con', 'ma', 'come', 'molto', 'anche', 'io', 'tu', 'sono', 'sei', 'ho', 'hai', 'ha', 'non', 'del', 'della', 'dei', 'nel', 'alla', 'al', 'mi', 'ti', 'ci', 'si', 'questo', 'quello', 'perché', 'quando', 'oggi', 'domani', 'ieri', 'adesso', 'voglio', 'ciao', 'grazie', 'sì', 'più', 'cosa', 'dove', 'bene', 'c’è', "c'è", 'sto'],
  de: ['der', 'die', 'das', 'und', 'ist', 'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'nicht', 'ein', 'eine', 'einen', 'mit', 'auf', 'für', 'zu', 'von', 'den', 'dem', 'des', 'auch', 'sehr', 'aber', 'wie', 'was', 'wo', 'wann', 'warum', 'weil', 'dass', 'heute', 'morgen', 'gestern', 'jetzt', 'habe', 'hast', 'hat', 'bin', 'bist', 'sind', 'kann', 'möchte', 'danke', 'hallo', 'ja', 'nein', 'mein', 'meine', 'im', 'am', 'zum'],
  en: ['the', 'a', 'an', 'and', 'is', 'are', 'was', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'not', 'to', 'of', 'in', 'on', 'for', 'with', 'but', 'very', 'also', 'what', 'where', 'when', 'why', 'because', 'that', 'this', 'today', 'tomorrow', 'yesterday', 'now', 'have', 'has', 'do', 'does', 'can', 'want', 'thanks', 'hello', 'yes', 'my', 'your', 'be', 'will', "i'm", "don't"],
  'pt-BR': ['o', 'a', 'os', 'as', 'que', 'de', 'e', 'é', 'em', 'um', 'uma', 'por', 'com', 'para', 'pra', 'mas', 'como', 'muito', 'também', 'eu', 'você', 'tu', 'sou', 'estou', 'está', 'tem', 'não', 'do', 'da', 'no', 'na', 'ao', 'meu', 'minha', 'isso', 'isto', 'quando', 'porque', 'hoje', 'amanhã', 'ontem', 'agora', 'quero', 'tenho', 'olá', 'oi', 'obrigado', 'obrigada', 'sim', 'aqui', 'gente', 'tô'],
  fr: ['le', 'la', 'les', 'un', 'une', 'des', 'du', 'et', 'est', 'je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'pas', 'ne', 'que', 'qui', 'pour', 'avec', 'mais', 'très', 'aussi', 'suis', 'es', 'sont', 'ai', 'avez', 'au', 'aux', 'ce', 'cette', 'mon', 'ma', 'mes', 'oui', 'non', 'bonjour', 'merci', 'où', 'quand', 'comment', 'pourquoi', 'parce', 'aujourd', 'demain', 'hier', 'beaucoup', 'bien', 'chez', 'dans', 'sur', 'c', 'j', 'l', 'd', 'qu', 'n', 's']
}
const letters: readonly [LanguageId, RegExp][] = [
  ['fr', /[êâîûœ]|eau|aient|\b[cdjmnst]'|qu'/u],
  ['de', /[äöüß]/u], ['pt-BR', /[ãõç]|ção|ões|nh|lh/u], ['es-AR', /[ñ¿¡]|ción/u], ['it', /[àèìòù]|gli|zz|cch/u],
]

export function detectLanguage(text: string, candidates: readonly LanguageId[]): LanguageId | undefined {
  const words = text.toLocaleLowerCase().match(/[\p{L}'’]+/gu) ?? []
  if (!words.length) return undefined
  const scores = new Map<LanguageId, number>(candidates.map((id) => [id, 0]))
  for (const id of candidates) {
    const list = new Set(stopwords[id])
    for (const word of words) if (list.has(word)) scores.set(id, scores.get(id)! + 1)
  }
  const lower = text.toLocaleLowerCase()
  for (const [id, pattern] of letters) if (scores.has(id) && pattern.test(lower)) scores.set(id, scores.get(id)! + 1.5)
  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1])
  const [best, second] = ranked
  if (!best || best[1] === 0) return undefined
  if (second && best[1] === second[1]) return undefined
  return best[0]
}
