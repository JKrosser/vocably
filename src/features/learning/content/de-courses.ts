import type { StudyLevel } from '../../languages/types.ts'
import type { ChoiceExercise, FillExercise, LearningCourse, LearningLesson, OrderExercise } from './types.ts'

/** Cursos de alemán (de-DE) para hispanohablantes rioplatenses, de A1 a B2. */

const references = Object.freeze([
  { label: 'Duden – Wörterbuch und Grammatik', url: 'https://www.duden.de/' },
  { label: 'DWDS – Digitales Wörterbuch der deutschen Sprache', url: 'https://www.dwds.de/' },
])

const choice = (id: string, prompt: string, options: readonly string[], correct: number, explanation: string): ChoiceExercise => Object.freeze({
  id, type: 'choice', points: 1, prompt, explanation,
  options: Object.freeze(options.map((label, index) => ({ id: 'abcd'[index]!, label }))), correctOptionId: 'abcd'[correct]!,
})
const fill = (id: string, prompt: string, acceptedAnswers: readonly string[], explanation: string): FillExercise => Object.freeze({
  id, type: 'fill', points: 1, prompt, explanation, acceptedAnswers: Object.freeze([...acceptedAnswers]),
})
/** Las piezas se presentan desordenadas de forma fija (invertidas y con pares intercambiados). */
const order = (id: string, prompt: string, expectedOrder: readonly string[], explanation: string): OrderExercise => {
  const items = [...expectedOrder].reverse()
  for (let index = 0; index + 1 < items.length; index += 2) [items[index], items[index + 1]] = [items[index + 1]!, items[index]!]
  return Object.freeze({ id, type: 'order', points: 1, prompt, explanation, items: Object.freeze(items), expectedOrder: Object.freeze([...expectedOrder]) })
}

type LessonInput = Omit<LearningLesson, 'languageId' | 'variantId' | 'level' | 'references'>
const lesson = (level: StudyLevel, input: LessonInput): LearningLesson => Object.freeze({ ...input, languageId: 'de', variantId: 'de-DE', level, references })

// ───────────────────────────── A1 ─────────────────────────────
const a1: LearningLesson[] = [
  lesson('A1', {
    id: 'de-a1-artikel', unitId: 'de-a1-basis', unitTitle: 'Las bases', title: 'Género y artículos: der, die, das',
    objectives: ['Usar der, die y das con el sustantivo.', 'Usar ein y eine, y formar el plural con «die».'],
    introduction: 'En alemán hay tres géneros y el género de una palabra casi nunca coincide con el del español: conviene aprender cada sustantivo con su artículo.',
    explanation: 'Masculino: der Tisch, ein Tisch. Femenino: die Lampe, eine Lampe. Neutro: das Buch, ein Buch. En plural el artículo siempre es «die», sea cual sea el género: die Tische, die Lampen, die Bücher. Algunas terminaciones ayudan: -ung, -heit, -keit, -schaft, -ion son femeninas (die Zeitung, die Freiheit); -chen y -lein son neutras (das Mädchen); los días, meses y estaciones son masculinos (der Montag, der Sommer). Además, todos los sustantivos se escriben con mayúscula.',
    examples: [{ text: 'Der Hund, die Katze und das Pferd.', note: 'Tres géneros, tres artículos.' }, { text: 'Das Mädchen liest eine Zeitung.', note: '-chen es neutro; -ung es femenino.' }, { text: 'Die Kinder spielen im Garten.', note: 'Plural: siempre «die».' }],
    exercises: [
      choice('ar-1', '¿Qué artículo lleva «Zeitung» (diario)?', ['der', 'die', 'das'], 1, 'Las palabras en -ung son femeninas: die Zeitung.'),
      choice('ar-2', '¿Cuál es correcto?', ['der Mädchen', 'die Mädchen', 'das Mädchen'], 2, 'Las palabras en -chen son neutras: das Mädchen (aunque signifique «chica»).'),
      fill('ar-3', 'Completá con el artículo definido: «___ Bücher liegen auf dem Tisch.»', ['die'], 'En plural el artículo es siempre «die».'),
      fill('ar-4', 'Completá con ein o eine: «Ich habe ___ Schwester.»', ['eine'], '«Schwester» es femenino: eine Schwester.'),
      order('ar-5', 'Ordená la frase.', ['Das', 'Kind', 'hat', 'einen', 'Hund.'], '«Das Kind hat einen Hund.»: «Kind» es neutro; «Hund», masculino en acusativo (einen).'),
    ],
  }),
  lesson('A1', {
    id: 'de-a1-satzbau', unitId: 'de-a1-basis', unitTitle: 'Las bases', title: 'El verbo en segunda posición y las preguntas',
    objectives: ['Ubicar el verbo conjugado en segundo lugar.', 'Formar preguntas con W-Wörter y preguntas de sí o no.'],
    introduction: 'La regla más importante del orden alemán: en la oración principal el verbo conjugado ocupa siempre el segundo lugar.',
    explanation: 'El primer lugar puede ocuparlo el sujeto u otra cosa (un adverbio, un complemento), pero el verbo sigue en segundo lugar y el sujeto pasa detrás: «Ich lerne heute Deutsch» → «Heute lerne ich Deutsch». Preguntas con W-Wort (wer, was, wo, wann, wie, warum, woher, wohin): la palabra interrogativa va primero y el verbo segundo: «Wo wohnst du?». Preguntas de sí o no: el verbo va primero: «Wohnst du in Berlin?». Para negar se usa «nicht» (verbos, adjetivos) o «kein» (sustantivos sin artículo definido).',
    examples: [{ text: 'Morgen fahre ich nach München.', note: 'Adverbio primero, verbo segundo, sujeto después.' }, { text: 'Woher kommst du?', note: 'W-Frage: verbo en segunda posición.' }, { text: 'Hast du Zeit? – Nein, ich habe keine Zeit.', note: 'Pregunta de sí o no y negación con «kein».' }],
    exercises: [
      choice('sb-1', '¿Cuál es correcta?', ['Heute ich arbeite nicht.', 'Heute arbeite ich nicht.', 'Heute arbeite nicht ich.'], 1, 'El verbo va en segunda posición; el sujeto, después.'),
      choice('sb-2', 'Pregunta de sí o no: «¿Hablás alemán?»', ['Du sprichst Deutsch?', 'Sprichst du Deutsch?', 'Sprichst Deutsch du?'], 1, 'En las preguntas de sí o no el verbo va primero.'),
      fill('sb-3', 'Completá con la palabra interrogativa: «___ wohnst du? – In Hamburg.»', ['wo'], '«Wo» pregunta por el lugar.'),
      fill('sb-4', 'Negá con nicht o kein: «Ich habe ___ Auto.»', ['kein'], 'Sustantivo con «ein»/sin artículo → «kein»: kein Auto.'),
      order('sb-5', 'Ordená la frase.', ['Am', 'Wochenende', 'besuche', 'ich', 'meine', 'Eltern.'], 'Complemento de tiempo primero, verbo segundo, sujeto tercero.'),
    ],
  }),
  lesson('A1', {
    id: 'de-a1-praesens', unitId: 'de-a1-verben', unitTitle: 'Primeros verbos', title: 'Präsens: regulares, sein, haben y cambio de vocal',
    objectives: ['Conjugar verbos regulares en presente.', 'Conjugar sein, haben y los verbos que cambian la vocal.'],
    introduction: 'El presente alemán tiene terminaciones muy regulares; la dificultad está en unos pocos verbos que cambian la vocal con du y er/sie/es.',
    explanation: 'Regulares (lernen): lerne, lernst, lernt, lernen, lernt, lernen. Si la raíz termina en -t o -d se agrega -e-: du arbeitest, er findet. Sein: bin, bist, ist, sind, seid, sind. Haben: habe, hast, hat, haben, habt, haben. Algunos verbos fuertes cambian la vocal solo con du y er/sie/es: e→i (sprechen: du sprichst, er spricht; essen: du isst), e→ie (lesen: du liest, sehen: er sieht), a→ä (fahren: du fährst, schlafen: er schläft).',
    examples: [{ text: 'Ich arbeite in Berlin, und du arbeitest in Hamburg.', note: 'Raíz en -t: se agrega -e-.' }, { text: 'Er spricht drei Sprachen.', note: 'sprechen: e → i.' }, { text: 'Fährst du morgen nach Köln?', note: 'fahren: a → ä.' }],
    exercises: [
      choice('pr-1', '«Wir ___ aus Argentinien.» (sein)', ['sind', 'seid', 'ist'], 0, 'sein con «wir»: «sind».'),
      choice('pr-2', '«Was ___ du am Abend?» (essen)', ['esst', 'isst', 'esse'], 1, 'essen cambia la vocal: du isst.'),
      fill('pr-3', 'Completá con «lesen»: «Sie ___ gern Romane.» (ella)', ['liest'], 'lesen: e → ie con er/sie/es: sie liest.'),
      fill('pr-4', 'Completá con «arbeiten»: «Er ___ bei einer Bank.»', ['arbeitet'], 'Raíz en -t: er arbeitet.'),
      order('pr-5', 'Ordená la frase.', ['Du', 'fährst', 'zu', 'schnell!'], 'fahren: du fährst.'),
    ],
  }),
  lesson('A1', {
    id: 'de-a1-akkusativ', unitId: 'de-a1-verben', unitTitle: 'Primeros verbos', title: 'El acusativo: den, einen, mich',
    objectives: ['Reconocer el complemento directo.', 'Cambiar der → den y ein → einen en masculino.'],
    introduction: 'Los casos son la gran novedad del alemán. El primero que aparece es el acusativo, el del complemento directo.',
    explanation: 'En acusativo solo cambia el masculino: der → den, ein → einen, kein → keinen, mein → meinen. Femenino, neutro y plural quedan igual (die, das, eine, ein). Lo piden muchos verbos (haben, brauchen, sehen, kaufen, suchen, essen, trinken) y la expresión «es gibt» (hay): «Es gibt einen Park». Pronombres: mich, dich, ihn, sie, es, uns, euch, sie/Sie.',
    examples: [{ text: 'Ich brauche einen Kaffee.', note: 'Masculino en acusativo: einen.' }, { text: 'Siehst du den Mann dort?', note: 'der Mann → den Mann.' }, { text: 'Ich kenne ihn nicht.', note: 'Pronombre masculino en acusativo: ihn.' }],
    exercises: [
      choice('ak-1', '«Ich kaufe ___ Tisch.» (der Tisch)', ['der', 'den', 'dem'], 1, 'Complemento directo masculino: den Tisch.'),
      choice('ak-2', '«Hast du ___ Bruder?»', ['ein', 'einen', 'eine'], 1, '«Bruder» es masculino: einen Bruder.'),
      fill('ak-3', 'Completá: «In der Stadt gibt es ___ Bahnhof.» (ein)', ['einen'], '«Es gibt» pide acusativo: einen Bahnhof.'),
      fill('ak-4', 'Completá con el pronombre: «Der Film? Ich finde ___ langweilig.»', ['ihn'], '«Der Film» → ihn.'),
      order('ak-5', 'Ordená la frase.', ['Wir', 'suchen', 'eine', 'Wohnung.'], 'Femenino: «eine» no cambia en acusativo.'),
    ],
  }),
]

// ───────────────────────────── A2 ─────────────────────────────
const a2: LearningLesson[] = [
  lesson('A2', {
    id: 'de-a2-perfekt', unitId: 'de-a2-vergangenheit', unitTitle: 'Contar el pasado', title: 'Perfekt: haben o sein + participio',
    objectives: ['Formar el participio de verbos regulares e irregulares.', 'Elegir entre haben y sein.'],
    introduction: 'El Perfekt es el pasado de la conversación: «Ich habe gegessen» sirve tanto para «comí» como para «he comido».',
    explanation: 'Se forma con haben o sein conjugado en segunda posición y el participio al final de la oración. Participio regular: ge- + raíz + -t (machen → gemacht, arbeiten → gearbeitet). Irregular: ge- + raíz (a veces con otra vocal) + -en (sehen → gesehen, trinken → getrunken, schreiben → geschrieben). Sin ge-: verbos en -ieren (studiert) y con prefijo inseparable be-, ver-, er-, ent-, zer- (bezahlt, verstanden). Con «sein»: verbos de movimiento o cambio de estado (gehen, fahren, kommen, fliegen, aufstehen) y además sein, bleiben y werden.',
    examples: [{ text: 'Ich habe gestern lange gearbeitet.', note: 'haben + participio regular al final.' }, { text: 'Wir sind nach Rom geflogen.', note: 'Movimiento: sein.' }, { text: 'Hast du das verstanden?', note: 'Prefijo ver-: sin ge-.' }],
    exercises: [
      choice('pf-1', '«Letzten Sommer ___ wir nach Spanien gefahren.»', ['haben', 'sind', 'hatten'], 1, 'fahren es un verbo de movimiento: sein.'),
      choice('pf-2', 'Participio de «bezahlen»:', ['gebezahlt', 'bezahlt', 'bezahlen'], 1, 'Prefijo inseparable be-: sin ge-: bezahlt.'),
      fill('pf-3', 'Completá con el participio de «trinken»: «Ich habe einen Tee ___.»', ['getrunken'], 'trinken → getrunken.'),
      fill('pf-4', 'Completá con haben o sein: «Er ___ zu Hause geblieben.»', ['ist'], 'bleiben forma el Perfekt con sein.'),
      order('pf-5', 'Ordená la frase.', ['Ich', 'habe', 'gestern', 'einen', 'Film', 'gesehen.'], 'Auxiliar en segunda posición, participio al final.'),
    ],
  }),
  lesson('A2', {
    id: 'de-a2-dativ', unitId: 'de-a2-vergangenheit', unitTitle: 'Contar el pasado', title: 'El dativo: dem, der, den…n',
    objectives: ['Declinar artículos y pronombres en dativo.', 'Usar las preposiciones que siempre piden dativo.'],
    introduction: 'El dativo es el caso del complemento indirecto («a quién») y de muchas preposiciones muy frecuentes.',
    explanation: 'Artículos: der → dem, das → dem, die → der, plural die → den (+ -n en el sustantivo: den Kindern). Indefinidos: einem, einer, einem. Pronombres: mir, dir, ihm, ihr, uns, euch, ihnen/Ihnen. Preposiciones que siempre llevan dativo: aus, bei, mit, nach, seit, von, zu (y gegenüber). Contracciones: zu dem = zum, zu der = zur, bei dem = beim, von dem = vom. Verbos con dativo: helfen, danken, gefallen, gehören, schmecken.',
    examples: [{ text: 'Ich fahre mit dem Bus zur Arbeit.', note: 'mit + dem; zu + der = zur.' }, { text: 'Das Buch gehört meiner Schwester.', note: 'gehören pide dativo.' }, { text: 'Kannst du mir helfen?', note: 'helfen + dativo: mir.' }],
    exercises: [
      choice('dt-1', '«Ich wohne bei ___ Eltern.»', ['meine', 'meinen', 'meiner'], 1, 'bei + dativo plural: meinen Eltern.'),
      choice('dt-2', '«Der Kuchen schmeckt ___ sehr.» (a mí)', ['mich', 'mir', 'mein'], 1, 'schmecken pide dativo: mir.'),
      fill('dt-3', 'Completá: «Ich gehe ___ Arzt.» (zu + der Arzt)', ['zum'], 'zu + dem = zum.'),
      fill('dt-4', 'Completá con el artículo: «Seit ___ Woche lerne ich Deutsch.» (eine Woche)', ['einer'], 'seit + dativo femenino: einer Woche.'),
      order('dt-5', 'Ordená la frase.', ['Ich', 'gebe', 'dem', 'Kind', 'ein', 'Geschenk.'], 'Dativo (a quién) antes del acusativo (qué).'),
    ],
  }),
  lesson('A2', {
    id: 'de-a2-modalverben', unitId: 'de-a2-saetze', unitTitle: 'Oraciones más largas', title: 'Verbos modales: können, müssen, wollen…',
    objectives: ['Conjugar los verbos modales.', 'Poner el infinitivo al final de la oración.'],
    introduction: 'Los modales funcionan como en español («puedo venir»), pero el infinitivo se va al final de la oración.',
    explanation: 'können (poder, saber hacer), müssen (tener que), wollen (querer), dürfen (tener permiso), sollen (deber, según otro), mögen (gustar) y möchte (quisiera). Con ich y er/sie/es no llevan terminación y suelen cambiar la vocal: ich kann, er kann; ich muss, er muss; ich will; ich darf. El modal va en segunda posición y el infinitivo al final: «Ich kann heute nicht kommen». Ojo: «nicht müssen» significa «no hace falta»; la prohibición es «nicht dürfen».',
    examples: [{ text: 'Ich möchte einen Tisch reservieren.', note: '«möchte» para pedir con cortesía.' }, { text: 'Hier darf man nicht rauchen.', note: 'Prohibición: nicht dürfen.' }, { text: 'Du musst morgen nicht arbeiten.', note: 'No hace falta que trabajes.' }],
    exercises: [
      choice('mv-1', '«Er ___ sehr gut kochen.» (können)', ['kannt', 'kann', 'könnt'], 1, 'Con er/sie/es el modal no lleva terminación: er kann.'),
      choice('mv-2', 'Cartel: «Acá no se puede estacionar.»', ['Hier muss man nicht parken.', 'Hier darf man nicht parken.', 'Hier will man nicht parken.'], 1, 'La prohibición se expresa con «nicht dürfen».'),
      fill('mv-3', 'Completá con «müssen»: «Ich ___ heute früh aufstehen.»', ['muss'], 'ich muss.'),
      fill('mv-4', 'Completá con «wollen»: «Wir ___ im Sommer nach Italien fahren.»', ['wollen'], 'wir wollen.'),
      order('mv-5', 'Ordená la frase.', ['Kannst', 'du', 'mir', 'morgen', 'helfen?'], 'Pregunta: modal primero, infinitivo al final.'),
    ],
  }),
  lesson('A2', {
    id: 'de-a2-nebensatz', unitId: 'de-a2-saetze', unitTitle: 'Oraciones más largas', title: 'Subordinadas: weil, dass, wenn',
    objectives: ['Mandar el verbo conjugado al final de la subordinada.', 'Poner la coma antes de la subordinada.'],
    introduction: 'Después de weil, dass, wenn, ob, obwohl el verbo conjugado salta al final. Es el error más típico de quien viene del español.',
    explanation: 'Principal: «Ich bleibe zu Hause.» Subordinada: «…, weil ich krank bin.» El verbo conjugado (bin) va al final; si hay dos verbos, el conjugado va último: «…, weil ich arbeiten muss», «…, dass er gekommen ist». Siempre hay coma entre principal y subordinada. Si la subordinada va primero, ocupa el primer lugar y la principal empieza con el verbo: «Wenn ich Zeit habe, komme ich.» «Denn» también significa «porque», pero no cambia el orden: «…, denn ich bin krank».',
    examples: [{ text: 'Ich lerne Deutsch, weil ich in Berlin arbeite.', note: 'weil → verbo al final.' }, { text: 'Ich glaube, dass sie heute kommt.', note: 'dass → verbo al final.' }, { text: 'Wenn es regnet, bleiben wir zu Hause.', note: 'Subordinada primero: la principal empieza con el verbo.' }],
    exercises: [
      choice('ns-1', '¿Cuál es correcta?', ['…, weil ich bin müde.', '…, weil ich müde bin.', '…, weil bin ich müde.'], 1, 'Después de «weil» el verbo va al final.'),
      choice('ns-2', '«Wenn ich Zeit habe, ___»', ['ich komme mit.', 'komme ich mit.', 'mit ich komme.'], 1, 'La subordinada ocupa el primer lugar: después viene el verbo.'),
      fill('ns-3', 'Completá con weil o denn: «Ich komme nicht, ___ ich krank bin.»', ['weil'], 'El verbo está al final, así que es «weil».'),
      fill('ns-4', 'Completá: «Ich weiß nicht, ___ er heute kommt.» (si)', ['ob'], '«Ob» = «si» en preguntas indirectas.'),
      order('ns-5', 'Ordená la subordinada.', ['…,', 'dass', 'du', 'morgen', 'kommen', 'kannst.'], 'Infinitivo y, al final, el modal conjugado.'),
    ],
  }),
]

// ───────────────────────────── B1 ─────────────────────────────
const b1: LearningLesson[] = [
  lesson('B1', {
    id: 'de-b1-wechselpraep', unitId: 'de-b1-kasus', unitTitle: 'Casos con precisión', title: 'Preposiciones de doble caso: wo? / wohin?',
    objectives: ['Elegir dativo o acusativo con in, an, auf, über, unter, vor, hinter, neben, zwischen.', 'Distinguir stehen/stellen, liegen/legen, hängen.'],
    introduction: 'Nueve preposiciones de lugar piden dativo o acusativo según la pregunta: ¿dónde está? o ¿hacia dónde va?',
    explanation: '«Wo?» (lugar, sin movimiento hacia un destino) → dativo: «Das Buch liegt auf dem Tisch». «Wohin?» (dirección, cambio de lugar) → acusativo: «Ich lege das Buch auf den Tisch». Pares de verbos: stehen (estar parado, dativo) / stellen (poner de pie, acusativo); liegen / legen; sitzen / setzen; hängen sirve para los dos. Contracciones: in dem = im, in das = ins, an dem = am, an das = ans.',
    examples: [{ text: 'Wir gehen ins Kino. – Wir sind im Kino.', note: 'wohin → ins (acusativo); wo → im (dativo).' }, { text: 'Ich stelle die Flasche in den Kühlschrank.', note: 'Movimiento: acusativo.' }, { text: 'Das Bild hängt an der Wand.', note: 'Lugar: dativo.' }],
    exercises: [
      choice('wp-1', '«Die Katze schläft unter ___ Bett.»', ['das', 'dem', 'den'], 1, '¿Dónde? → dativo: unter dem Bett.'),
      choice('wp-2', '«Ich hänge die Lampe über ___ Tisch.»', ['dem', 'den', 'der'], 1, '¿Hacia dónde? → acusativo masculino: den Tisch.'),
      fill('wp-3', 'Completá con im o ins: «Morgen gehen wir ___ Museum.»', ['ins'], 'Dirección: in das = ins.'),
      fill('wp-4', 'Completá con liegt o legt: «Das Handy ___ auf dem Sofa.»', ['liegt'], 'Estado, con dativo: liegen.'),
      order('wp-5', 'Ordená la frase.', ['Ich', 'setze', 'mich', 'auf', 'den', 'Stuhl.'], 'setzen = movimiento → acusativo: auf den Stuhl.'),
    ],
  }),
  lesson('B1', {
    id: 'de-b1-adjektive', unitId: 'de-b1-kasus', unitTitle: 'Casos con precisión', title: 'Declinación del adjetivo',
    objectives: ['Agregar la terminación correcta al adjetivo delante del sustantivo.', 'Reconocer los tres modelos: tras der, tras ein y sin artículo.'],
    introduction: 'Delante del sustantivo, el adjetivo lleva una terminación que depende del artículo, el género y el caso.',
    explanation: 'Tras der/die/das (el artículo ya muestra el caso): -e en nominativo singular y en acusativo femenino y neutro (der neue Job, die neue Wohnung); en todos los demás casos, -en (den neuen Job, mit dem neuen Auto, die neuen Schuhe). Tras ein/kein/mein: el adjetivo muestra lo que el artículo no muestra: ein neuer Job (m.), ein neues Auto (n.), eine neue Wohnung (f.); en dativo, -en (mit einem neuen Auto). Sin artículo, el adjetivo toma la terminación del artículo: kalter Kaffee, frisches Brot, mit heißem Wasser.',
    examples: [{ text: 'Ich habe einen neuen Laptop.', note: 'Acusativo masculino: -en.' }, { text: 'Das ist ein schönes Haus.', note: 'Neutro tras «ein»: -es.' }, { text: 'Ich trinke gern kalten Tee.', note: 'Sin artículo, acusativo masculino: -en.' }],
    exercises: [
      choice('ad-1', '«Das ist ein ___ Film.»', ['gute', 'guter', 'gutes'], 1, 'Masculino nominativo tras «ein»: guter.'),
      choice('ad-2', '«Ich wohne in einer ___ Stadt.»', ['kleine', 'kleinen', 'kleiner'], 1, 'Dativo tras «einer»: -en.'),
      fill('ad-3', 'Completá: «Der ___ Kollege ist sehr nett.» (neu)', ['neue'], 'Nominativo singular tras «der»: -e.'),
      fill('ad-4', 'Completá: «Ich kaufe ___ Brot.» (frisch, sin artículo)', ['frisches'], 'Neutro sin artículo: frisches Brot.'),
      order('ad-5', 'Ordená la frase.', ['Sie', 'trägt', 'ein', 'rotes', 'Kleid.'], 'Neutro acusativo tras «ein»: rotes.'),
    ],
  }),
  lesson('B1', {
    id: 'de-b1-praeteritum', unitId: 'de-b1-erzaehlen', unitTitle: 'Narrar', title: 'Präteritum y Plusquamperfekt',
    objectives: ['Usar el Präteritum de sein, haben, los modales y los verbos más comunes.', 'Expresar anterioridad con el Plusquamperfekt y elegir entre als y wenn.'],
    introduction: 'El Präteritum es el pasado de los textos escritos y de los relatos; al hablar se usa sobre todo con sein, haben y los modales.',
    explanation: 'Regulares: raíz + -te (machte, arbeitete). Irregulares: cambian la raíz y no llevan terminación en ich y er (ging, kam, sah, fuhr, las). Mixtos: brachte, dachte, wusste, kannte. Sein: war; haben: hatte; modales: konnte, musste, wollte, durfte, sollte, mochte. Plusquamperfekt: hatte/war + participio, para lo que pasó antes de otro pasado: «Als ich ankam, war der Zug schon abgefahren». «Als» para una vez en el pasado; «wenn» para lo que se repetía («jedes Mal, wenn…») o para el presente y el futuro.',
    examples: [{ text: 'Als Kind wohnte ich in Rosario.', note: 'Relato: Präteritum; «als» para una etapa única.' }, { text: 'Ich konnte nicht kommen, weil ich krank war.', note: 'Modales y sein: Präteritum también al hablar.' }, { text: 'Nachdem wir gegessen hatten, gingen wir spazieren.', note: 'Plusquamperfekt para lo anterior.' }],
    exercises: [
      choice('pt-1', '«Gestern ___ ich keine Zeit.» (haben)', ['habe', 'hatte', 'hätte'], 1, 'Präteritum de haben: hatte.'),
      choice('pt-2', '«___ ich klein war, spielte ich Fußball.»', ['Wenn', 'Als', 'Ob'], 1, 'Una etapa única del pasado: als.'),
      fill('pt-3', 'Completá con el Präteritum de «gehen»: «Wir ___ früh nach Hause.»', ['gingen'], 'gehen → ging, wir gingen.'),
      fill('pt-4', 'Plusquamperfekt: «Ich war müde, weil ich schlecht geschlafen ___.»', ['hatte'], 'hatte + participio: anterior al otro pasado.'),
      order('pt-5', 'Ordená la frase.', ['Er', 'konnte', 'den', 'Brief', 'nicht', 'lesen.'], 'Modal en Präteritum + infinitivo al final.'),
    ],
  }),
  lesson('B1', {
    id: 'de-b1-konjunktiv2', unitId: 'de-b1-erzaehlen', unitTitle: 'Narrar', title: 'Konjunktiv II: würde, hätte, wäre',
    objectives: ['Pedir con cortesía y dar consejos.', 'Expresar deseos y condiciones irreales con «wenn».'],
    introduction: 'Equivale al condicional y al subjuntivo imperfecto del español: «tendría», «si tuviera».',
    explanation: 'La mayoría de los verbos usa würde + infinitivo: «Ich würde gern reisen». Sein, haben y los modales tienen forma propia: wäre, hätte, könnte, müsste, dürfte, sollte, wollte; y también wüsste. Usos: cortesía («Könnten Sie mir helfen?», «Ich hätte gern einen Kaffee»), consejos («Du solltest mehr schlafen»), deseos («Ich wäre gern am Meer») y condiciones irreales: «Wenn ich Zeit hätte, würde ich mitkommen». En el pasado: hätte/wäre + participio: «Wenn ich das gewusst hätte, …».',
    examples: [{ text: 'Könntest du das Fenster schließen?', note: 'Pedido amable.' }, { text: 'An deiner Stelle würde ich das nicht machen.', note: 'Consejo con würde.' }, { text: 'Wenn ich reich wäre, würde ich weniger arbeiten.', note: 'Condición irreal.' }],
    exercises: [
      choice('k2-1', 'En un café, lo más cortés:', ['Ich will einen Tee.', 'Ich hätte gern einen Tee.', 'Ich habe einen Tee.'], 1, '«Ich hätte gern…» es la forma cortés de pedir.'),
      choice('k2-2', '«Wenn ich mehr Geld ___, würde ich reisen.»', ['habe', 'hätte', 'hatte'], 1, 'Condición irreal: Konjunktiv II de haben, hätte.'),
      fill('k2-3', 'Completá con «sollen»: «Du ___ zum Arzt gehen.» (consejo)', ['solltest'], 'Konjunktiv II de sollen: du solltest.'),
      fill('k2-4', 'Completá con «sein»: «Es ___ schön, wenn du kommst.»', ['wäre'], 'sein → wäre.'),
      order('k2-5', 'Ordená la frase.', ['Wenn', 'ich', 'Zeit', 'hätte,', 'würde', 'ich', 'mitkommen.'], 'Subordinada primero; la principal empieza con «würde».'),
    ],
  }),
]

// ───────────────────────────── B2 ─────────────────────────────
const b2: LearningLesson[] = [
  lesson('B2', {
    id: 'de-b2-passiv', unitId: 'de-b2-struktur', unitTitle: 'Estructuras avanzadas', title: 'La voz pasiva',
    objectives: ['Formar la pasiva con werden en todos los tiempos.', 'Usar la pasiva con modales y con «von».'],
    introduction: 'La pasiva alemana es mucho más frecuente que la española: aparece en noticias, instrucciones y textos formales.',
    explanation: 'Presente: werden + participio: «Das Haus wird renoviert». Präteritum: wurde + participio. Perfekt: ist + participio + worden (no «geworden»): «Das Haus ist renoviert worden». Con modales: modal + participio + werden: «Die Rechnung muss bezahlt werden». El agente va con «von» + dativo: «Der Brief wurde von meiner Chefin geschrieben». La pasiva de estado usa sein: «Die Tür ist geschlossen» (ya está cerrada).',
    examples: [{ text: 'In Deutschland wird viel Brot gegessen.', note: 'Pasiva en presente.' }, { text: 'Der Termin ist verschoben worden.', note: 'Perfekt: «worden».' }, { text: 'Das Formular muss bis Freitag abgegeben werden.', note: 'Con modal.' }],
    exercises: [
      choice('pa-1', '«Die Brücke ___ 1990 gebaut.»', ['wird', 'wurde', 'hat'], 1, 'Hecho pasado: Präteritum de werden, wurde.'),
      choice('pa-2', 'Perfekt pasivo: «Das Paket ist gestern geliefert ___.»', ['geworden', 'worden', 'werden'], 1, 'En la pasiva el participio de werden es «worden».'),
      fill('pa-3', 'Completá: «Hier ___ Deutsch gesprochen.» (presente)', ['wird'], 'Pasiva presente: wird + participio.'),
      fill('pa-4', 'Completá con modal + pasiva: «Der Text muss noch übersetzt ___.»', ['werden'], 'modal + participio + werden.'),
      order('pa-5', 'Ordená la frase.', ['Das', 'Museum', 'wird', 'morgen', 'eröffnet.'], 'werden en segunda posición, participio al final.'),
    ],
  }),
  lesson('B2', {
    id: 'de-b2-relativsaetze', unitId: 'de-b2-struktur', unitTitle: 'Estructuras avanzadas', title: 'Oraciones relativas',
    objectives: ['Elegir el pronombre relativo según el género y el caso.', 'Usar relativos con preposición y con «was» / «wo».'],
    introduction: 'Donde el español usa «que» para todo, el alemán elige el pronombre por el género (del sustantivo) y el caso (dentro de la relativa).',
    explanation: 'Los pronombres relativos son casi iguales al artículo: der, die, das, die (nominativo); den (acusativo masculino); dem, der, dem, denen (dativo); dessen, deren (genitivo). El género lo da el sustantivo; el caso, la función dentro de la relativa: «Der Mann, den ich kenne» (kennen + acusativo). Con preposición, la preposición va delante: «die Stadt, in der ich wohne». Tras alles, etwas, nichts o toda una oración se usa «was»; para lugares, también «wo». El verbo va al final y la relativa va entre comas.',
    examples: [{ text: 'Das ist die Kollegin, mit der ich arbeite.', note: 'mit + dativo femenino: der.' }, { text: 'Die Leute, denen ich geholfen habe, waren dankbar.', note: 'helfen + dativo plural: denen.' }, { text: 'Alles, was du sagst, ist richtig.', note: 'Tras «alles»: was.' }],
    exercises: [
      choice('rs-1', '«Der Film, ___ wir gesehen haben, war gut.»', ['der', 'den', 'dem'], 1, 'sehen + acusativo; «Film» masculino → den.'),
      choice('rs-2', '«Die Freunde, mit ___ ich reise, sind lustig.»', ['die', 'denen', 'deren'], 1, 'mit + dativo plural: denen.'),
      fill('rs-3', 'Completá: «Das ist das Haus, ___ mein Großvater gebaut hat.»', ['das'], 'Neutro, acusativo: das.'),
      fill('rs-4', 'Completá: «Es gibt nichts, ___ ich lieber mache.»', ['was'], 'Tras «nichts»: was.'),
      order('rs-5', 'Ordená la frase.', ['Die', 'Stadt,', 'in', 'der', 'ich', 'wohne,', 'ist', 'klein.'], 'Preposición + relativo; verbo al final de la relativa.'),
    ],
  }),
  lesson('B2', {
    id: 'de-b2-praepverben', unitId: 'de-b2-text', unitTitle: 'Textos con cohesión', title: 'Verbos con preposición: warten auf, sich freuen über',
    objectives: ['Aprender los verbos con su preposición y su caso.', 'Usar da- y wo- + preposición (darauf, worauf).'],
    introduction: 'Muchos verbos van con una preposición fija que no coincide con la del español: hay que aprenderlos como bloque.',
    explanation: 'Frecuentes: warten auf + Akk. (esperar), sich freuen auf + Akk. (algo futuro) y über + Akk. (algo presente), denken an + Akk. (pensar en), sich interessieren für + Akk., Angst haben vor + Dat., träumen von + Dat., teilnehmen an + Dat., sprechen mit/über. Para cosas, la preposición se combina con da- (respuesta) o wo- (pregunta): «Worauf wartest du? – Ich warte darauf.» Si la preposición empieza con vocal se agrega -r-: darüber, worüber. Para personas: «Auf wen wartest du? – Auf ihn.»',
    examples: [{ text: 'Ich freue mich auf den Urlaub.', note: 'Algo que viene: auf.' }, { text: 'Woran denkst du? – An meine Prüfung.', note: 'wo + r + an.' }, { text: 'Er interessiert sich sehr für Geschichte.', note: 'sich interessieren für.' }],
    exercises: [
      choice('pv-1', '«Ich warte ___ den Bus.»', ['für', 'auf', 'an'], 1, 'warten auf + acusativo.'),
      choice('pv-2', '«Wir freuen uns ___ das Geschenk.» (ya lo recibimos)', ['auf', 'über', 'für'], 1, 'Algo presente o pasado: sich freuen über.'),
      fill('pv-3', 'Completá: «___ interessierst du dich?» (¿por qué cosa?)', ['wofür'], 'interessieren für → wofür.'),
      fill('pv-4', 'Completá: «Hast du an den Termin gedacht? – Ja, ich habe ___ gedacht.»', ['daran'], 'denken an → daran.'),
      order('pv-5', 'Ordená la frase.', ['Sie', 'hat', 'Angst', 'vor', 'dem', 'Hund.'], 'Angst haben vor + dativo.'),
    ],
  }),
  lesson('B2', {
    id: 'de-b2-konnektoren', unitId: 'de-b2-text', unitTitle: 'Textos con cohesión', title: 'Conectores: trotzdem, deshalb, um…zu, je…desto',
    objectives: ['Distinguir conectores que cambian el orden de la oración.', 'Expresar finalidad con um…zu y damit, y proporción con je…desto.'],
    introduction: 'Los conectores no solo cambian el sentido: también deciden dónde va el verbo.',
    explanation: 'Conjunciones (no cambian el orden, posición 0): und, aber, oder, denn, sondern. Adverbios conectores (ocupan la posición 1, el verbo va inmediatamente después): deshalb, deswegen, trotzdem, außerdem, dann, sonst: «Es regnet, trotzdem gehe ich raus». Subordinantes (verbo al final): weil, obwohl, damit, bevor, nachdem, während. Finalidad: «um … zu + infinitivo» si el sujeto es el mismo («Ich lerne Deutsch, um in Berlin zu arbeiten») y «damit» si cambia. Proporción: «Je mehr ich übe, desto besser spreche ich».',
    examples: [{ text: 'Ich war müde, deshalb bin ich früh ins Bett gegangen.', note: 'deshalb ocupa el primer lugar: verbo después.' }, { text: 'Obwohl es spät war, haben wir weitergearbeitet.', note: 'obwohl: verbo al final.' }, { text: 'Je älter ich werde, desto ruhiger bin ich.', note: 'je + verbo al final; desto + verbo después.' }],
    exercises: [
      choice('kn-1', '«Es war kalt, ___ sind wir spazieren gegangen.»', ['obwohl', 'trotzdem', 'weil'], 1, 'El verbo va inmediatamente después: es un adverbio, trotzdem.'),
      choice('kn-2', '«Ich spare Geld, ___ ein Auto zu kaufen.»', ['damit', 'um', 'dass'], 1, 'Mismo sujeto + zu + infinitivo: um … zu.'),
      fill('kn-3', 'Completá: «Ich erkläre es dir noch einmal, ___ du es verstehst.» (para que)', ['damit'], 'Distinto sujeto: damit.'),
      fill('kn-4', 'Completá: «Je mehr du liest, ___ mehr lernst du.»', ['desto', 'umso'], 'je … desto (o umso).'),
      order('kn-5', 'Ordená la frase.', ['Ich', 'hatte', 'keine', 'Zeit,', 'deshalb', 'habe', 'ich', 'nicht', 'angerufen.'], 'deshalb + verbo + sujeto.'),
    ],
  }),
]

const course = (level: StudyLevel, title: string, description: string, lessons: LearningLesson[]): LearningCourse => Object.freeze({
  id: 'de-' + level.toLowerCase(), languageId: 'de', variantId: 'de-DE', level, title, description,
  unitIds: Object.freeze([...new Set(lessons.map((item) => item.unitId))]), lessons: Object.freeze(lessons),
})

export const germanCourses: readonly LearningCourse[] = Object.freeze([
  course('A1', 'Deutsch A1 · Primeros pasos', 'Género y artículos, verbo en segunda posición, presente y acusativo.', a1),
  course('A2', 'Deutsch A2 · Contar y conectar', 'Perfekt, dativo, verbos modales y subordinadas.', a2),
  course('B1', 'Deutsch B1 · Precisión', 'Preposiciones de doble caso, adjetivos, Präteritum y Konjunktiv II.', b1),
  course('B2', 'Deutsch B2 · Textos y registro', 'Pasiva, relativas, verbos con preposición y conectores.', b2),
])
