import type { CorrectionChange, CorrectionOutput } from '../contract.ts'

/**
 * Corrector de portugués de Brasil basado en reglas, pensado para hispanohablantes.
 * Aplica solo los cambios inequívocos: contracciones obligatorias, palabras del español que se cuelan,
 * tildes y cedillas que faltan, «gostar de», «a gente» con verbo en singular y algunos giros calcados del español.
 * Lo dudoso queda como sugerencia, sin tocar el texto. El portugués coloquial («eu vi ele», «tu vai», «tô», «pra»)
 * no se marca: es como se habla.
 */

type Candidate = CorrectionChange & { applied: boolean }

const lower = (value: string) => value.toLocaleLowerCase('pt')
const matchCase = (original: string, replacement: string) =>
  original[0] && original[0] !== lower(original[0]) && replacement ? replacement[0]!.toLocaleUpperCase('pt') + replacement.slice(1) : replacement

// ── Contracciones obligatorias de preposición + artículo, demostrativo o pronombre ──
const contractions: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  de: { o: 'do', a: 'da', os: 'dos', as: 'das', ele: 'dele', ela: 'dela', eles: 'deles', elas: 'delas', este: 'deste', esta: 'desta', estes: 'destes', estas: 'destas', esse: 'desse', essa: 'dessa', esses: 'desses', essas: 'dessas', isso: 'disso', isto: 'disto', aquele: 'daquele', aquela: 'daquela', aquilo: 'daquilo', aqui: 'daqui', ali: 'dali',  },
  em: { o: 'no', a: 'na', os: 'nos', as: 'nas', ele: 'nele', ela: 'nela', eles: 'neles', elas: 'nelas', este: 'neste', esta: 'nesta', estes: 'nestes', estas: 'nestas', esse: 'nesse', essa: 'nessa', esses: 'nesses', essas: 'nessas', isso: 'nisso', isto: 'nisto', aquele: 'naquele', aquela: 'naquela', aquilo: 'naquilo' },
  por: { o: 'pelo', a: 'pela', os: 'pelos', as: 'pelas' },
  a: { o: 'ao', os: 'aos' },
}

// ── Palabras del español que suelen colarse (solo las que no existen en portugués) ──
const spanish: Readonly<Record<string, string>> = {
  y: 'e', del: 'do', al: 'ao', pero: 'mas', muy: 'muito', con: 'com', en: 'em', el: 'o', los: 'os', las: 'as', una: 'uma', uno: 'um', unos: 'uns', unas: 'umas',
  hay: 'tem', también: 'também', más: 'mais', sí: 'sim', hoy: 'hoje', ayer: 'ontem', mañana: 'amanhã', gracias: 'obrigado', hola: 'oi',
  bueno: 'bom', buena: 'boa', bien: 'bem', yo: 'eu', él: 'ele', ella: 'ela', ellos: 'eles', ellas: 'elas', nosotros: 'nós', ustedes: 'vocês', usted: 'você',
  dónde: 'onde', cuando: 'quando', cuándo: 'quando', cómo: 'como', qué: 'que', quién: 'quem', quien: 'quem', ahora: 'agora',
  después: 'depois', despues: 'depois', siempre: 'sempre', mucho: 'muito', mucha: 'muita', muchos: 'muitos', muchas: 'muitas', poco: 'pouco', poca: 'pouca',
  tengo: 'tenho', tiene: 'tem', tienen: 'têm', tenemos: 'temos', quiero: 'quero', quiere: 'quer', puedo: 'posso', puede: 'pode', soy: 'sou', estoy: 'estou',
  voy: 'vou', hago: 'faço', hace: 'faz', fue: 'foi', es: 'é', son: 'são', están: 'estão', estan: 'estão', calle: 'rua', trabajo: 'trabalho',
  ciudad: 'cidade', noche: 'noite', leche: 'leite', hijo: 'filho', hija: 'filha', mujer: 'mulher', hombre: 'homem', año: 'ano', años: 'anos', día: 'dia', días: 'dias',
  español: 'espanhol', portugués: 'português', dinero: 'dinheiro', pregunta: 'pergunta', persona: 'pessoa', personas: 'pessoas', nuevo: 'novo', nueva: 'nova',
  pequeño: 'pequeno', pequeña: 'pequena', hasta: 'até', entonces: 'então', aquí: 'aqui', allí: 'ali', lejos: 'longe', gusta: 'gosta',
  necesito: 'preciso', hablo: 'falo', hablar: 'falar', habla: 'fala', llamo: 'chamo', llegar: 'chegar', lluvia: 'chuva', tiempo: 'tempo', pueblo: 'povo',
  puerta: 'porta', fiesta: 'festa', escuela: 'escola', juego: 'jogo', fuego: 'fogo', nuestro: 'nosso', nuestra: 'nossa', suyo: 'seu', mío: 'meu',
  aunque: 'embora', mientras: 'enquanto', todavía: 'ainda', quizás: 'talvez', tal_vez: 'talvez', ojalá: 'tomara', 
  hermano: 'irmão', hermana: 'irmã', abuelo: 'avô', abuela: 'avó', desayuno: 'café da manhã', almuerzo: 'almoço', 
  lunes: 'segunda-feira', martes: 'terça-feira', miércoles: 'quarta-feira', jueves: 'quinta-feira', viernes: 'sexta-feira', 
}

// ── Tildes, cedillas y nasales que faltan (palabras sin otra lectura posible) ──
const accented: Readonly<Record<string, string>> = {
  voce: 'você', voces: 'vocês', nao: 'não', tambem: 'também', ate: 'até', ja: 'já', so: 'só', tres: 'três', mes: 'mês', portugues: 'português',
  ingles: 'inglês', frances: 'francês', cafe: 'café', amanha: 'amanhã', manha: 'manhã', irma: 'irmã', irmao: 'irmão', mae: 'mãe', pao: 'pão', mao: 'mão',
  entao: 'então', estao: 'estão', sao: 'são', vao: 'vão', alguem: 'alguém', ninguem: 'ninguém', facil: 'fácil', dificil: 'difícil', possivel: 'possível',
  impossivel: 'impossível', incrivel: 'incrível', numero: 'número', ultimo: 'último', ultima: 'última', proximo: 'próximo', proxima: 'próxima', otimo: 'ótimo', otima: 'ótima',
  agua: 'água', familia: 'família', onibus: 'ônibus', musica: 'música', atras: 'atrás', alem: 'além', porem: 'porém', parabens: 'parabéns', tambén: 'também',
  obrigadao: 'obrigadão', coracao: 'coração', cao: 'cão', aviao: 'avião', verao: 'verão', feijao: 'feijão', limao: 'limão',
  ola: 'olá', sabado: 'sábado', codigo: 'código', pagina: 'página', rapido: 'rápido', rapida: 'rápida', unico: 'único',
  politica: 'política', saude: 'saúde',
  sera: 'será', tera: 'terá', video: 'vídeo', horario: 'horário', necessario: 'necessário', salario: 'salário',
  aniversario: 'aniversário', comercio: 'comércio', predio: 'prédio', remedio: 'remédio', medico: 'médico', medica: 'médica', pessimo: 'péssimo',
  simpatico: 'simpático', simpatica: 'simpática', otario: 'otário', lingua: 'língua', linguas: 'línguas', epoca: 'época', area: 'área',
}

const personOf: Readonly<Record<string, string>> = { vamos: 'vai', somos: 'é', temos: 'tem', estamos: 'está', fazemos: 'faz', queremos: 'quer', podemos: 'pode', dizemos: 'diz', sabemos: 'sabe', vemos: 'vê', damos: 'dá', pomos: 'põe' }
/** Palabras terminadas en -ar, -er, -ir que no son infinitivos. */
const notInfinitive = new Set(['mulher', 'lugar', 'mar', 'lar', 'bar', 'colher', 'prazer', 'qualquer', 'particular', 'popular', 'familiar', 'similar', 'regular', 'super', 'celular', 'dólar', 'açúcar', 'líder', 'caráter', 'militar', 'escolar', 'solar'])
const irregularComparatives: Readonly<Record<string, string>> = { bom: 'melhor', boa: 'melhor', bons: 'melhores', boas: 'melhores', mau: 'pior', má: 'pior', ruim: 'pior', grande: 'maior', grandes: 'maiores' }

export function correctPortuguese(text: string): CorrectionOutput & { suggestions: readonly CorrectionChange[] } {
  const candidates: Candidate[] = []
  const add = (start: number, end: number, replacement: string, explanation: string, applied = true) => {
    if (text.slice(start, end) === replacement && applied) return
    candidates.push({ start, end, replacement, explanation, applied })
  }
  const word = '[\\p{L}\\p{M}]+'
  const B = '(?<![\\p{L}\\p{M}])', E = '(?![\\p{L}\\p{M}])'
  const each = (pattern: string, flags = 'giu') => text.matchAll(new RegExp(pattern, flags))

  // 1. «Gostar» va con «de» (y el español «me gusta» no existe)
  const withDe: Readonly<Record<string, string>> = { el: 'do', o: 'do', la: 'da', a: 'da', los: 'dos', os: 'dos', las: 'das', as: 'das' }
  for (const match of each(`${B}(?:a mim |a mi )?me (?:gosta|gusta|gostam|gustan)(?: de)?(?: (el|la|los|las|o|a|os|as))?${E}`)) {
    const article = match[1] ? withDe[lower(match[1])]! : 'de'
    add(match.index!, match.index! + match[0].length, matchCase(match[0], 'eu gosto ' + article), 'En portugués quien gusta es el sujeto: «eu gosto de…», no «me gosta».')
  }
  const afterGostar: Readonly<Record<string, string>> = { o: 'do', a: 'da', os: 'dos', as: 'das', este: 'deste', esta: 'desta', esse: 'desse', essa: 'dessa', isso: 'disso', isto: 'disto', ele: 'dele', ela: 'dela', eles: 'deles', elas: 'delas', você: 'de você', vocês: 'de vocês', um: 'de um', uma: 'de uma', meu: 'do meu', minha: 'da minha', seu: 'do seu', sua: 'da sua' }
  for (const match of each(`${B}(gosto|gosta|gostamos|gostam|gostei|gostou|gostava|gostaria|gostar)( muito| mais| tanto)? (${Object.keys(afterGostar).join('|')})${E}`)) {
    const [whole, verb, adverb = '', next] = match
    add(match.index!, match.index! + whole.length, `${verb}${adverb} ${afterGostar[lower(next!)]}`, `«Gostar» siempre lleva «de»: «${lower(verb!)} ${afterGostar[lower(next!)]}…».`)
  }
  for (const match of each(`${B}(gosto|gosta|gostamos|gostam|gostei|gostou|gostava|gostaria)( muito| mais)? (${word}(?:ar|er|ir))${E}`)) {
    const [whole, verb, adverb = '', infinitive] = match
    if (notInfinitive.has(lower(infinitive!))) continue
    add(match.index!, match.index! + whole.length, `${verb}${adverb} de ${infinitive}`, '«Gostar» lleva «de» también delante de un verbo: «gosto de viajar».')
  }
  for (const match of each(`${B}(preciso|precisa|precisamos|precisam) (um|uma|o|a|os|as)${E}`)) {
    const [whole, verb, next] = match
    const joined = lower(next!) === 'um' || lower(next!) === 'uma' ? 'de ' + next : contractions.de![lower(next!)]!
    add(match.index!, match.index! + whole.length, `${verb} ${joined}`, 'Delante de un sustantivo, «precisar» lleva «de»: «preciso de ajuda». Delante de un verbo no: «preciso sair».')
  }

  // 2. «A gente» (nosotros) lleva el verbo en singular
  for (const match of each(`${B}(a gente (?:não |nunca |já |também |só )?)(${word}mos)${E}`)) {
    const [whole, lead, verb] = match
    const form = lower(verb!)
    const start = match.index! + lead!.length
    if (personOf[form]) {
      add(start, match.index! + whole.length, personOf[form]!, `«A gente» significa «nosotros», pero el verbo va en tercera del singular: «a gente ${personOf[form]}».`)
    } else if (/(amos|emos|imos)$/u.test(form) && form !== 'vimos') {
      // -amos / -emos / -imos sirven para presente y pasado: se sugiere, no se cambia solo.
      const stem = form.slice(0, -4), vowel = form.at(-4)!
      const present = stem + (vowel === 'a' ? 'a' : 'e'), past = stem + (vowel === 'a' ? 'ou' : vowel === 'e' ? 'eu' : 'iu')
      add(start, match.index! + whole.length, present, `Con «a gente» el verbo va en tercera del singular: «a gente ${present}» (presente) o «a gente ${past}» (pasado).`, false)
    }
  }

  // 3. Giros calcados del español
  for (const match of each(`${B}(vou|vai|vamos|vão|ia|iam|íamos) a (${word}(?:ar|er|ir|ôr))${E}`)) {
    if (notInfinitive.has(lower(match[2]!)) || match[2] !== lower(match[2]!)) continue
    const afterVerb = match.index! + match[1]!.length
    add(afterVerb, afterVerb + 2, '', 'El futuro con «ir» no lleva «a»: «vou fazer», no «vou a fazer».')
  }
  for (const match of each(`${B}(para|pra) mim (${word}(?:ar|er|ir))${E}`)) {
    if (notInfinitive.has(lower(match[2]!))) continue
    add(match.index!, match.index! + match[0].length, `${match[1]} eu ${match[2]}`, 'Delante de un infinitivo el sujeto es «eu»: «para eu fazer». «Para mim» va sin verbo: «isso é para mim».')
  }
  for (const match of each(`${B}mais (${Object.keys(irregularComparatives).join('|')})${E}`)) {
    const better = irregularComparatives[lower(match[1]!)]!
    add(match.index!, match.index! + match[0].length, matchCase(match[0], better), `El comparativo es irregular: «${better}», no «mais ${lower(match[1]!)}».`)
  }
  for (const match of each(`${B}mais (pequeno|pequena|pequenos|pequenas)${E}`)) {
    const smaller = /s$/u.test(match[1]!) ? 'menores' : 'menor'
    add(match.index!, match.index! + match[0].length, matchCase(match[0], smaller), `En Brasil se prefiere «${smaller}» a «mais ${lower(match[1]!)}».`, false)
  }
  for (const match of each(`${B}fazem ((?:\\d+|dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|muitos|muitas|alguns|algumas|vários|várias) (?:anos|meses|dias|semanas|horas|minutos))${E}`)) {
    add(match.index!, match.index! + 5, matchCase(match[0], 'faz'), 'Para el tiempo transcurrido «fazer» es impersonal y va en singular: «faz dois anos».')
  }
  for (const match of each(`${B}houveram${E}`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], 'houve'), '«Haver» con sentido de existir es impersonal: «houve muitos problemas».')
  for (const match of each(`${B}menas${E}`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], 'menos'), '«Menos» no cambia de género: «menos pessoas».')
  for (const match of each(`${B}as vezes${E}(?! (?:que|em que))`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], 'às vezes'), '«Às vezes» (a veces) lleva crase: «a» + «as».')
  for (const match of each(`${B}(há|faz) (${word}(?: ${word})?) (anos|meses|dias|semanas|horas) atrás${E}`)) {
    const start = match.index! + match[0].length - ' atrás'.length
    add(start, match.index! + match[0].length, '', 'Con «há» o «faz» ya se entiende que es pasado: «atrás» sobra.', false)
  }
  // «si» condicional (español) → «se». Se deja «si» después de preposición («para si», «entre si»).
  for (const match of each(`${B}si${E}`)) {
    const before = lower(text.slice(Math.max(0, match.index! - 12), match.index!))
    if (/(^|\s)(de|para|pra|por|em|a|entre|sobre|contra|ante|perante)\s$/u.test(before)) continue
    add(match.index!, match.index! + 2, matchCase(match[0], 'se'), 'El condicional es «se»: «se você quiser». «Si» solo existe como pronombre («para si»).')
  }

  // 4. Preposición + artículo en español: un solo cambio con la contracción ya hecha
  const spanishPairs: Readonly<Record<string, string>> = {
    'en el': 'no', 'en la': 'na', 'en los': 'nos', 'en las': 'nas', 'de el': 'do', 'de la': 'da', 'de los': 'dos', 'de las': 'das',
    'a la': 'à', 'a los': 'aos', 'a las': 'às', 'a el': 'ao', 'con el': 'com o', 'con la': 'com a', 'con los': 'com os', 'con las': 'com as',
    'por el': 'pelo', 'por la': 'pela', 'por los': 'pelos', 'por las': 'pelas', 'en un': 'em um', 'en una': 'em uma',
  }
  for (const match of each(`${B}(${Object.keys(spanishPairs).join('|')})${E}`)) {
    const fixed = spanishPairs[lower(match[1]!)]!
    add(match.index!, match.index! + match[0].length, matchCase(match[0], fixed), `«${lower(match[1]!)}» es español; en portugués es «${fixed}».`)
  }

  // 5. Contracciones obligatorias
  for (const [preposition, table] of Object.entries(contractions)) {
    for (const match of each(`${B}(${preposition}) (${Object.keys(table).join('|')})${E}`)) {
      const [whole, first, second] = match
      const joined = table[lower(second!)]!
      if (joined.includes(' ')) continue
      add(match.index!, match.index! + whole.length, matchCase(whole, joined), `«${lower(first!)}» + «${lower(second!)}» se contraen siempre: «${joined}».`)
    }
  }

  // 6. Palabras del español
  for (const match of each(`${B}${word}${E}`)) {
    const original = match[0], key = lower(original)
    if (!(key in spanish)) continue
    // Con mayúscula en medio de la oración es un nombre propio: no se toca.
    if (original !== key && match.index! > 0 && !/[.!?]\s*$/u.test(text.slice(0, match.index!))) continue
    const replacement = spanish[key]!
    const extra = key === 'gracias' ? ' («obrigada» si sos mujer)' : key === 'hay' ? ' (en registro formal, «há»)' : ''
    add(match.index!, match.index! + original.length, matchCase(original, replacement), `«${key}» es español; en portugués se dice «${replacement}»${extra}.`)
  }

  // 7. Tildes, cedillas y nasales
  for (const match of each(`${B}${word}${E}`)) {
    const original = match[0], key = lower(original)
    const fixed = accented[key]
    if (fixed) { add(match.index!, match.index! + original.length, matchCase(original, fixed), `Se escribe «${fixed}».`); continue }
    // Con mayúscula en medio de la oración es un nombre propio (Moraes, Bilbao): no se toca.
    if (original !== key && match.index! > 0 && !/[.!?]\s*$/u.test(text.slice(0, match.index!))) continue
    const suffix = /^(.{2,})(cao|coes)$/u.exec(key) ?? /^(.{1,})(ao|oes|aes)$/u.exec(key)
    if (suffix && key !== 'ao' && !/[çãõ]/u.test(key)) {
      const ending = { cao: 'ção', coes: 'ções', ao: 'ão', oes: 'ões', aes: 'ães' }[suffix[2] as 'cao']
      const fixedWord = suffix[1] + ending
      add(match.index!, match.index! + original.length, matchCase(original, fixedWord), `La terminación nasal lleva tilde: «${fixedWord}».`)
    }
  }

  // 8. Espacios y mayúsculas
  const sentenceStarts = new Set<number>()
  for (const match of text.matchAll(/[ \t]+([,.;:!?])/gu)) add(match.index!, match.index! + match[0].length, match[1]!, 'Sin espacio antes del signo de puntuación.')
  for (const match of text.matchAll(/([,;:])(?=\p{L})/gu)) add(match.index!, match.index! + 1, match[1] + ' ', 'Falta un espacio después del signo de puntuación.')
  for (const match of text.matchAll(/[¿¡]/gu)) add(match.index!, match.index! + 1, '', 'En portugués no se usan los signos de apertura «¿» y «¡».')
  for (const match of text.matchAll(/(^\s*|[.!?]\s+)(\p{Ll})/gu)) {
    const start = match.index! + match[1]!.length
    sentenceStarts.add(start)
    add(start, start + 1, match[2]!.toLocaleUpperCase('pt'), 'Mayúscula al comienzo de la oración.')
  }

  // Sin superposiciones: gana la primera regla que tocó ese tramo.
  const accepted: Candidate[] = []
  for (const candidate of candidates.map((c, order) => ({ c, order })).sort((a, b) => a.c.start - b.c.start || a.order - b.order).map(({ c }) => c)) {
    if (accepted.some((other) => candidate.start < other.end && other.start < candidate.end)) continue
    if (sentenceStarts.has(candidate.start) && candidate.applied && /^\p{Ll}/u.test(candidate.replacement)) candidate.replacement = candidate.replacement[0]!.toLocaleUpperCase('pt') + candidate.replacement.slice(1)
    accepted.push(candidate)
  }
  const strip = ({ start, end, replacement, explanation }: Candidate) => ({ start, end, replacement, explanation })
  const changes = accepted.filter((c) => c.applied).map(strip)
  const suggestions = accepted.filter((c) => !c.applied).map(strip)
  let correctedText = text
  for (const change of [...changes].sort((a, b) => b.start - a.start)) correctedText = correctedText.slice(0, change.start) + change.replacement + correctedText.slice(change.end)
  return { correctedText, changes, suggestions }
}
