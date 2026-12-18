import type { LanguageId, StudyLevel } from '../languages/types.ts'

/**
 * Test de nivel: cinco preguntas por nivel, de A1 a B2. Un nivel se aprueba con cuatro de cinco.
 * El test corta cuando un nivel ya no se puede aprobar: ese es el curso por el que conviene empezar,
 * y el nivel alcanzado es el anterior.
 */
export type PlacementLevel = Extract<StudyLevel, 'A1' | 'A2' | 'B1' | 'B2'>
export type PlacementQuestion = Readonly<{ level: PlacementLevel; prompt: string; correct: string; wrong: readonly [string, string, string] }>
export const PLACEMENT_LEVELS: readonly PlacementLevel[] = ['A1', 'A2', 'B1', 'B2']
export const PER_LEVEL = 5
/** Aciertos necesarios para aprobar un nivel: con 4 de 5 casi no se pasa adivinando. */
export const PASS_MARK = 4

type Row = readonly [PlacementLevel, string, string, string, string, string]
const build = (rows: readonly Row[]): readonly PlacementQuestion[] => rows.map(([level, prompt, correct, a, b, c]) => ({ level, prompt, correct, wrong: [a, b, c] }))

const QUESTIONS: Readonly<Record<LanguageId, readonly PlacementQuestion[]>> = {
  fr: build([
    ['A1', 'Je ___ française.', 'suis', 'es', 'est', 'sommes'],
    ['A1', 'Comment tu t’___ ?', 'appelles', 'appelle', 'appelez', 'appellent'],
    ['A1', 'Je voudrais ___ café, s’il vous plaît.', 'un', 'une', 'des', 'le'],
    ['A1', 'Nous ___ à Lyon depuis deux ans.', 'habitons', 'habitent', 'habitez', 'habite'],
    ['A1', 'Je vais ___ marché tous les samedis.', 'au', 'à le', 'du', 'en'],
    ['A2', 'Hier, elle ___ au cinéma avec Paul.', 'est allée', 'a allé', 'va', 'allait aller'],
    ['A2', 'Tu as vu mes clés ? Oui, je ___ ai vues sur la table.', 'les', 'leur', 'la', 'lui'],
    ['A2', 'Quand j’étais petit, je ___ souvent au foot.', 'jouais', 'ai joué', 'joue', 'jouerai'],
    ['A2', 'Demain, nous ___ nos grands-parents.', 'verrons', 'voyions', 'avons vu', 'verrions'],
    ['A2', 'Ce film est ___ que l’autre.', 'meilleur', 'plus bon', 'mieux', 'le plus bon'],
    ['B1', 'Si j’avais le temps, je ___ plus.', 'voyagerais', 'voyagerai', 'voyageais', 'voyage'],
    ['B1', 'Il faut que tu ___ tes devoirs.', 'fasses', 'fais', 'feras', 'faisais'],
    ['B1', 'Le livre ___ je t’ai parlé est épuisé.', 'dont', 'que', 'qui', 'où'],
    ['B1', 'Je t’appelle dès que j’___ à la maison.', 'arrive', 'arrivais', 'arriverais', 'arriver'],
    ['B1', 'Tu penses à ton examen ? Oui, j’___ pense tout le temps.', 'y', 'en', 'le', 'lui'],
    ['B2', 'Si tu me l’avais dit, je t’___.', 'aurais aidé', 'aiderais', 'avais aidé', 'aidais'],
    ['B2', '___ il pleuve, nous sommes sortis.', 'Bien qu’', 'Parce qu’', 'Puisqu’', 'Donc'],
    ['B2', 'La réunion ___ reportée à cause de la grève.', 'a été', 'est été', 'a eu', 'avait'],
    ['B2', 'Elle est partie sans que je ___ lui dire au revoir.', 'puisse', 'peux', 'pourrai', 'pouvais'],
    ['B2', 'Il m’a demandé si j’___ déjà vu ce film.', 'avais', 'ai', 'aurai', 'aie'],
  ]),
  it: build([
    ['A1', 'Io ___ italiano.', 'sono', 'sei', 'è', 'siamo'],
    ['A1', 'Come ti ___?', 'chiami', 'chiamo', 'chiama', 'chiamate'],
    ['A1', 'Vorrei ___ caffè, per favore.', 'un', 'una', 'uno', 'un’'],
    ['A1', 'Noi ___ a Roma da due anni.', 'abitiamo', 'abitano', 'abitate', 'abito'],
    ['A1', '___ studenti sono in classe.', 'Gli', 'I', 'Le', 'Lo'],
    ['A2', 'Ieri ___ al cinema con Marta.', 'sono andato', 'ho andato', 'vado', 'andavo'],
    ['A2', 'Hai visto le chiavi? Sì, ___ ho viste sul tavolo.', 'le', 'li', 'la', 'gli'],
    ['A2', 'Da bambino ___ sempre a calcio.', 'giocavo', 'ho giocato', 'gioco', 'giocherò'],
    ['A2', 'Domani ___ a trovare i miei nonni.', 'andrò', 'andavo', 'sono andato', 'andrei'],
    ['A2', 'Questo film è ___ interessante di quello.', 'più', 'molto', 'tanto', 'meglio'],
    ['B1', 'Se avessi tempo, ___ di più.', 'viaggerei', 'viaggerò', 'viaggiavo', 'viaggio'],
    ['B1', 'Penso che lui ___ ragione.', 'abbia', 'ha', 'avrà', 'aveva'],
    ['B1', 'Il libro ___ ti ho parlato è esaurito.', 'di cui', 'che', 'chi', 'a cui'],
    ['B1', 'Ti chiamo appena ___ a casa.', 'arrivo', 'arrivassi', 'arrivato', 'arrivare'],
    ['B1', 'Non ho ancora deciso; ___ penserò domani.', 'ci', 'ne', 'lo', 'gli'],
    ['B2', 'Se me lo avessi detto, ti ___.', 'avrei aiutato', 'aiuterei', 'avessi aiutato', 'aiutavo'],
    ['B2', '___ piovesse, siamo usciti lo stesso.', 'Benché', 'Perché', 'Siccome', 'Quindi'],
    ['B2', 'La riunione ___ rimandata a causa dello sciopero.', 'è stata', 'ha stato', 'è stato', 'ha stata'],
    ['B2', 'Pur ___ stanco, ha continuato a lavorare.', 'essendo', 'essere', 'stato', 'fosse'],
    ['B2', 'Mi ha chiesto se ___ già visto quel film.', 'avessi', 'ho', 'avrò', 'abbia'],
  ]),
  de: build([
    ['A1', 'Ich ___ aus Argentinien.', 'komme', 'kommst', 'kommt', 'kommen'],
    ['A1', 'Das ist ___ Buch.', 'ein', 'eine', 'einen', 'einer'],
    ['A1', 'Wie ___ du?', 'heißt', 'heiße', 'heißen', 'heiß'],
    ['A1', 'Wir ___ heute keine Zeit.', 'haben', 'hat', 'habt', 'habe'],
    ['A1', 'Ich möchte ___ Kaffee, bitte.', 'einen', 'ein', 'eine', 'einem'],
    ['A2', 'Gestern ___ ich ins Kino gegangen.', 'bin', 'habe', 'war', 'werde'],
    ['A2', 'Ich fahre mit ___ Bus zur Arbeit.', 'dem', 'den', 'der', 'das'],
    ['A2', 'Ich bleibe zu Hause, ___ ich krank bin.', 'weil', 'denn', 'aber', 'oder'],
    ['A2', 'Kannst du ___ bitte helfen?', 'mir', 'mich', 'ich', 'mein'],
    ['A2', 'Dieses Auto ist ___ als meins.', 'schneller', 'schnell', 'am schnellsten', 'mehr schnell'],
    ['B1', 'Wenn ich mehr Zeit ___, würde ich mehr reisen.', 'hätte', 'habe', 'hatte', 'haben'],
    ['B1', 'Das ist der Mann, ___ ich gestern geholfen habe.', 'dem', 'den', 'der', 'dessen'],
    ['B1', 'Ich freue mich ___ das Wochenende.', 'auf', 'über', 'für', 'an'],
    ['B1', 'Er hat mich gefragt, ___ ich morgen komme.', 'ob', 'wenn', 'dass', 'als'],
    ['B1', '___ ich klein war, wohnten wir auf dem Land.', 'Als', 'Wenn', 'Wann', 'Ob'],
    ['B2', 'Wenn du mir Bescheid gesagt hättest, ___ ich dir geholfen.', 'hätte', 'würde', 'habe', 'wäre'],
    ['B2', '___ des schlechten Wetters sind wir spazieren gegangen.', 'Trotz', 'Wegen', 'Obwohl', 'Während'],
    ['B2', 'Das Haus ___ letztes Jahr renoviert.', 'wurde', 'wird', 'hat', 'war'],
    ['B2', 'Je mehr ich lerne, ___ besser verstehe ich es.', 'desto', 'als', 'so', 'wie'],
    ['B2', 'Er tut so, als ___ er alles wüsste.', 'ob', 'wenn', 'dass', 'wie'],
  ]),
  'pt-BR': build([
    ['A1', 'Eu ___ brasileiro.', 'sou', 'é', 'somos', 'são'],
    ['A1', 'Ela ___ em Curitiba.', 'mora', 'moro', 'moram', 'moramos'],
    ['A1', 'Eu gosto ___ café.', 'de', 'do que', 'a', 'em'],
    ['A1', 'Nós ___ dois filhos.', 'temos', 'tem', 'têm', 'tenho'],
    ['A1', 'Eu vou ___ praia no domingo.', 'à', 'no', 'em', 'na'],
    ['A2', 'Ontem a gente ___ ao cinema.', 'foi', 'vai', 'fomos', 'ia'],
    ['A2', 'Quando eu era criança, ___ muito na rua.', 'brincava', 'brinquei', 'brinco', 'brincarei'],
    ['A2', 'Amanhã eu ___ trabalhar cedo.', 'vou', 'fui', 'ia', 'vá'],
    ['A2', 'Você já ___ a feijoada da minha mãe?', 'provou', 'prova', 'provava', 'provar'],
    ['A2', 'Este livro é ___ do que aquele.', 'melhor', 'mais bom', 'bem', 'o melhor'],
    ['B1', 'Se eu ___ tempo, viajaria mais.', 'tivesse', 'tenho', 'teria', 'tiver'],
    ['B1', 'Espero que você ___ amanhã.', 'venha', 'vem', 'virá', 'veio'],
    ['B1', 'Quando eu ___ em casa, te ligo.', 'chegar', 'chego', 'chegasse', 'chegarei'],
    ['B1', 'Talvez ele ___ mais tarde.', 'chegue', 'chega', 'chegará', 'chegou'],
    ['B1', 'Ela pediu para a gente ___ cedo.', 'chegar', 'chegue', 'chegamos', 'chegasse'],
    ['B2', 'Se você tivesse me avisado, eu ___ ajudado.', 'teria', 'tinha', 'tivesse', 'terei'],
    ['B2', '___ estivesse chovendo, saímos mesmo assim.', 'Embora', 'Porque', 'Portanto', 'Como'],
    ['B2', 'O relatório ___ entregue ontem pela equipe.', 'foi', 'tinha', 'era sido', 'esteve'],
    ['B2', 'Por mais que eu ___, não consigo entender.', 'tente', 'tento', 'tentei', 'tentaria'],
    ['B2', 'Caso você ___ de ajuda, me avise.', 'precise', 'precisa', 'precisar', 'precisou'],
  ]),
  en: build([
    ['A1', 'She ___ a teacher.', 'is', 'are', 'am', 'be'],
    ['A1', 'I ___ coffee every morning.', 'drink', 'drinks', 'drinking', 'am drink'],
    ['A1', '___ you like pizza?', 'Do', 'Does', 'Are', 'Is'],
    ['A1', 'There ___ two books on the table.', 'are', 'is', 'be', 'have'],
    ['A1', 'He ___ like fish.', 'doesn’t', 'don’t', 'isn’t', 'not'],
    ['A2', 'We ___ to the cinema yesterday.', 'went', 'go', 'gone', 'were go'],
    ['A2', 'She is ___ than her brother.', 'taller', 'more tall', 'tallest', 'tall'],
    ['A2', 'I ___ never been to Japan.', 'have', 'has', 'am', 'did'],
    ['A2', 'I was cooking when she ___.', 'arrived', 'arrives', 'was arriving', 'has arrived'],
    ['A2', 'You ___ smoke here. It’s forbidden.', 'mustn’t', 'don’t have to', 'needn’t', 'couldn’t'],
    ['B1', 'If I had more time, I ___ travel more.', 'would', 'will', 'did', 'had'],
    ['B1', 'I ___ here since 2020.', 'have lived', 'live', 'am living', 'lived'],
    ['B1', 'The film ___ we saw last night was great.', 'that', 'who', 'what', 'whose'],
    ['B1', 'She told me she ___ tired.', 'was', 'is being', 'has', 'be'],
    ['B1', 'I’m looking forward to ___ you.', 'seeing', 'see', 'saw', 'be seen'],
    ['B2', 'If you had told me, I ___ you.', 'would have helped', 'would help', 'had helped', 'will help'],
    ['B2', '___ it was raining, we went out anyway.', 'Although', 'Despite', 'Because', 'However'],
    ['B2', 'The report ___ by the time the manager arrived.', 'had been finished', 'has finished', 'was finishing', 'had finish'],
    ['B2', 'I wish I ___ more time last week.', 'had had', 'have had', 'would have', 'had'],
    ['B2', 'Not only ___ late, but he also forgot the tickets.', 'did he arrive', 'he arrived', 'he did arrive', 'arrived he'],
  ]),
  'es-AR': build([
    ['A1', 'Yo ___ de Brasil.', 'soy', 'es', 'sos', 'somos'],
    ['A1', 'Ella ___ en Buenos Aires.', 'vive', 'vivo', 'viven', 'vivís'],
    ['A1', 'Me ___ el café.', 'gusta', 'gusto', 'gustan', 'gustás'],
    ['A1', 'Nosotros ___ dos hijos.', 'tenemos', 'tienen', 'tengo', 'tenés'],
    ['A1', 'Voy ___ supermercado.', 'al', 'a la', 'en el', 'del'],
    ['A2', 'Ayer ___ al cine con mis amigos.', 'fui', 'voy', 'iba', 'iré'],
    ['A2', 'Cuando era chico, ___ mucho al fútbol.', 'jugaba', 'jugué', 'juego', 'jugaré'],
    ['A2', '¿Viste las llaves? Sí, ___ dejé en la mesa.', 'las', 'los', 'la', 'les'],
    ['A2', '¿Ya ___ el asado de mi viejo?', 'probaste', 'probás', 'probabas', 'probar'],
    ['A2', 'Esta casa es ___ que la otra.', 'más grande', 'muy grande', 'tan grande', 'la grande'],
    ['B1', 'Si tuviera tiempo, ___ más.', 'viajaría', 'viajo', 'viajaba', 'viajaré'],
    ['B1', 'Espero que ___ mañana.', 'vengas', 'venís', 'vendrás', 'viniste'],
    ['B1', 'Cuando ___ a casa, te llamo.', 'llegue', 'llego', 'llegaré', 'llegaba'],
    ['B1', 'Quizás ___ más tarde.', 'llegue', 'llega', 'llegó', 'llegar'],
    ['B1', 'Me pidió que le ___ la verdad.', 'dijera', 'digo', 'diría', 'decir'],
    ['B2', 'Si me hubieras avisado, te ___.', 'habría ayudado', 'ayudaría', 'hubiera ayudo', 'ayudaba'],
    ['B2', '___ llovía, salimos igual.', 'Aunque', 'Porque', 'Entonces', 'Como'],
    ['B2', 'El informe ___ entregado ayer por el equipo.', 'fue', 'estuvo', 'ha', 'era sido'],
    ['B2', 'Por más que lo ___, no lo entiendo.', 'intente', 'intento', 'intenté', 'intentaría'],
    ['B2', 'No bien ___ la noticia, salió corriendo.', 'supo', 'sabía', 'sepa', 'sabría'],
  ]),
}

export const placementQuestions = (languageId: LanguageId): readonly PlacementQuestion[] => QUESTIONS[languageId]

export type PlacementOutcome = Readonly<{ reached: PlacementLevel | null; course: PlacementLevel; passedAll: boolean }>

/** Nivel alcanzado (el último aprobado) y curso recomendado (el siguiente), según las respuestas en orden. */
export function placementResult(answers: readonly boolean[]): PlacementOutcome {
  let reached: PlacementLevel | null = null
  for (let index = 0; index < PLACEMENT_LEVELS.length; index++) {
    const block = answers.slice(index * PER_LEVEL, (index + 1) * PER_LEVEL)
    if (block.filter(Boolean).length < PASS_MARK) return { reached, course: PLACEMENT_LEVELS[index], passedAll: false }
    reached = PLACEMENT_LEVELS[index]
  }
  return { reached, course: 'B2', passedAll: true }
}
/** El test termina cuando se responde todo o cuando el nivel en curso ya no se puede aprobar. */
export function placementFinished(answers: readonly boolean[]): boolean {
  if (answers.length >= PLACEMENT_LEVELS.length * PER_LEVEL) return true
  for (let start = 0; start < answers.length; start += PER_LEVEL) {
    const block = answers.slice(start, start + PER_LEVEL)
    if (block.filter((answer) => !answer).length > PER_LEVEL - PASS_MARK) return true
  }
  return false
}
