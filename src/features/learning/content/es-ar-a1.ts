import type { LearningCourse, LearningLesson } from './types.ts'

export const esArA1Lesson: LearningLesson = Object.freeze({
  id: 'es-ar-a1-presentaciones-vos-sos-01',
  languageId: 'es-AR',
  variantId: 'es-AR',
  level: 'A1',
  unitId: 'es-ar-a1-presentaciones',
  unitTitle: 'Primeros intercambios',
  title: 'Presentarse: vos y sos',
  objectives: Object.freeze([
    'Reconocer vos como forma informal de segunda persona singular en los ejemplos de esta unidad.',
    'Relacionar vos con la forma registrada sos del presente de ser.',
    'Reconocer y producir una combinación breve con las dos formas.',
  ]),
  introduction: 'En esta primera práctica vas a reconocer una forma de dirigirte a una persona y una forma del verbo ser que aparece con ella en el español rioplatense.',
  explanation: 'En el voseo rioplatense, vos se usa para dirigirse informalmente a una persona. En el presente de indicativo de ser, la forma documentada para vos es sos. Esta lección practica solamente esa combinación: no evalúa todos los usos de ser ni otras variedades.',
  examples: Object.freeze([
    { text: 'Vos sos Lucía.', note: 'Presentación breve con el pronombre vos y la forma sos.' },
    { text: '¿Vos sos de Rosario?', note: 'Pregunta de presentación con la misma combinación.' },
  ]),
  exercises: Object.freeze([
    {
      id: 'recognize-vos', type: 'choice', points: 1,
      prompt: 'En los ejemplos de esta unidad, ¿qué forma se usa para dirigirse informalmente a una persona?',
      options: Object.freeze([{ id: 'vos', label: 'vos' }, { id: 'tu', label: 'tú' }, { id: 'usted', label: 'usted' }]),
      correctOptionId: 'vos',
      explanation: 'La lección trabaja el voseo rioplatense con vos. La opción usted corresponde a otro tratamiento; tú no es la forma elegida en estos ejemplos.',
    },
    {
      id: 'fill-sos', type: 'fill', points: 1,
      prompt: 'Completá el ejemplo: «¿Vos ___ de Buenos Aires?»',
      acceptedAnswers: Object.freeze(['sos']),
      explanation: 'Para vos, esta unidad practica la forma de presente sos, registrada para ser en el voseo rioplatense.',
    },
    {
      id: 'order-vos-sos', type: 'order', points: 1,
      prompt: 'Ordená las piezas para formar la presentación del ejemplo.',
      items: Object.freeze(['Lucía.', 'sos', 'Vos']),
      expectedOrder: Object.freeze(['Vos', 'sos', 'Lucía.']),
      explanation: 'La frase del ejemplo queda «Vos sos Lucía.»: pronombre, forma verbal y nombre.',
    },
    {
      id: 'write-sos', type: 'written', points: 1,
      prompt: 'Escribí solo la forma del presente de ser que esta lección registra para vos.',
      evaluation: 'engine-form', expectedLemma: 'ser',
      expectedFeatures: Object.freeze({ person: '2', number: 'singular', mood: 'indicative', tense: 'present', treatment: 'voseo' }),
      explanation: 'El motor es-AR reconoce sos como la forma de presente de ser para vos. Esta evaluación se limita a esa forma registrada.',
    },
  ] as const),
  references: Object.freeze([
    { label: 'RAE-ASALE, Diccionario panhispánico de dudas: «voseo»', url: 'https://www.rae.es/dpd/voseo' },
    { label: 'RAE, conjugaciones verbales (incluye las formas de voseo rioplatense)', url: 'https://www.rae.es/diccionario-estudiante/docs/conjugaciones-verbales.pdf' },
  ]),
})

export const esArA1Course: LearningCourse = Object.freeze({
  id: 'es-ar-a1', languageId: 'es-AR', variantId: 'es-AR', level: 'A1',
  title: 'Español rioplatense · A1',
  description: 'Curso inicial con contenido revisado y ejercicios determinísticos.',
  unitIds: Object.freeze([esArA1Lesson.unitId]),
  lessons: Object.freeze([esArA1Lesson]),
})
