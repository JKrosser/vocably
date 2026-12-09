import type { RegionalVariantId, StudyLevel } from '../../languages/types.ts'
import type { ChoiceExercise, FillExercise, LearningCourse, LearningLesson, OrderExercise } from './types.ts'

/** Cursos de inglés para hispanohablantes rioplatenses, de A1 a B2. Las mismas lecciones sirven para en-US y en-GB. */

const references = Object.freeze([
  { label: 'Cambridge Dictionary – Grammar', url: 'https://dictionary.cambridge.org/grammar/british-grammar/' },
  { label: 'British Council – LearnEnglish Grammar', url: 'https://learnenglish.britishcouncil.org/grammar' },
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

type LessonInput = Omit<LearningLesson, 'languageId' | 'variantId' | 'level' | 'references'> & { level: StudyLevel }

const lessons: readonly LessonInput[] = [
  // ───────────────────────────── A1 ─────────────────────────────
  { level: 'A1', id: 'en-a1-be', unitId: 'en-a1-bases', unitTitle: 'Las bases', title: 'El verbo «be»: am, is, are',
    objectives: ['Conjugar «be» en presente.', 'Decir quién sos, de dónde sos y cuántos años tenés.'],
    introduction: '«Be» hace el trabajo de «ser» y de «estar» a la vez. Es el único verbo con tres formas en presente.',
    explanation: '«I am, you are, he/she/it is, we are, they are». En la conversación se contraen: «I\'m, you\'re, he\'s, we\'re, they\'re». La negación suma «not»: «I\'m not, he isn\'t, they aren\'t». Para preguntar se invierte el orden: «Are you tired?». Dos diferencias con el español: el sujeto no se puede omitir («Is late» está mal: «It is late») y la edad va con «be», no con «have»: «I am 28 years old».',
    examples: [{ text: 'I\'m from Argentina.', note: 'Origen con «be». El sujeto «I» es obligatorio y va siempre en mayúscula.' }, { text: 'She is 30 years old.', note: 'La edad va con «be»: no «she has 30 years».' }, { text: 'Are they at home?', note: 'En la pregunta, «be» pasa delante del sujeto.' }],
    exercises: [
      choice('be-1', 'Completá: «She ___ a teacher.»', ['am', 'is', 'are'], 1, 'Con «he, she, it» va «is».'),
      choice('be-2', 'Elegí la correcta.', ['I have 25 years.', 'I am 25 years old.', 'I am 25 years.'], 1, 'La edad va con «be» y se cierra con «years old».'),
      fill('be-3', 'Completá: «We ___ from Brazil.»', ['are', '\'re'], 'Con «we, you, they» va «are».'),
      fill('be-4', 'Completá con la forma negativa corta: «He ___ at work today.»', ['isn\'t', 'isn’t', 'is not'], '«is» + «not» = «isn\'t».'),
      order('be-5', 'Ordená la pregunta.', ['Are', 'you', 'from', 'Italy?'], 'En las preguntas, «be» va delante del sujeto.'),
    ] },
  { level: 'A1', id: 'en-a1-present', unitId: 'en-a1-bases', unitTitle: 'Las bases', title: 'Present simple y la «-s» de tercera persona',
    objectives: ['Hablar de hábitos y rutinas.', 'Sumar «-s» con he, she, it.'],
    introduction: 'El presente inglés casi no se conjuga: el verbo queda igual para todas las personas menos una.',
    explanation: '«I work, you work, we work, they work», pero «he works, she works, it works». La «-s» es el error más común de un hispanohablante porque en español esa persona no lleva marca especial. Reglas de escritura: después de «-s, -sh, -ch, -x, -o» se suma «-es» («watches, goes»); consonante + «y» pasa a «-ies» («studies»). «Have» es irregular: «has». Los adverbios de frecuencia van delante del verbo: «I always walk», «She never eats meat».',
    examples: [{ text: 'He works in a bank.', note: 'Tercera persona: «works».' }, { text: 'My sister studies medicine.', note: '«study» → «studies».' }, { text: 'We usually have dinner at nine.', note: 'El adverbio de frecuencia va antes del verbo.' }],
    exercises: [
      choice('ps-1', 'Completá: «She ___ coffee every morning.»', ['drink', 'drinks', 'drinking'], 1, 'Con «she» el verbo suma «-s».'),
      choice('ps-2', 'Completá: «My brother ___ TV at night.»', ['watchs', 'watches', 'watch'], 1, 'Después de «-ch» se suma «-es».'),
      fill('ps-3', 'Completá con «have»: «He ___ two dogs.»', ['has'], '«Have» en tercera persona es «has».'),
      fill('ps-4', 'Completá con «go»: «She ___ to the gym on Mondays.»', ['goes'], '«go» → «goes».'),
      order('ps-5', 'Ordená la frase.', ['I', 'always', 'walk', 'to', 'work.'], 'El adverbio de frecuencia va entre el sujeto y el verbo.'),
    ] },
  { level: 'A1', id: 'en-a1-do', unitId: 'en-a1-bases', unitTitle: 'Las bases', title: 'Preguntas y negaciones con «do» y «does»',
    objectives: ['Preguntar y negar en presente.', 'Usar «does» con he, she, it.'],
    introduction: 'Para preguntar o negar, el inglés necesita un verbo auxiliar que en español no existe: «do».',
    explanation: 'Negación: «I don\'t work», «she doesn\'t work». Pregunta: «Do you work?», «Does she work?». Cuando aparece «does», la «-s» ya está en el auxiliar y el verbo vuelve a su forma base: «Does she work?», nunca «Does she works?». Las respuestas cortas repiten el auxiliar: «Yes, I do», «No, she doesn\'t». Con «be» no se usa «do»: «Are you tired?», no «Do you are tired?».',
    examples: [{ text: 'I don\'t like fish.', note: '«don\'t» = «do not».' }, { text: 'Does he live here?', note: 'Con «does», el verbo queda en forma base: «live».' }, { text: 'Where do you work?', note: 'La palabra interrogativa va primero; después «do» + sujeto + verbo.' }],
    exercises: [
      choice('do-1', 'Completá: «___ you speak English?»', ['Do', 'Does', 'Are'], 0, 'Con «you» el auxiliar es «do».'),
      choice('do-2', 'Elegí la correcta.', ['She doesn\'t likes tea.', 'She don\'t like tea.', 'She doesn\'t like tea.'], 2, '«doesn\'t» + verbo en forma base.'),
      fill('do-3', 'Completá: «___ he work on Saturdays?»', ['Does'], 'Con «he» el auxiliar es «does».'),
      fill('do-4', 'Completá con la negación corta: «We ___ have a car.»', ['don\'t', 'don’t', 'do not'], 'Con «we» la negación es «don\'t».'),
      order('do-5', 'Ordená la pregunta.', ['Where', 'does', 'she', 'live?'], 'Interrogativo + «does» + sujeto + verbo base.'),
    ] },
  { level: 'A1', id: 'en-a1-articles', unitId: 'en-a1-bases', unitTitle: 'Las bases', title: 'Artículos, plurales y «there is / there are»',
    objectives: ['Elegir entre «a», «an» y «the».', 'Decir qué hay con «there is» y «there are».'],
    introduction: 'El inglés tiene un solo artículo definido, «the», y no distingue género. Lo que cambia es cuándo se usa.',
    explanation: '«A» va delante de sonido de consonante («a car, a university») y «an» delante de sonido de vocal («an apple, an hour»). «The» sirve para singular y plural. Cuando se habla en general, el inglés no pone artículo: «I like dogs», no «I like the dogs». El plural suma «-s» o «-es»; algunos son irregulares: «man → men, woman → women, child → children, person → people». «Hay» se dice «there is» con singular y «there are» con plural.',
    examples: [{ text: 'There is a bank on the corner.', note: 'Singular: «there is».' }, { text: 'There are two children in the garden.', note: 'Plural irregular: «children».' }, { text: 'I love music.', note: 'En general, sin artículo: no «the music».' }],
    exercises: [
      choice('ar-1', 'Completá: «She is ___ engineer.»', ['a', 'an', 'the'], 1, '«Engineer» empieza con sonido de vocal: «an».'),
      choice('ar-2', 'Completá: «___ are three books on the table.»', ['There is', 'There are', 'It has'], 1, 'Con plural va «there are».'),
      fill('ar-3', 'Escribí el plural de «child».', ['children'], 'Plural irregular: «children».'),
      fill('ar-4', 'Completá: «I waited for ___ hour.»', ['an'], 'La «h» de «hour» es muda: «an hour».'),
      order('ar-5', 'Ordená la frase.', ['There', 'is', 'a', 'park', 'near', 'here.'], '«There is» + singular.'),
    ] },
  // ───────────────────────────── A2 ─────────────────────────────
  { level: 'A2', id: 'en-a2-past', unitId: 'en-a2-pasado', unitTitle: 'Contar el pasado', title: 'Past simple: regulares e irregulares',
    objectives: ['Contar acciones terminadas.', 'Preguntar y negar con «did».'],
    introduction: 'El pasado simple tiene una sola forma para todas las personas. La dificultad está en los verbos irregulares.',
    explanation: 'Los regulares suman «-ed»: «worked, lived, studied». Los irregulares se aprenden uno por uno: «go → went, have → had, see → saw, buy → bought, eat → ate, make → made, take → took, come → came». «Be» tiene dos formas: «was» (I, he, she, it) y «were» (you, we, they). Para preguntar y negar aparece «did», y el verbo vuelve a la forma base: «Did you go?», «I didn\'t go». Decir «I didn\'t went» es el error típico.',
    examples: [{ text: 'We went to the cinema yesterday.', note: '«go» → «went».' }, { text: 'I didn\'t see him.', note: 'Con «didn\'t», verbo en forma base: «see».' }, { text: 'Where were you last night?', note: '«Be» no usa «did»: «were you».' }],
    exercises: [
      choice('pa-1', 'Completá: «She ___ a new phone last week.»', ['buyed', 'bought', 'buys'], 1, '«buy» → «bought».'),
      choice('pa-2', 'Elegí la correcta.', ['I didn\'t went.', 'I didn\'t go.', 'I don\'t went.'], 1, 'Después de «didn\'t», forma base.'),
      fill('pa-3', 'Pasado de «eat»: «We ___ pizza on Friday.»', ['ate'], '«eat» → «ate».'),
      fill('pa-4', 'Completá: «They ___ at home yesterday.»', ['were'], 'Con «they», el pasado de «be» es «were».'),
      order('pa-5', 'Ordená la pregunta.', ['Did', 'you', 'call', 'your', 'mother?'], '«Did» + sujeto + verbo base.'),
    ] },
  { level: 'A2', id: 'en-a2-continuous', unitId: 'en-a2-pasado', unitTitle: 'Contar el pasado', title: 'Present continuous y past continuous',
    objectives: ['Decir qué pasa ahora.', 'Describir una acción en curso en el pasado.'],
    introduction: 'Las formas en «-ing» muestran la acción mientras ocurre. El inglés las usa bastante más que el español.',
    explanation: 'Present continuous: «be» + «-ing»: «I am working», «she is reading». Se usa para lo que pasa ahora y para planes ya arreglados: «I\'m meeting Ana tomorrow». Past continuous: «was/were» + «-ing», para una acción en curso que otra interrumpe: «I was cooking when she called». Ortografía: «make → making», «run → running». Algunos verbos de estado no van en continuo: «know, like, want, need, understand» («I know», no «I am knowing»).',
    examples: [{ text: 'She is studying now.', note: 'Acción en curso.' }, { text: 'I was sleeping when you called.', note: 'Acción larga interrumpida por una corta en past simple.' }, { text: 'I want a coffee.', note: 'Verbo de estado: no «I am wanting».' }],
    exercises: [
      choice('co-1', 'Completá: «Look! It ___.»', ['rains', 'is raining', 'rain'], 1, 'Lo que pasa en este momento va en continuo.'),
      choice('co-2', 'Completá: «I ___ dinner when he arrived.»', ['was making', 'made', 'am making'], 0, 'Acción en curso en el pasado: «was making».'),
      fill('co-3', 'Forma en «-ing» de «write».', ['writing'], 'Se cae la «e»: «writing».'),
      fill('co-4', 'Completá: «They ___ watching a film now.»', ['are', '\'re'], '«They are watching».'),
      order('co-5', 'Ordená la frase.', ['What', 'are', 'you', 'doing?'], 'Interrogativo + «be» + sujeto + «-ing».'),
    ] },
  { level: 'A2', id: 'en-a2-future', unitId: 'en-a2-planes', unitTitle: 'Planes y comparaciones', title: 'Futuro: «will» y «going to»',
    objectives: ['Hablar de planes y predicciones.', 'Elegir entre «will» y «going to».'],
    introduction: 'El inglés no tiene un tiempo futuro propio: lo arma con «will» o con «be going to».',
    explanation: '«Going to» sirve para planes ya decididos y para lo que se ve venir: «I\'m going to visit my parents», «It\'s going to rain». «Will» sirve para decisiones del momento, promesas, ofrecimientos y predicciones: «I\'ll help you», «I think she will win». Después de «will» el verbo va en forma base, sin «to»: «I will call», no «I will to call». Negación: «won\'t» = «will not».',
    examples: [{ text: 'I\'m going to study tonight.', note: 'Plan ya decidido.' }, { text: 'Wait, I\'ll open the door.', note: 'Decisión del momento.' }, { text: 'She won\'t come.', note: '«won\'t» = «will not».' }],
    exercises: [
      choice('fu-1', 'Completá: «The phone is ringing.» «I ___ answer it.»', ['am going to', 'will', 'go to'], 1, 'Decisión del momento: «will».'),
      choice('fu-2', 'Elegí la correcta.', ['I will to call you.', 'I will call you.', 'I will calling you.'], 1, 'Después de «will», forma base sin «to».'),
      fill('fu-3', 'Completá: «We are ___ to travel in July.»', ['going'], 'Plan: «be going to».'),
      fill('fu-4', 'Forma corta de «will not».', ['won\'t', 'won’t'], '«will not» = «won\'t».'),
      order('fu-5', 'Ordená la frase.', ['It', 'is', 'going', 'to', 'rain.'], '«Be going to» + verbo base.'),
    ] },
  { level: 'A2', id: 'en-a2-compare', unitId: 'en-a2-planes', unitTitle: 'Planes y comparaciones', title: 'Comparativos, superlativos y cantidades',
    objectives: ['Comparar con «-er» y «more».', 'Usar «much», «many», «some» y «any».'],
    introduction: 'El inglés compara de dos maneras según el largo del adjetivo. Y separa lo que se cuenta de lo que no.',
    explanation: 'Adjetivos cortos: «-er» y «the -est» («cheaper, the cheapest»). Adjetivos largos: «more» y «the most» («more expensive»). Nunca los dos juntos: «more better» está mal. Irregulares: «good → better → the best», «bad → worse → the worst». La comparación se cierra con «than»: «taller than me». Cantidades: «many» con contables («many books»), «much» con incontables («much time»); «some» en afirmaciones y «any» en preguntas y negaciones. Son incontables y no llevan «-s»: «information, advice, furniture, homework».',
    examples: [{ text: 'This flat is bigger than mine.', note: 'Adjetivo corto: «bigger than».' }, { text: 'It is the most interesting book.', note: 'Adjetivo largo: «the most».' }, { text: 'I don\'t have any money.', note: 'En negación, «any».' }],
    exercises: [
      choice('cm-1', 'Completá: «My car is ___ than yours.»', ['more fast', 'faster', 'fastest'], 1, 'Adjetivo corto: «-er».'),
      choice('cm-2', 'Completá: «How ___ people are coming?»', ['much', 'many', 'any'], 1, '«People» es contable: «many».'),
      fill('cm-3', 'Comparativo de «good».', ['better'], 'Irregular: «better».'),
      fill('cm-4', 'Completá: «Can you give me some ___?» (consejo)', ['advice'], '«Advice» es incontable: sin «-s».'),
      order('cm-5', 'Ordená la frase.', ['She', 'is', 'the', 'best', 'student.'], 'Superlativo irregular: «the best».'),
    ] },
  // ───────────────────────────── B1 ─────────────────────────────
  { level: 'B1', id: 'en-b1-perfect', unitId: 'en-b1-matices', unitTitle: 'Matices', title: 'Present perfect frente a past simple',
    objectives: ['Hablar de experiencias y de lo que sigue hasta hoy.', 'Usar «for», «since», «already», «yet» y «just».'],
    introduction: 'El present perfect une el pasado con el presente. En el Río de la Plata casi no usamos «he hecho», y por eso cuesta.',
    explanation: 'Se forma con «have/has» + participio: «I have seen», «she has gone». Se usa para experiencias sin fecha («I have been to Rome»), para lo que empezó antes y sigue («I have lived here for two years») y para novedades («I\'ve just finished»). Si se dice cuándo, va past simple: «I went to Rome in 2019», nunca «I have gone in 2019». «For» va con una duración y «since» con el punto de inicio: «for three years», «since 2021». «Already» y «just» van entre «have» y el participio; «yet» va al final.',
    examples: [{ text: 'I have never eaten sushi.', note: 'Experiencia sin fecha.' }, { text: 'She has worked here since 2020.', note: 'Empezó en 2020 y sigue.' }, { text: 'I saw that film last week.', note: 'Con fecha, past simple.' }],
    exercises: [
      choice('pp-1', 'Completá: «I ___ to Paris in 2018.»', ['have been', 'went', 'have gone'], 1, 'Con fecha, past simple.'),
      choice('pp-2', 'Completá: «We have lived here ___ ten years.»', ['since', 'for', 'during'], 1, 'Duración: «for».'),
      fill('pp-3', 'Participio de «write».', ['written'], '«write → wrote → written».'),
      fill('pp-4', 'Completá: «Have you finished ___?» (todavía)', ['yet'], '«Yet» va al final en preguntas y negaciones.'),
      order('pp-5', 'Ordená la frase.', ['I', 'have', 'just', 'seen', 'her.'], '«Just» va entre «have» y el participio.'),
    ] },
  { level: 'B1', id: 'en-b1-modals', unitId: 'en-b1-matices', unitTitle: 'Matices', title: 'Modales: can, must, should, have to, might',
    objectives: ['Expresar capacidad, obligación, consejo y posibilidad.', 'Distinguir «mustn\'t» de «don\'t have to».'],
    introduction: 'Los modales no se conjugan y no llevan «to». Cambian el sentido del verbo que sigue.',
    explanation: '«Can» es capacidad o permiso; «could» es su pasado y la forma cortés. «Must» y «have to» son obligación. «Should» es consejo. «Might» y «may» son posibilidad. Tres reglas: no suman «-s» («she can», no «she cans»), el verbo que sigue va en forma base sin «to» («I must go»), y niegan con «not» («can\'t, shouldn\'t»). El falso amigo: «mustn\'t» es prohibición («You mustn\'t smoke here») y «don\'t have to» es falta de obligación («You don\'t have to come»).',
    examples: [{ text: 'You should see a doctor.', note: 'Consejo.' }, { text: 'She might be late.', note: 'Posibilidad.' }, { text: 'You don\'t have to pay.', note: 'No es obligatorio; no es una prohibición.' }],
    exercises: [
      choice('mo-1', 'Elegí la correcta.', ['She cans swim.', 'She can to swim.', 'She can swim.'], 2, 'Modal sin «-s» y sin «to».'),
      choice('mo-2', 'Completá: «It\'s free. You ___ pay.»', ['mustn\'t', 'don\'t have to', 'shouldn\'t'], 1, 'No hace falta: «don\'t have to».'),
      fill('mo-3', 'Completá con el modal de consejo: «You ___ sleep more.»', ['should'], 'Consejo: «should».'),
      fill('mo-4', 'Pasado de «can».', ['could'], '«can» → «could».'),
      order('mo-5', 'Ordená la frase.', ['You', 'must', 'not', 'park', 'here.'], '«Must not» = prohibición.'),
    ] },
  { level: 'B1', id: 'en-b1-conditionals', unitId: 'en-b1-matices', unitTitle: 'Matices', title: 'Condicionales: primero y segundo',
    objectives: ['Hablar de lo probable y de lo imaginario.', 'No poner «will» ni «would» después de «if».'],
    introduction: 'El inglés ordena las hipótesis en tipos fijos. La regla que más se rompe: después de «if» no va futuro ni condicional.',
    explanation: 'Primer condicional, lo probable: «if» + presente, «will» + verbo: «If it rains, I will stay home». Segundo condicional, lo imaginario: «if» + pasado, «would» + verbo: «If I had money, I would travel». En español decimos «si tuviera», y el inglés usa el pasado simple con ese valor. Con «be» se prefiere «were» para todas las personas: «If I were you…». «Unless» significa «a menos que». El orden se puede invertir; la coma solo va si «if» abre la frase.',
    examples: [{ text: 'If you study, you will pass.', note: 'Probable: presente + «will».' }, { text: 'If I were you, I would accept.', note: 'Imaginario: «were» + «would».' }, { text: 'I would call her if I had her number.', note: 'Orden invertido, sin coma.' }],
    exercises: [
      choice('cd-1', 'Completá: «If it ___ tomorrow, we will cancel.»', ['will rain', 'rains', 'would rain'], 1, 'Después de «if», presente.'),
      choice('cd-2', 'Completá: «If I ___ more time, I would learn German.»', ['have', 'had', 'would have'], 1, 'Segundo condicional: «if» + pasado.'),
      fill('cd-3', 'Completá: «If I ___ you, I would wait.»', ['were'], '«If I were you».'),
      fill('cd-4', 'Completá: «If she calls, I ___ tell you.»', ['will', '\'ll'], 'Primer condicional: «will».'),
      order('cd-5', 'Ordená la frase.', ['If', 'I', 'won,', 'I', 'would', 'travel.'], '«If» + pasado, «would» + verbo.'),
    ] },
  { level: 'B1', id: 'en-b1-false-friends', unitId: 'en-b1-matices', unitTitle: 'Matices', title: 'Falsos amigos y preposiciones fijas',
    objectives: ['Evitar los falsos amigos más comunes.', 'Usar la preposición que pide cada verbo.'],
    introduction: 'Muchas palabras inglesas se parecen a una española y significan otra cosa. Y las preposiciones casi nunca se traducen una por una.',
    explanation: 'Falsos amigos: «actually» es «en realidad» («actualmente» es «currently»); «eventually» es «al final»; «sensible» es «sensato» («sensible» es «sensitive»); «library» es «biblioteca» («librería» es «bookshop»); «embarrassed» es «avergonzado» («embarazada» es «pregnant»); «attend» es «asistir» y «assist» es «ayudar». Preposiciones: «depend on», «listen to», «wait for», «married to», «good at», «interested in», «think about». Tiempo: «on Monday», «in July», «at night», «at five o\'clock».',
    examples: [{ text: 'Actually, I don\'t agree.', note: '«Actually» = en realidad. «Agree» es verbo: no «I am agree».' }, { text: 'It depends on the weather.', note: '«Depend on», no «of».' }, { text: 'She is married to a doctor.', note: '«Married to», no «with».' }],
    exercises: [
      choice('ff-1', '«Actualmente vivo en Roma» se dice…', ['Actually I live in Rome.', 'Currently I live in Rome.', 'Eventually I live in Rome.'], 1, '«Actualmente» = «currently».'),
      choice('ff-2', 'Completá: «I\'m waiting ___ the bus.»', ['to', 'for', 'at'], 1, '«Wait for».'),
      fill('ff-3', 'Completá: «It depends ___ you.»', ['on'], '«Depend on».'),
      fill('ff-4', 'Completá: «See you ___ Monday.»', ['on'], 'Los días van con «on».'),
      order('ff-5', 'Ordená la frase.', ['I', 'am', 'interested', 'in', 'history.'], '«Interested in».'),
    ] },
  // ───────────────────────────── B2 ─────────────────────────────
  { level: 'B2', id: 'en-b2-third', unitId: 'en-b2-avanzado', unitTitle: 'Estructuras avanzadas', title: 'Tercer condicional y «wish»',
    objectives: ['Hablar de un pasado que no fue.', 'Expresar arrepentimiento con «wish» e «if only».'],
    introduction: 'El tercer condicional mira hacia atrás: imagina un pasado distinto y su consecuencia.',
    explanation: 'Se forma con «if» + past perfect y «would have» + participio: «If you had told me, I would have helped». Equivale a «si me hubieras avisado, te habría ayudado». Después de «if» nunca va «would have». «Wish» sigue la misma lógica: para el presente usa pasado («I wish I had more time») y para el pasado usa past perfect («I wish I had studied more»). «If only» dice lo mismo con más fuerza. En los mixtos, un pasado irreal tiene consecuencia hoy: «If I had slept, I wouldn\'t be tired».',
    examples: [{ text: 'If we had left earlier, we would have arrived on time.', note: 'Pasado irreal y su consecuencia.' }, { text: 'I wish I had learned English earlier.', note: 'Arrepentimiento sobre el pasado.' }, { text: 'If only I knew the answer.', note: 'Deseo sobre el presente: pasado simple.' }],
    exercises: [
      choice('tc-1', 'Completá: «If I ___ the truth, I would have told you.»', ['knew', 'had known', 'would have known'], 1, 'Tercer condicional: «if» + past perfect.'),
      choice('tc-2', 'Completá: «I wish I ___ so much last night.»', ['didn\'t eat', 'hadn\'t eaten', 'wouldn\'t eat'], 1, 'Arrepentimiento sobre el pasado: past perfect.'),
      fill('tc-3', 'Completá: «If she had studied, she would ___ passed.»', ['have'], '«Would have» + participio.'),
      fill('tc-4', 'Completá: «I wish I ___ taller.» (ser)', ['were', 'was'], 'Deseo sobre el presente: «were».'),
      order('tc-5', 'Ordená la frase.', ['If', 'only', 'I', 'had', 'listened.'], '«If only» + past perfect.'),
    ] },
  { level: 'B2', id: 'en-b2-passive', unitId: 'en-b2-avanzado', unitTitle: 'Estructuras avanzadas', title: 'Voz pasiva y «have something done»',
    objectives: ['Poner el foco en la acción y no en quien la hace.', 'Decir que otro hace algo por vos.'],
    introduction: 'El inglés usa la pasiva donde el español prefiere «se»: «se habla inglés» es «English is spoken».',
    explanation: 'Se forma con «be» en el tiempo que corresponda + participio: «The report is written», «was written», «has been written», «will be written», «is being written». El agente va con «by» solo si importa. Los verbos con dos objetos admiten pasiva con la persona como sujeto: «I was given a book». La estructura «have» + objeto + participio dice que otro lo hace para vos: «I had my hair cut» (me corté el pelo, en la peluquería); «I cut my hair» es que lo hiciste vos.',
    examples: [{ text: 'The bridge was built in 1930.', note: 'No importa quién lo construyó.' }, { text: 'I was told to wait.', note: 'La persona pasa a ser sujeto.' }, { text: 'She had her car repaired.', note: 'Se lo arregló otro.' }],
    exercises: [
      choice('pv-1', 'Completá: «This house ___ in 1890.»', ['built', 'was built', 'is building'], 1, 'Pasiva en pasado: «was built».'),
      choice('pv-2', '«Me arreglaron el auto» se dice…', ['I repaired my car.', 'I had my car repaired.', 'My car repaired.'], 1, '«Have» + objeto + participio.'),
      fill('pv-3', 'Completá: «English is ___ all over the world.» (speak)', ['spoken'], 'Participio de «speak»: «spoken».'),
      fill('pv-4', 'Completá: «The letter has ___ sent.»', ['been'], 'Pasiva en present perfect: «has been» + participio.'),
      order('pv-5', 'Ordená la frase.', ['The', 'meeting', 'was', 'cancelled.'], 'Sujeto + «was» + participio.'),
    ] },
  { level: 'B2', id: 'en-b2-reported', unitId: 'en-b2-avanzado', unitTitle: 'Estructuras avanzadas', title: 'Estilo indirecto',
    objectives: ['Contar lo que dijo otro.', 'Usar «say» y «tell» sin confundirlos.'],
    introduction: 'Al contar lo que alguien dijo, el inglés suele mover los tiempos un paso hacia atrás.',
    explanation: 'Presente pasa a pasado: «I am tired» → «She said she was tired». Pasado y present perfect pasan a past perfect. «Will» pasa a «would» y «can» a «could». «Say» no lleva persona: «He said (that) he was busy». «Tell» la lleva siempre: «He told me (that) he was busy»; «he said me» está mal. Las preguntas indirectas no invierten el orden ni usan «do»: «She asked where I lived». Las de sí o no usan «if». Las órdenes van con «tell» + persona + «to»: «He told me to wait».',
    examples: [{ text: 'She said she was tired.', note: 'Presente → pasado.' }, { text: 'He told me he would call.', note: '«Tell» + persona; «will» → «would».' }, { text: 'They asked if I spoke English.', note: 'Pregunta de sí o no: «if».' }],
    exercises: [
      choice('rs-1', 'Elegí la correcta.', ['He said me the truth.', 'He told me the truth.', 'He told the truth me.'], 1, '«Tell» + persona.'),
      choice('rs-2', '«I will help» → «She said she ___ help.»', ['will', 'would', 'helped'], 1, '«Will» → «would».'),
      fill('rs-3', 'Completá: «He asked me where I ___.» (vivir)', ['lived'], 'Sin inversión y con el tiempo un paso atrás.'),
      fill('rs-4', 'Completá: «She told me ___ wait.»', ['to'], 'Orden indirecta: «tell» + persona + «to».'),
      order('rs-5', 'Ordená la frase.', ['She', 'asked', 'if', 'I', 'was', 'ready.'], '«Ask if» + orden de afirmación.'),
    ] },
  { level: 'B2', id: 'en-b2-gerunds', unitId: 'en-b2-avanzado', unitTitle: 'Estructuras avanzadas', title: 'Gerundio o infinitivo y conectores',
    objectives: ['Elegir entre «-ing» y «to» después de un verbo.', 'Unir ideas con «although», «despite», «however» y «whereas».'],
    introduction: 'Después de un verbo, el inglés pide «-ing» o «to» según cuál sea. No hay regla general: es parte de cada verbo.',
    explanation: 'Van con «-ing»: «enjoy, avoid, finish, mind, suggest, keep, look forward to». Van con «to»: «want, decide, hope, plan, agree, refuse, manage». Algunos cambian de sentido: «stop smoking» es dejar de fumar y «stop to smoke» es parar para fumar. Después de una preposición siempre va «-ing»: «interested in learning», «without saying». Conectores: «although» + oración («Although it was cold…»); «despite» o «in spite of» + sustantivo o «-ing» («Despite the cold…»); «however» abre una frase nueva y lleva coma; «whereas» contrasta dos hechos.',
    examples: [{ text: 'I enjoy cooking.', note: '«Enjoy» + «-ing».' }, { text: 'She decided to leave.', note: '«Decide» + «to».' }, { text: 'Despite being tired, he kept working.', note: '«Despite» + «-ing»; «keep» + «-ing».' }],
    exercises: [
      choice('ge-1', 'Completá: «I\'m looking forward to ___ you.»', ['see', 'seeing', 'saw'], 1, 'Aquí «to» es preposición: va «-ing».'),
      choice('ge-2', 'Completá: «___ it was raining, we went out.»', ['Despite', 'Although', 'However'], 1, '«Although» + oración.'),
      fill('ge-3', 'Completá: «She avoids ___ at night.» (drive)', ['driving'], '«Avoid» + «-ing».'),
      fill('ge-4', 'Completá: «We decided ___ stay.»', ['to'], '«Decide» + «to».'),
      order('ge-5', 'Ordená la frase.', ['He', 'left', 'without', 'saying', 'goodbye.'], 'Después de preposición, «-ing».'),
    ] },
]

const titles: Readonly<Record<string, readonly [string, string]>> = {
  A1: ['Inglés A1 · Primeros pasos', 'El verbo «be», present simple, preguntas con «do» y artículos.'],
  A2: ['Inglés A2 · Contar el pasado', 'Past simple, formas en «-ing», futuro y comparaciones.'],
  B1: ['Inglés B1 · Matices', 'Present perfect, modales, condicionales y falsos amigos.'],
  B2: ['Inglés B2 · Estructuras avanzadas', 'Tercer condicional, pasiva, estilo indirecto y conectores.'],
}

function coursesFor(variantId: RegionalVariantId): LearningCourse[] {
  return (['A1', 'A2', 'B1', 'B2'] as const).map((level) => {
    const items = lessons.filter((item) => item.level === level).map((item) => Object.freeze({ ...item, languageId: 'en', variantId, references }) as LearningLesson)
    return Object.freeze({
      id: `${variantId.toLowerCase()}-${level.toLowerCase()}`, languageId: 'en', variantId, level, title: titles[level]![0], description: titles[level]![1],
      unitIds: Object.freeze([...new Set(items.map((item) => item.unitId))]), lessons: Object.freeze(items),
    }) as LearningCourse
  })
}

export const englishCourses: readonly LearningCourse[] = Object.freeze([...coursesFor('en-US'), ...coursesFor('en-GB')])
