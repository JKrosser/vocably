import type { LanguageId, StudyLevel } from '../languages/types.ts'

/**
 * Test de nivel: tres preguntas por nivel, de A1 a B2. Un nivel se aprueba con dos de tres.
 * El test corta en el primer nivel que no se aprueba: ese es el nivel por el que conviene empezar.
 */
export type PlacementLevel = Extract<StudyLevel, 'A1' | 'A2' | 'B1' | 'B2'>
export type PlacementQuestion = Readonly<{ level: PlacementLevel; prompt: string; correct: string; wrong: readonly [string, string, string] }>
export const PLACEMENT_LEVELS: readonly PlacementLevel[] = ['A1', 'A2', 'B1', 'B2']
export const PER_LEVEL = 3

type Row = readonly [PlacementLevel, string, string, string, string, string]
const build = (rows: readonly Row[]): readonly PlacementQuestion[] => rows.map(([level, prompt, correct, a, b, c]) => ({ level, prompt, correct, wrong: [a, b, c] }))

const QUESTIONS: Readonly<Record<LanguageId, readonly PlacementQuestion[]>> = {
  it: build([
    ['A1', 'Io ___ italiano.', 'sono', 'sei', 'è', 'siamo'],
    ['A1', 'Come ti ___?', 'chiami', 'chiamo', 'chiama', 'chiamate'],
    ['A1', 'Vorrei ___ caffè, per favore.', 'un', 'una', 'uno', 'un’'],
    ['A2', 'Ieri ___ al cinema con Marta.', 'sono andato', 'ho andato', 'vado', 'andavo'],
    ['A2', 'Hai visto le chiavi? Sì, ___ ho viste sul tavolo.', 'le', 'li', 'la', 'gli'],
    ['A2', 'Da bambino ___ sempre a calcio.', 'giocavo', 'ho giocato', 'gioco', 'giocherò'],
    ['B1', 'Se avessi tempo, ___ di più.', 'viaggerei', 'viaggerò', 'viaggiavo', 'viaggio'],
    ['B1', 'Penso che lui ___ ragione.', 'abbia', 'ha', 'avrà', 'aveva'],
    ['B1', 'Il libro ___ ti ho parlato è esaurito.', 'di cui', 'che', 'chi', 'a cui'],
    ['B2', 'Se me lo avessi detto, ti ___.', 'avrei aiutato', 'aiuterei', 'avessi aiutato', 'aiutavo'],
    ['B2', '___ piovesse, siamo usciti lo stesso.', 'Benché', 'Perché', 'Siccome', 'Quindi'],
    ['B2', 'La riunione ___ rimandata a causa dello sciopero.', 'è stata', 'ha stato', 'è stato', 'ha stata'],
  ]),
  de: build([
    ['A1', 'Ich ___ aus Argentinien.', 'komme', 'kommst', 'kommt', 'kommen'],
    ['A1', 'Das ist ___ Buch.', 'ein', 'eine', 'einen', 'einer'],
    ['A1', 'Wie ___ du?', 'heißt', 'heiße', 'heißen', 'heiß'],
    ['A2', 'Gestern ___ ich ins Kino gegangen.', 'bin', 'habe', 'war', 'werde'],
    ['A2', 'Ich fahre mit ___ Bus zur Arbeit.', 'dem', 'den', 'der', 'das'],
    ['A2', 'Ich bleibe zu Hause, ___ ich krank bin.', 'weil', 'denn', 'aber', 'oder'],
    ['B1', 'Wenn ich mehr Zeit ___, würde ich mehr reisen.', 'hätte', 'habe', 'hatte', 'haben'],
    ['B1', 'Das ist der Mann, ___ ich gestern geholfen habe.', 'dem', 'den', 'der', 'dessen'],
    ['B1', 'Ich freue mich ___ das Wochenende.', 'auf', 'über', 'für', 'an'],
    ['B2', 'Wenn du mir Bescheid gesagt hättest, ___ ich dir geholfen.', 'hätte', 'würde', 'habe', 'wäre'],
    ['B2', '___ des schlechten Wetters sind wir spazieren gegangen.', 'Trotz', 'Wegen', 'Obwohl', 'Während'],
    ['B2', 'Das Haus ___ letztes Jahr renoviert.', 'wurde', 'wird', 'hat', 'war'],
  ]),
  'pt-BR': build([
    ['A1', 'Eu ___ brasileiro.', 'sou', 'é', 'somos', 'são'],
    ['A1', 'Ela ___ em Curitiba.', 'mora', 'moro', 'moram', 'moramos'],
    ['A1', 'Eu gosto ___ café.', 'de', 'do que', 'a', 'em'],
    ['A2', 'Ontem a gente ___ ao cinema.', 'foi', 'vai', 'fomos', 'ia'],
    ['A2', 'Quando eu era criança, ___ muito na rua.', 'brincava', 'brinquei', 'brinco', 'brincarei'],
    ['A2', 'Amanhã eu ___ trabalhar cedo.', 'vou', 'fui', 'ia', 'vá'],
    ['B1', 'Se eu ___ tempo, viajaria mais.', 'tivesse', 'tenho', 'teria', 'tiver'],
    ['B1', 'Espero que você ___ amanhã.', 'venha', 'vem', 'virá', 'veio'],
    ['B1', 'Quando eu ___ em casa, te ligo.', 'chegar', 'chego', 'chegasse', 'chegarei'],
    ['B2', 'Se você tivesse me avisado, eu ___ ajudado.', 'teria', 'tinha', 'tivesse', 'terei'],
    ['B2', '___ estivesse chovendo, saímos mesmo assim.', 'Embora', 'Porque', 'Portanto', 'Como'],
    ['B2', 'O relatório ___ entregue ontem pela equipe.', 'foi', 'tinha', 'era sido', 'esteve'],
  ]),
  en: build([
    ['A1', 'She ___ a teacher.', 'is', 'are', 'am', 'be'],
    ['A1', 'I ___ coffee every morning.', 'drink', 'drinks', 'drinking', 'am drink'],
    ['A1', '___ you like pizza?', 'Do', 'Does', 'Are', 'Is'],
    ['A2', 'We ___ to the cinema yesterday.', 'went', 'go', 'gone', 'were go'],
    ['A2', 'She is ___ than her brother.', 'taller', 'more tall', 'tallest', 'tall'],
    ['A2', 'I ___ never been to Japan.', 'have', 'has', 'am', 'did'],
    ['B1', 'If I had more time, I ___ travel more.', 'would', 'will', 'did', 'had'],
    ['B1', 'I ___ here since 2020.', 'have lived', 'live', 'am living', 'lived'],
    ['B1', 'The film ___ we saw last night was great.', 'that', 'who', 'what', 'whose'],
    ['B2', 'If you had told me, I ___ you.', 'would have helped', 'would help', 'had helped', 'will help'],
    ['B2', '___ it was raining, we went out anyway.', 'Although', 'Despite', 'Because', 'However'],
    ['B2', 'The report ___ by the time the manager arrived.', 'had been finished', 'has finished', 'was finishing', 'had finish'],
  ]),
  'es-AR': build([
    ['A1', 'Yo ___ de Brasil.', 'soy', 'es', 'sos', 'somos'],
    ['A1', 'Ella ___ en Buenos Aires.', 'vive', 'vivo', 'viven', 'vivís'],
    ['A1', 'Me ___ el café.', 'gusta', 'gusto', 'gustan', 'gustás'],
    ['A2', 'Ayer ___ al cine con mis amigos.', 'fui', 'voy', 'iba', 'iré'],
    ['A2', 'Cuando era chico, ___ mucho al fútbol.', 'jugaba', 'jugué', 'juego', 'jugaré'],
    ['A2', '¿Viste las llaves? Sí, ___ dejé en la mesa.', 'las', 'los', 'la', 'les'],
    ['B1', 'Si tuviera tiempo, ___ más.', 'viajaría', 'viajo', 'viajaba', 'viajaré'],
    ['B1', 'Espero que ___ mañana.', 'vengas', 'venís', 'vendrás', 'viniste'],
    ['B1', 'Cuando ___ a casa, te llamo.', 'llegue', 'llego', 'llegaré', 'llegaba'],
    ['B2', 'Si me hubieras avisado, te ___.', 'habría ayudado', 'ayudaría', 'hubiera ayudo', 'ayudaba'],
    ['B2', '___ llovía, salimos igual.', 'Aunque', 'Porque', 'Entonces', 'Como'],
    ['B2', 'El informe ___ entregado ayer por el equipo.', 'fue', 'estuvo', 'ha', 'era sido'],
  ]),
}

export const placementQuestions = (languageId: LanguageId): readonly PlacementQuestion[] => QUESTIONS[languageId]

/** Nivel por el que conviene empezar, según las respuestas dadas (true = correcta), en el orden de las preguntas. */
export function placementResult(answers: readonly boolean[]): PlacementLevel {
  for (let index = 0; index < PLACEMENT_LEVELS.length; index++) {
    const block = answers.slice(index * PER_LEVEL, (index + 1) * PER_LEVEL)
    if (block.length < PER_LEVEL || block.filter(Boolean).length < 2) return PLACEMENT_LEVELS[index]
  }
  return 'B2'
}
/** El test termina cuando se responde todo o cuando un nivel completo queda sin aprobar. */
export function placementFinished(answers: readonly boolean[]): boolean {
  if (answers.length >= PLACEMENT_LEVELS.length * PER_LEVEL) return true
  if (answers.length % PER_LEVEL !== 0 || answers.length === 0) return false
  return answers.slice(-PER_LEVEL).filter(Boolean).length < 2
}
