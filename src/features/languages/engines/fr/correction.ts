import type { CorrectionChange, CorrectionOutput } from '../contract.ts'
import { availableVerbs, presentFormIndex } from '../../conjugation.ts'
import { frenchAspiratedH } from '../../articles.ts'

/**
 * Corrector de francés basado en reglas, pensado para hispanohablantes.
 * Aplica solo los cambios inequívocos: contracciones obligatorias (au, du, aux, des), elisiones (j'ai, l'ami, c'est),
 * palabras del español que se cuelan, tildes que faltan en palabras sin otra lectura, la negación con «ne… pas»
 * y algunos calcos del español. Lo dudoso queda como sugerencia, sin tocar el texto.
 * El francés coloquial («je sais pas», «t'es où ?», «y a») no se marca: es como se habla.
 */

type Candidate = CorrectionChange & { applied: boolean }

const lower = (value: string) => value.toLocaleLowerCase('fr')
const matchCase = (original: string, replacement: string) =>
  original[0] && original[0] !== lower(original[0]) && replacement ? replacement[0]!.toLocaleUpperCase('fr') + replacement.slice(1) : replacement
const startsWithVowel = (word: string) => /^[aeiouyàâäéèêëîïôöûùüœæ]/iu.test(word) || (/^h/iu.test(word) && !frenchAspiratedH(word))

// ── Palabras del español que suelen colarse (solo las que no existen en francés) ──
const spanish: Readonly<Record<string, string>> = {
  pero: 'mais', muy: 'très', el: 'le', los: 'les', las: 'les', una: 'une', uno: 'un', unos: 'des', unas: 'des', del: 'du', al: 'au',
  hay: 'il y a', también: 'aussi', tambien: 'aussi', más: 'plus', sí: 'oui', hoy: "aujourd'hui", ayer: 'hier', mañana: 'demain', gracias: 'merci', hola: 'salut',
  yo: 'je', él: 'il', ella: 'elle', ellos: 'ils', ellas: 'elles', nosotros: 'nous', ustedes: 'vous', usted: 'vous', vosotros: 'vous',
  dónde: 'où', donde: 'où', cuando: 'quand', cuándo: 'quand', cómo: 'comment', qué: 'quoi', quién: 'qui', quien: 'qui', ahora: 'maintenant',
  después: 'après', despues: 'après', siempre: 'toujours', nunca: 'jamais', mucho: 'beaucoup', mucha: 'beaucoup', muchos: 'beaucoup de', muchas: 'beaucoup de', poco: 'peu',
  calle: 'rue', trabajo: 'travail', ciudad: 'ville', noche: 'nuit', leche: 'lait', hijo: 'fils', hija: 'fille', mujer: 'femme', hombre: 'homme', año: 'an', años: 'ans', día: 'jour', días: 'jours',
  español: 'espagnol', francés: 'français', dinero: 'argent', pregunta: 'question', persona: 'personne', personas: 'personnes', nuevo: 'nouveau', nueva: 'nouvelle',
  pequeño: 'petit', pequeña: 'petite', hasta: "jusqu'à", entonces: 'alors', aquí: 'ici', aqui: 'ici', allí: 'là', lejos: 'loin', cerca: 'près',
  hablar: 'parler', lluvia: 'pluie', tiempo: 'temps', pueblo: 'village', puerta: 'porte',
  fiesta: 'fête', escuela: 'école', juego: 'jeu', nuestro: 'notre', nuestra: 'notre', mío: 'mien', aunque: 'même si', mientras: 'pendant que', todavía: 'encore', todavia: 'encore',
  quizás: 'peut-être', quizas: 'peut-être', ojalá: 'pourvu que', hermano: 'frère', hermana: 'sœur', abuelo: 'grand-père', abuela: 'grand-mère', desayuno: 'petit-déjeuner', almuerzo: 'déjeuner',
  lunes: 'lundi', martes: 'mardi', miércoles: 'mercredi', jueves: 'jeudi', viernes: 'vendredi', sábado: 'samedi', domingo: 'dimanche', desde: 'depuis', bueno: 'bon', buena: 'bonne',
  porque: 'parce que', sin: 'sans', para: 'pour', nada: 'rien', algo: 'quelque chose', alguien: "quelqu'un", nadie: 'personne', todo: 'tout', todos: 'tous', toda: 'toute', todas: 'toutes',
}
/** «y», «es», «son», «me», «te», «se», «tu», «a», «en», «la», «de», «bien» existen en francés: no están en la lista. */

// ── Tildes y cedillas que faltan (palabras sin otra lectura posible) ──
const accented: Readonly<Record<string, string>> = {
  tres: 'très', deja: 'déjà', etre: 'être', francais: 'français', francaise: 'française', ca: 'ça', garcon: 'garçon', lecon: 'leçon', recu: 'reçu', facon: 'façon',
  pere: 'père', mere: 'mère', frere: 'frère', tete: 'tête', fenetre: 'fenêtre', foret: 'forêt', hopital: 'hôpital', ecole: 'école', eleve: 'élève', etudiant: 'étudiant', etudiante: 'étudiante',
  eglise: 'église', telephone: 'téléphone', cafe: 'café', pres: 'près', apres: 'après', probleme: 'problème', premiere: 'première', derniere: 'dernière', deuxieme: 'deuxième', troisieme: 'troisième',
  voila: 'voilà', etait: 'était', etais: 'étais', etaient: 'étaient', ecrire: 'écrire', ecouter: 'écouter', etudier: 'étudier', preferer: 'préférer', prefere: 'préfère', ete: 'été',
  bientot: 'bientôt', plutot: 'plutôt', theatre: 'théâtre', chateau: 'château', gateau: 'gâteau', fete: 'fête', bete: 'bête', meme: 'même', interessant: 'intéressant', interessante: 'intéressante',
  numero: 'numéro', idee: 'idée', annee: 'année', journee: 'journée', soiree: 'soirée', matinee: 'matinée', arrete: 'arrête', rever: 'rêver', reve: 'rêve', boite: 'boîte', noel: 'Noël',
  tot: 'tôt', cote: 'côté', age: 'âge', degoutant: 'dégoûtant', gout: 'goût', aout: 'août', ecrit: 'écrit', etranger: 'étranger', etrangere: 'étrangère',
  musee: 'musée', lycee: 'lycée', universite: 'université', societe: 'société', liberte: 'liberté', realite: 'réalité', verite: 'vérité', qualite: 'qualité', securite: 'sécurité', sante: 'santé',
  telephoner: 'téléphoner', reveiller: 'réveiller', reponse: 'réponse', repondre: 'répondre', reussir: 'réussir', medecin: 'médecin', velo: 'vélo', cinema: 'cinéma', metro: 'métro',
  diner: 'dîner', fenetres: 'fenêtres', freres: 'frères', meres: 'mères', peres: 'pères', eleves: 'élèves', etudiants: 'étudiants', ecoles: 'écoles', annees: 'années', idees: 'idées',
}

/** Palabras terminadas en -er o -ir que no son infinitivos. */
const notInfinitive = new Set(['mer', 'hier', 'cher', 'fier', 'hiver', 'enfer', 'fer', 'ver', 'premier', 'dernier', 'léger', 'boucher', 'boulanger', 'cahier', 'papier', 'quartier', 'métier', 'escalier', 'panier', 'pommier', 'janvier', 'février', 'super',
  'plaisir', 'soir', 'désir', 'avenir', 'loisir', 'miroir', 'noir', 'trottoir', 'devoir', 'pouvoir', 'savoir', 'espoir', 'mouchoir', 'couloir', 'tir', 'saphir', 'zéphir', 'souvenir', 'cuir', 'élixir', 'bonsoir', 'au revoir', 'rasoir', 'tiroir', 'comptoir'])
const comparatives: Readonly<Record<string, string>> = { bon: 'meilleur', bonne: 'meilleure', bons: 'meilleurs', bonnes: 'meilleures' }
const forms = presentFormIndex('fr')
const isVerbForm = (word: string) => forms.has(lower(word))
const lemmas = new Set(availableVerbs('fr'))
/** Infinitivo: un verbo de la lista, o una palabra en -er/-ir que no sea sustantivo ni adjetivo conocido. */
const isInfinitive = (word: string) => lemmas.has(lower(word)) || (/(er|ir)$/u.test(lower(word)) && lower(word).length > 4 && !notInfinitive.has(lower(word)) && word === lower(word))

export function correctFrench(text: string): CorrectionOutput & { suggestions: readonly CorrectionChange[] } {
  const candidates: Candidate[] = []
  const add = (start: number, end: number, replacement: string, explanation: string, applied = true) => {
    if (text.slice(start, end) === replacement && applied) return
    candidates.push({ start, end, replacement, explanation, applied })
  }
  const word = "[\\p{L}\\p{M}]+"
  const B = '(?<![\\p{L}\\p{M}\'’])', E = '(?![\\p{L}\\p{M}])'
  const each = (pattern: string, flags = 'giu') => text.matchAll(new RegExp(pattern, flags))

  // 1. Negación: el español «no» delante del verbo es «ne… pas» en francés
  for (const match of each(`${B}(je|j'|tu|il|elle|on|nous|vous|ils|elles) no (${word})${E}`)) {
    const [whole, subject, verb] = match
    if (!isVerbForm(verb!)) continue
    const ne = startsWithVowel(verb!) ? "n'" : 'ne '
    const subjectFixed = lower(subject!) === "j'" ? matchCase(subject!, 'je') : subject!
    // Si ya está «pas» (o «jamais», «rien», «plus»), solo falta el «ne».
    const hasSecond = /^\s+(pas|jamais|rien|plus|personne)(?![\p{L}])/iu.test(text.slice(match.index! + whole.length))
    add(match.index!, match.index! + whole.length, `${subjectFixed} ${ne}${verb}${hasSecond ? '' : ' pas'}`, 'La negación en francés va en dos partes, alrededor del verbo: «je ne parle pas», «je n\'aime pas».')
  }

  // 2. Calcos del español
  for (const match of each(`${B}(vais|vas|va|allons|allez|vont|allais|allait|allaient) à (${word}(?:er|ir|re))${E}`)) {
    if (!isInfinitive(match[2]!)) continue
    const afterVerb = match.index! + match[1]!.length
    add(afterVerb, afterVerb + 2, '', 'El futuro con «aller» no lleva «à»: «je vais manger», no «je vais à manger».')
  }
  for (const match of each(`${B}très beaucoup${E}`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], 'beaucoup'), '«Beaucoup» ya es «mucho»: no lleva «très». Para reforzar se dice «vraiment beaucoup».')
  for (const match of each(`${B}plus (${Object.keys(comparatives).join('|')})${E}`)) {
    const better = comparatives[lower(match[1]!)]!
    add(match.index!, match.index! + match[0].length, matchCase(match[0], better), `El comparativo de «bon» es irregular: «${better}», no «plus ${lower(match[1]!)}».`)
  }
  for (const match of each(`${B}plus mauvais(e?s?)${E}`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], 'pire' + (match[1]!.endsWith('s') ? 's' : '')), 'También se dice «pire» (peor), sobre todo en sentido abstracto.', false)
  for (const match of each(`${B}(je suis|tu es|il est|elle est|j'ai|tu as|il a|elle a) (\\d+|un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|vingt|trente|quarante|cinquante) ans${E}`)) {
    const verb = lower(match[1]!)
    if (!/^(je suis|tu es|il est|elle est)$/u.test(verb)) continue
    const fixed = { 'je suis': "j'ai", 'tu es': 'tu as', 'il est': 'il a', 'elle est': 'elle a' }[verb]!
    add(match.index!, match.index! + match[1]!.length, matchCase(match[1]!, fixed), 'La edad se dice con «avoir», como en español: «j\'ai vingt ans».')
  }
  for (const match of each(`${B}gracias por${E}`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], 'merci pour'), '«Gracias por» es «merci pour»: «merci pour tout».')
  for (const match of each(`${B}(me|te|se) (gusta|gustan)${E}`)) add(match.index!, match.index! + match[0].length, "j'aime", 'En francés quien gusta es el sujeto: «j\'aime le chocolat».')
  for (const match of each(`${B}(si) (il|ils)${E}`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], "s'" + lower(match[2]!)), '«si» se apostrofa delante de «il» e «ils»: «s\'il te plaît».')

  // 3. Contracciones obligatorias: à le → au, à les → aux, de le → du, de les → des
  for (const match of each(`${B}(à|a|de) (le|les)${E}(?= (${word}))`)) {
    const [whole, preposition, article, next] = match
    // «le» o «les» como pronombre antes de un verbo («de le faire», «à les voir»): no es artículo.
    if (isVerbForm(next!) || isInfinitive(next!)) continue
    if (lower(article!) === 'le' && startsWithVowel(next!)) continue // queda para la elisión: «de l'ami»
    // «a» sin tilde casi siempre es el verbo («elle a les clés»): solo se sugiere.
    const before = lower(text.slice(Math.max(0, match.index! - 6), match.index!))
    const verbA = lower(preposition!) === 'a'
    if (verbA && /(^|\s)(il|elle|on|qui|ça|cela)\s$/u.test(before)) continue
    const joined = lower(preposition!) === 'de' ? (lower(article!) === 'le' ? 'du' : 'des') : (lower(article!) === 'le' ? 'au' : 'aux')
    add(match.index!, match.index! + whole.length, matchCase(whole, joined), `«${verbA ? 'à' : lower(preposition!)} ${lower(article!)}» se contrae siempre: «${joined}».${verbA ? ' Si es el verbo «avoir» («il a les clés»), dejalo como está.' : ''}`, !verbA)
  }

  // 4. Elisiones: je, me, te, se, ne, le, la, de, que, ce + vocal o h muda
  for (const match of each(`${B}(je|me|te|se|ne|le|la|de|que|jusque|lorsque|puisque) (?=(${word})${E})`)) {
    const [, short, next] = match
    const whole = match[0] + next
    if (!startsWithVowel(next!) || /^(onze|oui|ouate|yaourt|yoga|yeux)$/iu.test(next!)) continue
    if (lower(short!) === 'le' || lower(short!) === 'la') {
      // «le» y «la» delante de un adjetivo o de «un», «une», «y», «en» se dejan: «la une», «donne-le à».
      if (/^(un|une|y|en|et|ou|à|au|aux)$/iu.test(next!)) continue
    }
    if (/^(y|en|et|ou|à|au|aux|un|une)$/iu.test(next!) && !/^(je|me|te|se|ne|que|jusque|lorsque|puisque)$/iu.test(short!)) continue
    if (/^(ou|et)$/iu.test(next!)) continue
    const elided = short!.slice(0, -1) + "'"
    add(match.index!, match.index! + whole.length, matchCase(whole, elided + next), `«${lower(short!)}» se apostrofa delante de vocal o h muda: «${lower(elided)}${lower(next!)}».`)
  }
  for (const match of each(`${B}ce (est|était|étaient|etait)${E}`)) add(match.index!, match.index! + match[0].length, matchCase(match[0], "c'" + (lower(match[1]!) === 'etait' ? 'était' : lower(match[1]!))), '«ce» se apostrofa delante de «est» y «était»: «c\'est».')

  // 5. Palabras del español
  for (const match of each(`${B}${word}${E}`)) {
    const original = match[0], key = lower(original)
    if (!(key in spanish)) continue
    if (original !== key && match.index! > 0 && !/[.!?]\s*$/u.test(text.slice(0, match.index!))) continue
    // «son», «me», «te», «se», «tu», «la», «de», «en»: existen en francés y no están en la lista.
    const replacement = spanish[key]!
    const extra = key === 'hola' ? ' («bonjour» en registro formal)' : key === 'gracias' ? ' («merci beaucoup» para reforzar)' : ''
    add(match.index!, match.index! + original.length, matchCase(original, replacement), `«${key}» es español; en francés se dice «${replacement}»${extra}.`)
  }

  // «y» del español: en francés «y» va pegado a un verbo («il y a», «j'y vais», «on y va»). Si no, es «et».
  for (const match of each(`(?<=[\\p{L}\\p{M},] )y(?= (${word}))`)) {
    const before = lower(text.slice(Math.max(0, match.index! - 8), match.index!))
    if (/(^|\s)(il|elle|on|ils|elles|je|tu|nous|vous|n'|j'|ne|pas)\s$|[jnms]'$/u.test(before) || isVerbForm(match[1]!) || /^(a|avait|aura|aller|en)$/iu.test(match[1]!)) continue
    add(match.index!, match.index! + 1, 'et', '«y» es español; en francés la conjunción es «et».')
  }

  // 6. Tildes y cedillas
  for (const match of each(`${B}${word}${E}`)) {
    const original = match[0], key = lower(original)
    const fixed = accented[key]
    if (fixed) add(match.index!, match.index! + original.length, matchCase(original, fixed), `Se escribe «${fixed}».`)
  }

  // 7. Espacios, apertura de signos y mayúsculas
  const sentenceStarts = new Set<number>()
  for (const match of text.matchAll(/[ \t]+([,.])/gu)) add(match.index!, match.index! + match[0].length, match[1]!, 'Sin espacio antes de la coma o el punto.')
  for (const match of text.matchAll(/([,])(?=\p{L})/gu)) add(match.index!, match.index! + 1, match[1] + ' ', 'Falta un espacio después de la coma.')
  for (const match of text.matchAll(/(?<=\p{L})([?!;:])/gu)) add(match.index!, match.index! + 1, ' ' + match[1], 'En francés va un espacio antes de «?», «!», «;» y «:».', false)
  for (const match of text.matchAll(/[¿¡]/gu)) add(match.index!, match.index! + 1, '', 'En francés no se usan los signos de apertura «¿» y «¡».')
  for (const match of text.matchAll(/(^\s*|[.!?]\s+)(\p{Ll})/gu)) {
    const start = match.index! + match[1]!.length
    sentenceStarts.add(start)
    add(start, start + 1, match[2]!.toLocaleUpperCase('fr'), 'Mayúscula al comienzo de la oración.')
  }

  // Sin superposiciones: gana la primera regla que tocó ese tramo.
  const accepted: Candidate[] = []
  for (const candidate of candidates.map((c, order) => ({ c, order })).sort((a, b) => a.c.start - b.c.start || a.order - b.order).map(({ c }) => c)) {
    if (accepted.some((other) => candidate.start < other.end && other.start < candidate.end)) continue
    if (sentenceStarts.has(candidate.start) && candidate.applied && /^\p{Ll}/u.test(candidate.replacement)) candidate.replacement = candidate.replacement[0]!.toLocaleUpperCase('fr') + candidate.replacement.slice(1)
    accepted.push(candidate)
  }
  const strip = ({ start, end, replacement, explanation }: Candidate) => ({ start, end, replacement, explanation })
  const changes = accepted.filter((c) => c.applied).map(strip)
  const suggestions = accepted.filter((c) => !c.applied).map(strip)
  let correctedText = text
  for (const change of [...changes].sort((a, b) => b.start - a.start)) correctedText = correctedText.slice(0, change.start) + change.replacement + correctedText.slice(change.end)
  return { correctedText, changes, suggestions }
}
