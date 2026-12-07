import type { StudyLevel } from '../../languages/types.ts'
import type { ChoiceExercise, FillExercise, LearningCourse, LearningLesson, OrderExercise } from './types.ts'

/** Cursos de italiano (it-IT) para hispanohablantes rioplatenses, de A1 a B2. */

const references = Object.freeze([
  { label: 'Treccani – Vocabolario e grammatica', url: 'https://www.treccani.it/' },
  { label: 'Accademia della Crusca – Consulenza linguistica', url: 'https://accademiadellacrusca.it/' },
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
const lesson = (level: StudyLevel, input: LessonInput): LearningLesson => Object.freeze({ ...input, languageId: 'it', variantId: 'it-IT', level, references })

// ───────────────────────────── A1 ─────────────────────────────
const a1: LearningLesson[] = [
  lesson('A1', {
    id: 'it-a1-articoli', unitId: 'it-a1-basi', unitTitle: 'Las bases', title: 'Los artículos: il, lo, la, l\', i, gli, le',
    objectives: ['Elegir el artículo definido según el género y el comienzo de la palabra.', 'Usar «lo» y «gli» delante de s + consonante, z, gn y ps.'],
    introduction: 'En italiano el artículo no depende solo del género: también cambia según cómo empieza la palabra que sigue.',
    explanation: 'Masculino singular: «il» delante de consonante (il libro), «lo» delante de s + consonante, z, gn, ps (lo studente, lo zaino) y «l\'» delante de vocal (l\'amico). Femenino singular: «la» (la casa) y «l\'» delante de vocal (l\'amica). En plural, el masculino es «i» (i libri) o «gli» delante de vocal y de los grupos especiales (gli amici, gli studenti); el femenino siempre es «le» (le case, le amiche).',
    examples: [{ text: 'Il treno, lo zaino, l\'albero.', note: 'Tres masculinos con tres artículos distintos.' }, { text: 'Gli studenti leggono le notizie.', note: '«Gli» por la s + consonante; «le» para el femenino plural.' }, { text: 'L\'amica di Giulia è simpatica.', note: 'Femenino delante de vocal: «l\'».' }],
    exercises: [
      choice('art-1', '¿Qué artículo va con «specchio» (espejo, masculino)?', ['il', 'lo', 'l\''], 1, '«Specchio» empieza con s + consonante, así que lleva «lo»: lo specchio.'),
      choice('art-2', '¿Cuál es el plural correcto de «l\'amico»?', ['i amici', 'gli amici', 'le amici'], 1, 'Masculino plural delante de vocal: «gli amici».'),
      fill('art-3', 'Completá con el artículo: «___ zio di Marco vive a Napoli.»', ['lo'], 'Delante de z se usa «lo»: lo zio.'),
      fill('art-4', 'Completá: «___ ragazze sono al mare.»', ['le'], 'El femenino plural siempre es «le».'),
      order('art-5', 'Ordená la frase.', ['Gli', 'studenti', 'aprono', 'i', 'libri.'], '«Gli studenti aprono i libri.»: «gli» por la s + consonante, «i» delante de consonante simple.'),
    ],
  }),
  lesson('A1', {
    id: 'it-a1-essere-avere', unitId: 'it-a1-basi', unitTitle: 'Las bases', title: 'Essere y avere',
    objectives: ['Conjugar «essere» y «avere» en presente.', 'Usar «avere» en expresiones donde el español usa «tener».'],
    introduction: 'Son los dos verbos más usados del italiano y además sirven de auxiliares para el pasado.',
    explanation: 'Essere: sono, sei, è, siamo, siete, sono. Avere: ho, hai, ha, abbiamo, avete, hanno. Ojo con la ortografía: «è» (es) lleva tilde y «e» (y) no; «ho», «hai», «ha», «hanno» llevan h, a diferencia de «o» (o), «a» (a) y «anno» (año). Como en español, se dice «ho fame», «ho sete», «ho 30 anni», «ho freddo».',
    examples: [{ text: 'Sono argentino e ho trent\'anni.', note: 'Nacionalidad con «essere», edad con «avere».' }, { text: 'Hanno fame: andiamo a mangiare?', note: '«Hanno» con h es el verbo; «anno» es «año».' }, { text: 'Marta è a casa.', note: '«È» con tilde: verbo essere.' }],
    exercises: [
      choice('ea-1', '«Noi ___ a Roma da una settimana.»', ['siamo', 'abbiamo', 'sono'], 0, 'Lugar donde se está: essere. Primera persona plural: «siamo».'),
      choice('ea-2', '¿Cuál está bien escrita?', ['Lui a fame.', 'Lui ha fame.', 'Lui è fame.'], 1, '«Avere fame» → «lui ha fame», con h.'),
      fill('ea-3', 'Completá: «Tu ___ freddo? Chiudo la finestra.»', ['hai'], 'Avere, segunda persona: «hai».'),
      fill('ea-4', 'Completá: «Il caffè ___ caldo.»', ['è'], 'Essere, tercera persona: «è», con tilde.'),
      order('ea-5', 'Ordená la frase.', ['Loro', 'hanno', 'due', 'figli.'], '«Loro hanno due figli.»: avere con h.'),
    ],
  }),
  lesson('A1', {
    id: 'it-a1-presente', unitId: 'it-a1-verbi', unitTitle: 'Primeros verbos', title: 'Presente de los verbos regulares',
    objectives: ['Conjugar verbos en -are, -ere e -ire.', 'Reconocer los verbos en -isc- (capire, finire, preferire).'],
    introduction: 'El presente italiano se parece mucho al español, pero tiene seis personas y algunas terminaciones propias.',
    explanation: '-are (parlare): parlo, parli, parla, parliamo, parlate, parlano. -ere (prendere): prendo, prendi, prende, prendiamo, prendete, prendono. -ire (dormire): dormo, dormi, dorme, dormiamo, dormite, dormono. Algunos verbos en -ire agregan -isc- en yo, tú, él y ellos: capisco, capisci, capisce, capiamo, capite, capiscono. En «cercare» y «pagare» se agrega h para mantener el sonido: cerchi, paghiamo.',
    examples: [{ text: 'Lavoro da casa e parlo tre lingue.', note: 'Primera persona: -o.' }, { text: 'Non capisco la domanda.', note: 'Verbo con -isc-.' }, { text: 'Paghiamo con la carta.', note: 'Se agrega h: paghiamo.' }],
    exercises: [
      choice('pr-1', '«Voi ___ (abitare) in centro?»', ['abitiamo', 'abitate', 'abitano'], 1, 'Voi → -ate: «abitate».'),
      choice('pr-2', '«Loro ___ (finire) alle sei.»', ['finono', 'finiscono', 'finiscano'], 1, 'Finire lleva -isc-: «finiscono».'),
      fill('pr-3', 'Completá con «cercare»: «Tu ___ casa a Milano?»', ['cerchi'], 'Se agrega h antes de i: «cerchi».'),
      fill('pr-4', 'Completá con «leggere»: «Io ___ il giornale ogni mattina.»', ['leggo'], 'Primera persona: «leggo».'),
      order('pr-5', 'Ordená la frase.', ['Noi', 'prendiamo', 'il', 'treno', 'alle', 'otto.'], '«Noi prendiamo il treno alle otto.»'),
    ],
  }),
  lesson('A1', {
    id: 'it-a1-preposizioni', unitId: 'it-a1-verbi', unitTitle: 'Primeros verbos', title: 'Preposiciones con artículo: del, al, nel, sul, dal',
    objectives: ['Unir di, a, da, in, su con el artículo.', 'Elegir la preposición para lugares y tiempos.'],
    introduction: 'En español solo existen «al» y «del»; en italiano casi todas las preposiciones se funden con el artículo.',
    explanation: 'di + il = del, a + il = al, da + il = dal, in + il = nel, su + il = sul. Lo mismo con los demás artículos: della, alla, nella, sulla; dei, ai, nei, sui; degli, agli, negli; delle, alle, nelle; dell\', all\', nell\'. «In» va con países y regiones sin artículo (in Italia, in Calabria) y «a» con ciudades (a Roma). Con una casa o persona se usa «da» (vado dal medico, da Marco).',
    examples: [{ text: 'Vado al mare con gli amici.', note: 'a + il = al.' }, { text: 'Il libro è sul tavolo, nella cucina.', note: 'su + il = sul; in + la = nella.' }, { text: 'Stasera ceniamo da Luca.', note: '«Da» + persona = en la casa de.' }],
    exercises: [
      choice('pa-1', '«Le chiavi sono ___ borsa.»', ['in la', 'nella', 'alla'], 1, 'in + la = nella.'),
      choice('pa-2', '«Abito ___ Cosenza, ___ Calabria.»', ['in / a', 'a / in', 'a / nella'], 1, 'Ciudad con «a», región con «in».'),
      fill('pa-3', 'Completá: «Questo è il telefono ___ (di + lo) studente.»', ['dello'], 'di + lo = dello.'),
      fill('pa-4', 'Completá: «Domani vado ___ (da + il) dentista.»', ['dal'], 'da + il = dal.'),
      order('pa-5', 'Ordená la frase.', ['Il', 'gatto', 'dorme', 'sul', 'divano.'], '«Il gatto dorme sul divano.»: su + il = sul.'),
    ],
  }),
]

// ───────────────────────────── A2 ─────────────────────────────
const a2: LearningLesson[] = [
  lesson('A2', {
    id: 'it-a2-passato-prossimo', unitId: 'it-a2-passato', unitTitle: 'Contar el pasado', title: 'Passato prossimo: ¿avere o essere?',
    objectives: ['Formar el passato prossimo con el auxiliar correcto.', 'Hacer concordar el participio con «essere».'],
    introduction: 'Es el pasado más usado en la conversación: equivale tanto a «comí» como a «he comido».',
    explanation: 'Se forma con el presente de «avere» o «essere» + participio (-ato, -uto, -ito). La mayoría usa «avere»: ho mangiato, abbiamo dormito. Usan «essere» los verbos de movimiento y cambio de estado (andare, venire, partire, arrivare, uscire, tornare, entrare) y también essere, stare y rimanere. Con «essere» el participio concuerda con el sujeto: Giulia è andata, i ragazzi sono partiti, le amiche sono arrivate. Participios irregulares frecuentes: fatto, detto, preso, letto, scritto, visto, aperto, messo.',
    examples: [{ text: 'Ieri ho visto un film e sono uscita con Sara.', note: 'Avere + visto; essere + uscita (femenino).' }, { text: 'I miei genitori sono arrivati a Roma.', note: 'Plural masculino: arrivati.' }, { text: 'Abbiamo preso il treno delle sette.', note: 'Participio irregular: preso.' }],
    exercises: [
      choice('pp-1', '«Marta ___ al cinema ieri sera.»', ['ha andato', 'è andata', 'è andato'], 1, 'Andare usa essere y concuerda: «è andata».'),
      choice('pp-2', '«Noi ___ una pizza.»', ['abbiamo mangiato', 'siamo mangiati', 'abbiamo mangiati'], 0, 'Mangiare usa avere, sin concordancia: «abbiamo mangiato».'),
      fill('pp-3', 'Completá con «fare»: «Cosa hai ___ nel fine settimana?»', ['fatto'], 'Participio irregular: «fatto».'),
      fill('pp-4', 'Completá con «partire»: «Le ragazze sono ___ alle otto.»', ['partite'], 'Essere + femenino plural: «partite».'),
      order('pp-5', 'Ordená la frase.', ['Ho', 'letto', 'un', 'libro', 'bellissimo.'], '«Ho letto un libro bellissimo.»: leggere → letto.'),
    ],
  }),
  lesson('A2', {
    id: 'it-a2-imperfetto', unitId: 'it-a2-passato', unitTitle: 'Contar el pasado', title: 'Imperfetto y passato prossimo',
    objectives: ['Conjugar el imperfetto.', 'Elegir entre imperfetto (fondo, costumbre) y passato prossimo (hecho puntual).'],
    introduction: 'Funciona casi igual que el pretérito imperfecto del español: describe y cuenta costumbres.',
    explanation: 'Se forma quitando -re y agregando -vo, -vi, -va, -vamo, -vate, -vano: parlavo, prendevi, dormiva. Essere es irregular: ero, eri, era, eravamo, eravate, erano; también fare (facevo), dire (dicevo) y bere (bevevo). Se usa para descripciones (era una bella giornata), costumbres (da bambino giocavo a calcio) y acciones en curso interrumpidas por otra en passato prossimo (mentre dormivo, è suonato il telefono).',
    examples: [{ text: 'Da piccola passavo l\'estate in campagna.', note: 'Costumbre: imperfetto.' }, { text: 'Mentre cucinavo, è arrivato Paolo.', note: 'Acción en curso + hecho puntual.' }, { text: 'Faceva freddo e non c\'era nessuno.', note: 'Descripción del clima y la escena.' }],
    exercises: [
      choice('im-1', '«Quando ___ bambino, vivevo a Rosario.»', ['sono stato', 'ero', 'sarò'], 1, 'Descripción del pasado: imperfetto «ero».'),
      choice('im-2', '«Ieri ___ tre ore in palestra.»', ['stavo', 'sono stato', 'stavano'], 1, 'Hecho puntual y delimitado: passato prossimo.'),
      fill('im-3', 'Completá con «fare»: «Ogni domenica ___ (noi) una passeggiata.»', ['facevamo'], 'Fare es irregular en imperfetto: «facevamo».'),
      fill('im-4', 'Completá con «leggere»: «Mentre io ___, è andata via la luce.»', ['leggevo'], 'Acción en curso: «leggevo».'),
      order('im-5', 'Ordená la frase.', ['Era', 'tardi', 'e', 'pioveva', 'forte.'], 'Descripción con dos imperfetti: «Era tardi e pioveva forte.»'),
    ],
  }),
  lesson('A2', {
    id: 'it-a2-pronomi', unitId: 'it-a2-pronomi', unitTitle: 'Pronombres', title: 'Pronombres directos y «ne»',
    objectives: ['Usar lo, la, li, le para no repetir el objeto.', 'Usar «ne» con cantidades.'],
    introduction: 'Como en español, los pronombres van antes del verbo conjugado; la novedad es «ne», que no existe en español.',
    explanation: 'Pronombres directos: mi, ti, lo, la, ci, vi, li (masculino plural), le (femenino plural). «Lo compro» = «lo compro». En el passato prossimo, el participio concuerda con lo, la, li, le: «La pizza? L\'ho mangiata». «Ne» reemplaza una cantidad o parte de algo: «Quanti caffè bevi? Ne bevo due» (tomo dos). Con «ne» el participio también concuerda: «Ne ho comprate tre».',
    examples: [{ text: 'Conosci Marco? Sì, lo conosco bene.', note: '«Lo» = a Marco.' }, { text: 'Le chiavi? Le ho lasciate in macchina.', note: 'Concordancia con «le»: lasciate.' }, { text: 'Quante sorelle hai? Ne ho una.', note: '«Ne» con cantidad.' }],
    exercises: [
      choice('pn-1', '«Compri i biglietti? Sì, ___ compro online.»', ['le', 'li', 'ne'], 1, '«I biglietti» es masculino plural: «li».'),
      choice('pn-2', '«Quanti anni hai? ___ ho trentadue.»', ['Li', 'Ne', 'Lo'], 1, 'Cantidad: «ne».'),
      fill('pn-3', 'Completá: «La lettera? L\'ho ___ (scrivere) ieri.»', ['scritta'], 'Con «la» el participio concuerda: «scritta».'),
      fill('pn-4', 'Completá: «Hai visto Giulia e Anna? Sì, ___ ho viste al bar.»', ['le'], 'Femenino plural: «le».'),
      order('pn-5', 'Ordená la respuesta a «Vuoi delle mele?».', ['Sì,', 'ne', 'voglio', 'due.'], '«Ne» va antes del verbo conjugado.'),
    ],
  }),
  lesson('A2', {
    id: 'it-a2-futuro', unitId: 'it-a2-pronomi', unitTitle: 'Pronombres', title: 'Futuro semplice',
    objectives: ['Conjugar el futuro de verbos regulares e irregulares.', 'Usar el futuro para suposiciones.'],
    introduction: 'El futuro italiano se forma como el español, sobre el infinitivo, con algunos cambios de raíz.',
    explanation: 'Terminaciones: -ò, -ai, -à, -emo, -ete, -anno. En los verbos en -are la a pasa a e: parlerò, mangerò (pierde la i), cercherò (agrega h). Irregulares frecuentes: sarò, avrò, andrò, farò, verrò, potrò, vorrò, dovrò, vedrò, vivrò, berrò, rimarrò. Igual que en español, sirve para suposiciones: «Saranno le dieci» (serán las diez).',
    examples: [{ text: 'L\'anno prossimo andrò in Sicilia.', note: 'Andare → andrò.' }, { text: 'Domani mangeremo dai nonni.', note: 'Mangiare → mangeremo (sin i).' }, { text: 'Dov\'è Luca? Sarà in ufficio.', note: 'Futuro de suposición.' }],
    exercises: [
      choice('fu-1', '«Domani io ___ (pagare) il conto.»', ['pagarò', 'pagherò', 'pagerò'], 1, 'Se agrega h: «pagherò».'),
      choice('fu-2', '«Il prossimo mese ___ (noi, venire) a trovarti.»', ['veniremo', 'verremo', 'verriamo'], 1, 'Venire es irregular: «verremo».'),
      fill('fu-3', 'Completá con «essere»: «Domani ___ (io) a Napoli.»', ['sarò'], 'Essere → «sarò».'),
      fill('fu-4', 'Completá con «fare»: «Cosa ___ (tu) quest\'estate?»', ['farai'], 'Fare → «farai».'),
      order('fu-5', 'Ordená la frase.', ['Dopo', 'la', 'laurea', 'cercherò', 'lavoro.'], 'Cercare → cercherò.'),
    ],
  }),
]

// ───────────────────────────── B1 ─────────────────────────────
const b1: LearningLesson[] = [
  lesson('B1', {
    id: 'it-b1-condizionale', unitId: 'it-b1-modi', unitTitle: 'Modos y matices', title: 'Condizionale presente',
    objectives: ['Conjugar el condicional.', 'Usarlo para pedir con cortesía, aconsejar y expresar deseos.'],
    introduction: 'Es el «vorrei» de los bares: imprescindible para sonar amable.',
    explanation: 'Usa la misma raíz que el futuro y las terminaciones -ei, -esti, -ebbe, -emmo, -este, -ebbero: parlerei, vorrei, potresti, dovrebbe, saremmo. Se usa para pedir con cortesía (Vorrei un caffè; Potresti aiutarmi?), dar consejos (Dovresti riposare) y deseos o hipótesis (Mi piacerebbe vivere al mare). Ojo: la terminación de «noi» lleva doble m (parleremmo) y la distingue del futuro (parleremo).',
    examples: [{ text: 'Vorrei prenotare un tavolo per due.', note: 'Pedido cortés.' }, { text: 'Dovresti parlare con il tuo capo.', note: 'Consejo.' }, { text: 'Andremmo volentieri, ma lavoriamo.', note: 'Noi: doble m.' }],
    exercises: [
      choice('co-1', '¿Cuál es condicional?', ['parleremo', 'parleremmo', 'parlavamo'], 1, 'El condicional de «noi» lleva doble m: «parleremmo».'),
      choice('co-2', 'En un bar, lo más cortés es:', ['Voglio un cornetto.', 'Vorrei un cornetto.', 'Vorrò un cornetto.'], 1, 'El condicional «vorrei» suaviza el pedido.'),
      fill('co-3', 'Completá con «potere»: «___ (tu) chiudere la porta, per favore?»', ['potresti'], 'Potere → «potresti».'),
      fill('co-4', 'Completá con «dovere»: «Secondo me, lui ___ studiare di più.»', ['dovrebbe'], 'Consejo: «dovrebbe».'),
      order('co-5', 'Ordená la frase.', ['Mi', 'piacerebbe', 'vivere', 'al', 'mare.'], 'Deseo con condicional: «Mi piacerebbe…».'),
    ],
  }),
  lesson('B1', {
    id: 'it-b1-congiuntivo', unitId: 'it-b1-modi', unitTitle: 'Modos y matices', title: 'Congiuntivo presente',
    objectives: ['Conjugar el subjuntivo presente.', 'Usarlo después de verbos de opinión, deseo y duda.'],
    introduction: 'Diferencia clave con el español: en italiano se usa el subjuntivo también después de «penso che» y «credo che».',
    explanation: 'Verbos en -are: parli, parli, parli, parliamo, parliate, parlino. En -ere/-ire: prenda, dorma… (prendiamo, prendiate, prendano). Irregulares: sia, abbia, vada, faccia, possa, voglia, debba, stia, sappia. Se usa después de opinión (Penso che sia vero — en español «creo que es verdad»), deseo o pedido (Voglio che tu venga), duda (Non so se abbia ragione) y expresiones impersonales (È importante che tu dorma). Como las tres personas del singular son iguales, a menudo se agrega el sujeto: che io parli, che lui parli.',
    examples: [{ text: 'Credo che Marco abbia ragione.', note: 'Opinión: congiuntivo (en español, indicativo).' }, { text: 'Voglio che tu sia felice.', note: 'Deseo sobre otra persona.' }, { text: 'È meglio che partiamo presto.', note: 'Expresión impersonal.' }],
    exercises: [
      choice('cg-1', '«Penso che lei ___ ragione.»', ['ha', 'abbia', 'avrà'], 1, 'Después de «penso che»: congiuntivo «abbia».'),
      choice('cg-2', '«È importante che voi ___ in orario.»', ['siete', 'siate', 'sarete'], 1, 'Expresión impersonal: «siate».'),
      fill('cg-3', 'Completá con «andare»: «Voglio che tu ___ dal medico.»', ['vada'], 'Andare → «vada».'),
      fill('cg-4', 'Completá con «capire»: «Spero che loro ___ la situazione.»', ['capiscano'], 'Con -isc-: «capiscano».'),
      order('cg-5', 'Ordená la frase.', ['Credo', 'che', 'sia', 'una', 'buona', 'idea.'], '«Credo che sia una buona idea.»'),
    ],
  }),
  lesson('B1', {
    id: 'it-b1-pronomi-combinati', unitId: 'it-b1-pronomi', unitTitle: 'Pronombres avanzados', title: 'Pronombres combinados: me lo, glielo, ce ne',
    objectives: ['Combinar pronombre indirecto y directo.', 'Usar «glielo» para él, ella y usted.'],
    introduction: 'En español decimos «se lo doy»; en italiano el indirecto cambia de forma al combinarse.',
    explanation: 'Mi, ti, ci, vi se vuelven me, te, ce, ve delante de lo, la, li, le, ne: me lo, te la, ce li, ve ne. «Gli» y «le» (a él, a ella) se vuelven «glie-» y se escriben pegados: glielo, gliela, glieli, gliele, gliene. Con el passato prossimo, el participio concuerda con el directo: «Gliel\'ho data» (se la di).',
    examples: [{ text: 'Il libro? Te lo presto domani.', note: 'ti + lo = te lo.' }, { text: 'Le chiavi? Gliele ho date stamattina.', note: 'a él/ella + le = gliele; concordancia: date.' }, { text: 'Me ne vado.', note: 'Me voy (expresión muy común).' }],
    exercises: [
      choice('pc-1', '«Dai il regalo a Luca? Sì, ___ do stasera.»', ['gli lo', 'glielo', 'se lo'], 1, 'gli + lo = «glielo», en una palabra.'),
      choice('pc-2', '«Mi presti la bici? Sì, ___ presto.»', ['te la', 'ti la', 'te lo'], 0, 'ti + la = «te la».'),
      fill('pc-3', 'Completá: «La ricetta? ___ mando via mail.» (a ti)', ['te la'], 'ti + la = «te la».'),
      fill('pc-4', 'Completá: «I documenti a Sara? ___ ho già spediti.»', ['glieli'], 'a ella + li = «glieli».'),
      order('pc-5', 'Ordená la respuesta a «Ci porti i dolci?».', ['Sì,', 've', 'li', 'porto', 'domani.'], 'vi + li = «ve li».'),
    ],
  }),
  lesson('B1', {
    id: 'it-b1-comparativi', unitId: 'it-b1-pronomi', unitTitle: 'Pronombres avanzados', title: 'Comparativos y superlativos',
    objectives: ['Elegir entre «di» y «che» en las comparaciones.', 'Formar el superlativo con -issimo y las formas irregulares.'],
    introduction: 'El «que» de las comparaciones se traduce de dos maneras, y elegir mal es un error típico.',
    explanation: 'Se usa «di» delante de sustantivos y pronombres (Roma è più grande di Napoli; sei più alto di me) y «che» cuando se comparan dos verbos, adjetivos o cantidades del mismo elemento (È più facile leggere che scrivere; più stanco che arrabbiato; più pane che pasta). Superlativo absoluto: -issimo (bellissimo, velocissimo). Formas irregulares: migliore (mejor, adjetivo) y meglio (mejor, adverbio); peggiore y peggio; ottimo y pessimo.',
    examples: [{ text: 'Il treno è più veloce dell\'autobus.', note: '«Di» + artículo = dell\'.' }, { text: 'Mi piace più nuotare che correre.', note: 'Dos verbos: «che».' }, { text: 'Oggi sto meglio, grazie.', note: 'Adverbio: «meglio».' }],
    exercises: [
      choice('cm-1', '«Milano è più cara ___ Bologna.»', ['che', 'di', 'come'], 1, 'Delante de un sustantivo: «di».'),
      choice('cm-2', '«È più bello viaggiare ___ lavorare.»', ['di', 'che', 'del'], 1, 'Comparación de dos verbos: «che».'),
      fill('cm-3', 'Completá: «Questo vino è ___ (mejor) di quello.»', ['migliore'], 'Adjetivo: «migliore».'),
      fill('cm-4', 'Superlativo de «facile»:', ['facilissimo', 'facilissima'], 'Facile → facilissimo.'),
      order('cm-5', 'Ordená la frase.', ['Mia', 'sorella', 'è', 'più', 'giovane', 'di', 'me.'], 'Delante de pronombre: «di me».'),
    ],
  }),
]

// ───────────────────────────── B2 ─────────────────────────────
const b2: LearningLesson[] = [
  lesson('B2', {
    id: 'it-b2-periodo-ipotetico', unitId: 'it-b2-ipotesi', unitTitle: 'Hipótesis y narración', title: 'Congiuntivo imperfetto y periodo ipotetico',
    objectives: ['Conjugar el subjuntivo imperfecto.', 'Construir hipótesis con «se».'],
    introduction: 'Funciona como el español «si tuviera… haría», con la misma lógica de tiempos.',
    explanation: 'Congiuntivo imperfetto: -ssi, -ssi, -sse, -ssimo, -ste, -ssero (parlassi, prendessi, dormissi). Irregulares: fossi (essere), dessi, stessi, facessi, dicessi, bevessi. Hipótesis posible o irreal en el presente: «se» + congiuntivo imperfetto, condizionale presente en la consecuencia: Se avessi tempo, viaggerei di più. Nunca va condicional después de «se»: «se avrei» es un error clásico.',
    examples: [{ text: 'Se fossi in te, accetterei.', note: 'Si yo fuera vos, aceptaría.' }, { text: 'Se piovesse, resteremmo a casa.', note: 'Hipótesis con piovere.' }, { text: 'Magari facesse più caldo!', note: '«Magari» + congiuntivo: ojalá.' }],
    exercises: [
      choice('pi-1', '«Se ___ più soldi, comprerei una casa.»', ['avrei', 'avessi', 'avevo'], 1, 'Después de «se»: congiuntivo imperfetto «avessi».'),
      choice('pi-2', '«Se fosse qui, ti ___ .»', ['aiuterà', 'aiuterebbe', 'aiutasse'], 1, 'La consecuencia va en condicional.'),
      fill('pi-3', 'Completá con «essere»: «Se ___ (io) ricco, viaggerei sempre.»', ['fossi'], 'Essere → «fossi».'),
      fill('pi-4', 'Completá con «potere»: «Se ___ (noi), verremmo alla festa.»', ['potessimo'], 'Potere → «potessimo».'),
      order('pi-5', 'Ordená la frase.', ['Se', 'avessi', 'tempo,', 'leggerei', 'di', 'più.'], 'Se + congiuntivo imperfetto + condizionale.'),
    ],
  }),
  lesson('B2', {
    id: 'it-b2-passato-remoto', unitId: 'it-b2-ipotesi', unitTitle: 'Hipótesis y narración', title: 'Passato remoto (para leer)',
    objectives: ['Reconocer el passato remoto en textos narrativos.', 'Identificar las formas irregulares más frecuentes.'],
    introduction: 'En el norte casi no se usa al hablar, pero aparece en novelas, biografías y en el habla del sur, incluida Calabria.',
    explanation: 'Regulares: parlai, parlasti, parlò, parlammo, parlaste, parlarono; credetti/credei, credesti, credette/credé…; dormii, dormisti, dormì, dormimmo, dormiste, dormirono. Irregulares muy comunes: fui, ebbi, feci, dissi, vidi, venni, presi, scrissi, nacque (nació), morì. Equivale al pretérito perfecto simple del español (hablé, fue, hizo) y se usa para hechos lejanos o en la narración literaria.',
    examples: [{ text: 'Dante nacque a Firenze nel 1265.', note: 'Nascere → nacque.' }, { text: 'Quel giorno vidi il mare per la prima volta.', note: 'Vedere → vidi.' }, { text: 'Garibaldi partì da Quarto.', note: 'Partire → partì (con tilde).' }],
    exercises: [
      choice('pr2-1', '«Colombo ___ in America nel 1492.» (arrivare)', ['arrivò', 'arrivava', 'arriverà'], 0, 'Hecho histórico: passato remoto «arrivò».'),
      choice('pr2-2', '¿De qué verbo es «fece»?', ['fermare', 'fare', 'finire'], 1, '«Fece» es fare: feci, facesti, fece.'),
      fill('pr2-3', '¿De qué verbo es «dissero»? Escribí el infinitivo.', ['dire'], 'Dire: dissi, dicesti, disse, dicemmo, diceste, dissero.'),
      fill('pr2-4', 'Completá con «essere»: «Fu un anno difficile, ma ___ (noi) felici.»', ['fummo'], 'Essere: fui, fosti, fu, fummo, foste, furono.'),
      order('pr2-5', 'Ordená la frase.', ['Mio', 'nonno', 'emigrò', 'in', 'Argentina.'], 'Emigrare → emigrò.'),
    ],
  }),
  lesson('B2', {
    id: 'it-b2-passivo-si', unitId: 'it-b2-registro', unitTitle: 'Registro formal', title: 'Pasiva y «si» impersonal',
    objectives: ['Formar la pasiva con essere, venire y andare.', 'Usar el «si» impersonal y pasivo.'],
    introduction: 'Útiles para textos formales, carteles e instrucciones.',
    explanation: 'Pasiva: essere + participio (La legge è stata approvata). Con «venire» se expresa una acción (Il ponte viene chiuso ogni notte) y con «andare», obligación (Il modulo va compilato = debe completarse). «Si» impersonal: Si mangia bene qui. «Si» pasivo: el verbo concuerda con el objeto: Si vendono case (se venden casas), igual que en español. En tiempos compuestos usa essere: Si è parlato molto.',
    examples: [{ text: 'Il documento va firmato in due copie.', note: 'Andare + participio: obligación.' }, { text: 'In Calabria si mangia molto peperoncino.', note: '«Si» impersonal.' }, { text: 'Si affittano appartamenti.', note: 'Verbo en plural por el objeto.' }],
    exercises: [
      choice('ps-1', '«Qui ___ biciclette.» (affittare)', ['si affitta', 'si affittano', 'si affittiamo'], 1, 'El verbo concuerda con «biciclette»: «si affittano».'),
      choice('ps-2', '«La pratica ___ consegnata entro venerdì.» (obligación)', ['va', 'viene', 'è stata'], 0, 'Andare + participio expresa obligación.'),
      fill('ps-3', 'Completá: «Il museo ___ (venire) chiuso il lunedì.»', ['viene'], 'Venire + participio: acción habitual.'),
      fill('ps-4', 'Completá con «essere»: «Il progetto ___ approvato ieri.» (passato prossimo)', ['è stato'], 'Pasiva en passato prossimo: «è stato approvato».'),
      order('ps-5', 'Ordená la frase.', ['In', 'Italia', 'si', 'beve', 'molto', 'caffè.'], '«Si» impersonal con verbo en singular.'),
    ],
  }),
  lesson('B2', {
    id: 'it-b2-connettivi', unitId: 'it-b2-registro', unitTitle: 'Registro formal', title: 'Conectores: tuttavia, benché, affinché, purché',
    objectives: ['Usar conectores de contraste, finalidad y condición.', 'Saber cuáles exigen congiuntivo.'],
    introduction: 'Los conectores dan cohesión a un texto escrito o a un mail formal.',
    explanation: 'Contraste: però, tuttavia, comunque, eppure (sin embargo). Concesión con congiuntivo: benché, sebbene, nonostante (aunque): Benché sia tardi, resto. Finalidad con congiuntivo: affinché, perché (para que): Te lo spiego affinché tu capisca. Condición con congiuntivo: purché, a patto che (siempre que): Vengo, purché tu guidi. Causa con indicativo: poiché, siccome, dato che. Conclusión: quindi, perciò, dunque.',
    examples: [{ text: 'Sebbene piovesse, siamo usciti.', note: 'Concesión + congiuntivo.' }, { text: 'Siccome era tardi, abbiamo preso un taxi.', note: 'Causa + indicativo.' }, { text: 'Ti presto la macchina, purché me la riporti stasera.', note: 'Condición + congiuntivo.' }],
    exercises: [
      choice('cn-1', '«___ fosse stanco, ha finito il lavoro.»', ['Siccome', 'Benché', 'Quindi'], 1, 'Concesión con congiuntivo: «benché».'),
      choice('cn-2', '«Parlo piano affinché tutti ___ .»', ['capiscono', 'capiscano', 'capiranno'], 1, '«Affinché» exige congiuntivo.'),
      fill('cn-3', 'Completá con un conector de causa: «___ non avevo la chiave, ho chiamato il portiere.»', ['siccome', 'poiché', 'dato che'], 'Causa al comienzo de la frase: siccome, poiché o dato che.'),
      fill('cn-4', 'Completá con «essere»: «Puoi venire, purché tu ___ puntuale.»', ['sia'], '«Purché» exige congiuntivo: «sia».'),
      order('cn-5', 'Ordená la frase.', ['Era', 'tardi;', 'tuttavia,', 'abbiamo', 'continuato.'], '«Tuttavia» = sin embargo.'),
    ],
  }),
]

const course = (level: StudyLevel, title: string, description: string, lessons: LearningLesson[]): LearningCourse => Object.freeze({
  id: 'it-' + level.toLowerCase(), languageId: 'it', variantId: 'it-IT', level, title, description,
  unitIds: Object.freeze([...new Set(lessons.map((item) => item.unitId))]), lessons: Object.freeze(lessons),
})

export const italianCourses: readonly LearningCourse[] = Object.freeze([
  course('A1', 'Italiano A1 · Primeros pasos', 'Artículos, essere y avere, presente regular y preposiciones con artículo.', a1),
  course('A2', 'Italiano A2 · Contar el pasado', 'Passato prossimo, imperfetto, pronombres y futuro.', a2),
  course('B1', 'Italiano B1 · Matices', 'Condicional, subjuntivo, pronombres combinados y comparaciones.', b1),
  course('B2', 'Italiano B2 · Registro y narración', 'Hipótesis, passato remoto, pasiva y conectores.', b2),
])
