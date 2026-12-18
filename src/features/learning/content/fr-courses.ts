import type { StudyLevel } from '../../languages/types.ts'
import type { ChoiceExercise, FillExercise, LearningCourse, LearningLesson, OrderExercise } from './types.ts'

/** Cursos de francés (fr-FR) para hispanohablantes rioplatenses, de A1 a B2. */

const references = Object.freeze([
  { label: 'Académie française – Dire, ne pas dire', url: 'https://www.academie-francaise.fr/dire-ne-pas-dire' },
  { label: 'Banque de dépannage linguistique (OQLF)', url: 'https://vitrinelinguistique.oqlf.gouv.qc.ca/' },
])

const choice = (id: string, prompt: string, options: readonly string[], correct: number, explanation: string): ChoiceExercise => Object.freeze({
  id, type: 'choice', points: 1, prompt, explanation,
  options: Object.freeze(options.map((label, index) => ({ id: 'abcd'[index]!, label }))), correctOptionId: 'abcd'[correct]!,
})
/** Las respuestas con apóstrofo se aceptan escritas con ' o con ’. */
const fill = (id: string, prompt: string, acceptedAnswers: readonly string[], explanation: string): FillExercise => Object.freeze({
  id, type: 'fill', points: 1, prompt, explanation, acceptedAnswers: Object.freeze([...new Set(acceptedAnswers.flatMap((answer) => [answer, answer.replace(/'/gu, '’')]))]),
})
/** Las piezas se presentan desordenadas de forma fija (invertidas y con pares intercambiados). */
const order = (id: string, prompt: string, expectedOrder: readonly string[], explanation: string): OrderExercise => {
  const items = [...expectedOrder].reverse()
  for (let index = 0; index + 1 < items.length; index += 2) [items[index], items[index + 1]] = [items[index + 1]!, items[index]!]
  return Object.freeze({ id, type: 'order', points: 1, prompt, explanation, items: Object.freeze(items), expectedOrder: Object.freeze([...expectedOrder]) })
}

type LessonInput = Omit<LearningLesson, 'languageId' | 'variantId' | 'level' | 'references'>
const lesson = (level: StudyLevel, input: LessonInput): LearningLesson => Object.freeze({ ...input, languageId: 'fr', variantId: 'fr-FR', level, references })

// ───────────────────────────── A1 ─────────────────────────────
const a1: LearningLesson[] = [
  lesson('A1', {
    id: 'fr-a1-articles', unitId: 'fr-a1-bases', unitTitle: 'Las bases', title: 'Los artículos: le, la, l\', les, un, une, des',
    objectives: ['Elegir el artículo según el género y el número.', 'Apostrofar «le» y «la» delante de vocal o h muda.'],
    introduction: 'En francés casi nunca se oye la terminación de la palabra, así que el artículo es lo que dice el género. Conviene aprender cada sustantivo con el suyo.',
    explanation: 'Definidos: «le» (masculino), «la» (femenino) y «les» (plural, para los dos). Delante de vocal o de h muda, «le» y «la» se convierten en «l\'»: l\'ami, l\'école, l\'homme. Indefinidos: «un», «une» y, en plural, «des», que en español muchas veces no se dice: «j\'ai des amis» (tengo amigos). Con h aspirada no hay apóstrofo: le héros, la hache.',
    examples: [{ text: 'Le livre, la maison, l\'arbre.', note: 'Masculino, femenino y uno que empieza con vocal.' }, { text: 'Les enfants mangent des pommes.', note: '«Les» para el plural; «des» donde el español no pone nada.' }, { text: 'J\'ai une amie à Paris.', note: '«Une amie»: el indefinido sí muestra el género.' }],
    exercises: [
      choice('art-1', '¿Qué artículo va con «école» (escuela, femenino)?', ['la', 'l\'', 'le'], 1, 'Empieza con vocal: «la» se apostrofa y queda «l\'école».'),
      choice('art-2', '«Il y a ___ voitures dans la rue.»', ['les', 'des', 'de les'], 1, 'Plural indefinido: «des voitures» (hay autos).'),
      fill('art-3', 'Completá con el artículo definido: «___ homme est grand.»', ['l\''], '«Homme» empieza con h muda: «l\'homme».'),
      fill('art-4', 'Completá con el indefinido: «C\'est ___ bonne idée.»', ['une'], '«Idée» es femenina: «une idée».'),
      order('art-5', 'Ordená la frase.', ['Les', 'enfants', 'lisent', 'des', 'livres.'], '«Les enfants lisent des livres.»'),
    ],
  }),
  lesson('A1', {
    id: 'fr-a1-etre-avoir', unitId: 'fr-a1-bases', unitTitle: 'Las bases', title: 'Être y avoir',
    objectives: ['Conjugar «être» y «avoir» en presente.', 'Usar «avoir» para la edad, el hambre y el frío.'],
    introduction: 'Son los dos verbos más usados y además sirven de auxiliares para el pasado. «Être» reúne «ser» y «estar».',
    explanation: 'Être: je suis, tu es, il/elle/on est, nous sommes, vous êtes, ils/elles sont. Avoir: j\'ai, tu as, il a, nous avons, vous avez, ils ont. «Je» se apostrofa delante de vocal: j\'ai, nunca «je ai». Como en español, la edad va con «avoir»: «j\'ai trente ans». También «avoir faim», «avoir soif», «avoir froid», «avoir peur».',
    examples: [{ text: 'Je suis argentin et j\'ai trente ans.', note: 'Nacionalidad con «être», edad con «avoir».' }, { text: 'Nous sommes à la maison.', note: '«Être» también es «estar».' }, { text: 'Ils ont faim : on va manger ?', note: '«Avoir faim» = tener hambre.' }],
    exercises: [
      choice('ea-1', '«Vous ___ français ?»', ['êtes', 'avez', 'sont'], 0, 'Nacionalidad: être. Segunda persona plural: «vous êtes».'),
      choice('ea-2', '¿Cuál está bien escrita?', ['Je ai froid.', 'J\'ai froid.', 'Je suis froid.'], 1, '«Avoir froid» y «je» apostrofado: «j\'ai froid».'),
      fill('ea-3', 'Completá: «Tu ___ soif ? Voilà de l\'eau.»', ['as'], 'Avoir, segunda persona: «tu as».'),
      fill('ea-4', 'Completá: «Le café ___ chaud.»', ['est'], 'Être, tercera persona: «est».'),
      order('ea-5', 'Ordená la frase.', ['Elles', 'ont', 'deux', 'enfants.'], '«Elles ont deux enfants.»: avoir, tercera del plural.'),
    ],
  }),
  lesson('A1', {
    id: 'fr-a1-present', unitId: 'fr-a1-verbes', unitTitle: 'Primeros verbos', title: 'Presente de los verbos regulares',
    objectives: ['Conjugar verbos en -er, -ir (finir) y -re (vendre).', 'Saber qué terminaciones no se pronuncian.'],
    introduction: 'Nueve de cada diez verbos franceses terminan en -er y se conjugan igual que «parler».',
    explanation: '-er: je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent. Ojo: «parle», «parles» y «parlent» suenan igual; solo se oyen «parlons» y «parlez». -ir como finir: je finis, tu finis, il finit, nous finissons, vous finissez, ils finissent. -re como vendre: je vends, tu vends, il vend, nous vendons, vous vendez, ils vendent. Con «manger» y «commencer» cambia la ortografía: nous mangeons, nous commençons.',
    examples: [{ text: 'Je parle français et j\'habite à Lyon.', note: '«J\'habite»: la h es muda, «je» se apostrofa.' }, { text: 'Nous finissons à six heures.', note: 'Verbo en -ir con -iss-.' }, { text: 'Ils attendent le bus.', note: '-ent no se pronuncia: suena «atand».' }],
    exercises: [
      choice('pr-1', '«Nous ___ à huit heures.»', ['commencons', 'commençons', 'commençez'], 1, 'La c lleva cedilla delante de o: «commençons».'),
      choice('pr-2', '«Ils ___ leurs devoirs.»', ['finissent', 'finent', 'finisent'], 0, 'Finir, tercera del plural: «finissent».'),
      fill('pr-3', 'Completá con «aimer»: «J\'___ le chocolat.»', ['aime'], '«J\'aime»: «je» apostrofado delante de vocal.'),
      fill('pr-4', 'Completá con «répondre»: «Vous ___ au téléphone ?»', ['répondez'], '-re, segunda del plural: «vous répondez».'),
      order('pr-5', 'Ordená la frase.', ['Tu', 'regardes', 'la', 'télé', 'le', 'soir.'], '«Tu regardes la télé le soir.»'),
    ],
  }),
  lesson('A1', {
    id: 'fr-a1-contractions', unitId: 'fr-a1-verbes', unitTitle: 'Primeros verbos', title: 'Au, du, aux y la negación',
    objectives: ['Contraer «à» y «de» con «le» y «les».', 'Negar con «ne… pas».'],
    introduction: '«À le» y «de le» no existen: se contraen siempre. Y la negación francesa tiene dos piezas.',
    explanation: 'à + le = au (je vais au marché), à + les = aux (aux enfants); «à la» y «à l\'» no cambian. de + le = du (le prix du pain), de + les = des (la voiture des voisins); «de la» y «de l\'» no cambian. El partitivo usa las mismas formas para «algo de»: du pain, de la confiture, de l\'eau. La negación rodea al verbo: «je ne parle pas». Delante de vocal, «ne» se apostrofa: «je n\'aime pas». Al hablar, el «ne» muchas veces se cae: «je sais pas».',
    examples: [{ text: 'Je vais au cinéma et à la plage.', note: '«Au» para el masculino, «à la» sin cambios.' }, { text: 'Tu veux du café ?', note: 'Partitivo: «un poco de» café.' }, { text: 'Il n\'aime pas les tomates.', note: '«Ne» apostrofado delante de vocal.' }],
    exercises: [
      choice('ct-1', '«Je parle ___ professeur.»', ['à le', 'au', 'aux'], 1, 'à + le = au.'),
      choice('ct-2', '«C\'est la maison ___ voisins.»', ['de les', 'des', 'du'], 1, 'de + les = des.'),
      fill('ct-3', 'Negá la frase «Je mange de la viande»: «Je ___ mange pas de viande.»', ['ne'], 'La negación es «ne… pas»; después de la negación, el partitivo pasa a «de».'),
      fill('ct-4', 'Completá con el partitivo: «Je bois ___ eau.»', ['de l\''], 'Delante de vocal: «de l\'eau».'),
      order('ct-5', 'Ordená la frase.', ['Nous', 'n\'allons', 'pas', 'au', 'marché.'], '«Nous n\'allons pas au marché.»: ne… pas alrededor del verbo.'),
    ],
  }),
]

// ───────────────────────────── A2 ─────────────────────────────
const a2: LearningLesson[] = [
  lesson('A2', {
    id: 'fr-a2-passe-compose', unitId: 'fr-a2-passe', unitTitle: 'Contar el pasado', title: 'Passé composé: avoir o être',
    objectives: ['Formar el passé composé con «avoir» y con «être».', 'Hacer concordar el participio con «être».'],
    introduction: 'Es el pasado de la conversación: sirve tanto para «comí» como para «he comido».',
    explanation: 'Auxiliar en presente + participio: j\'ai mangé, tu as fini, il a vendu. Unos quince verbos de movimiento o cambio de estado van con «être»: aller, venir, arriver, partir, entrer, sortir, monter, descendre, tomber, rester, naître, mourir, devenir, revenir, rentrer, retourner. También todos los pronominales: je me suis levé. Con «être», el participio concuerda con el sujeto: elle est partie, nous sommes arrivés, elles sont allées. Participios irregulares frecuentes: fait, dit, pris, mis, vu, bu, eu, été, pu, voulu, su, lu, écrit.',
    examples: [{ text: 'Hier, j\'ai vu un film.', note: '«Voir» → «vu», con avoir.' }, { text: 'Marie est allée à Marseille.', note: 'Con être: «allée» concuerda con Marie.' }, { text: 'Nous nous sommes levés tôt.', note: 'Pronominal: siempre con être.' }],
    exercises: [
      choice('pc-1', '«Hier soir, nous ___ au restaurant.»', ['avons allé', 'sommes allés', 'sommes allé'], 1, '«Aller» va con être y concuerda en plural: «sommes allés».'),
      choice('pc-2', '«Elle ___ ses devoirs.»', ['a fait', 'est faite', 'a faite'], 0, '«Faire» va con avoir; sin objeto delante, el participio no cambia.'),
      fill('pc-3', 'Completá con «prendre»: «J\'ai ___ le train de 8 heures.»', ['pris'], 'Participio irregular: «pris».'),
      fill('pc-4', 'Completá con «partir»: «Mes amies sont ___ hier.»', ['parties'], 'Con être concuerda: femenino plural, «parties».'),
      order('pc-5', 'Ordená la frase.', ['Il', 'est', 'arrivé', 'en', 'retard.'], '«Arriver» va con être: «il est arrivé».'),
    ],
  }),
  lesson('A2', {
    id: 'fr-a2-imparfait', unitId: 'fr-a2-passe', unitTitle: 'Contar el pasado', title: 'Imparfait y passé composé',
    objectives: ['Formar el imparfait a partir de «nous».', 'Elegir entre imparfait y passé composé al narrar.'],
    introduction: 'Igual que en español: el imparfait describe y el passé composé cuenta lo que pasó.',
    explanation: 'Se toma la forma de «nous» del presente, se saca -ons y se agrega -ais, -ais, -ait, -ions, -iez, -aient: nous parlons → je parlais; nous finissons → je finissais; nous faisons → je faisais. La única excepción es «être»: j\'étais. Imparfait para costumbres, descripciones y acciones en curso (cuando era chico, hacía calor, estaba leyendo); passé composé para acciones puntuales que hacen avanzar la historia (de repente, sonó el teléfono).',
    examples: [{ text: 'Quand j\'étais petit, je jouais au foot.', note: 'Costumbre del pasado: imparfait.' }, { text: 'Je lisais quand le téléphone a sonné.', note: 'Acción en curso + acción puntual.' }, { text: 'Il faisait beau et la mer était calme.', note: 'Descripción: imparfait.' }],
    exercises: [
      choice('im-1', '«Quand nous étions jeunes, nous ___ à la plage tous les étés.»', ['allions', 'sommes allés', 'irons'], 0, 'Costumbre repetida: imparfait.'),
      choice('im-2', '«Je dormais quand tu ___.»', ['appelais', 'as appelé', 'appelles'], 1, 'Acción puntual que interrumpe: passé composé.'),
      fill('im-3', 'Completá con «faire» en imparfait: «Il ___ très froid.»', ['faisait'], 'Nous faisons → il faisait.'),
      fill('im-4', 'Completá con «être» en imparfait: «Nous ___ fatigués.»', ['étions'], '«Être» es la excepción: ét- + -ions.'),
      order('im-5', 'Ordená la frase.', ['Elle', 'regardait', 'la', 'télé', 'quand', 'je', 'suis', 'arrivé.'], 'Fondo en imparfait, acción puntual en passé composé.'),
    ],
  }),
  lesson('A2', {
    id: 'fr-a2-pronoms', unitId: 'fr-a2-pronoms', unitTitle: 'Pronombres', title: 'Le, la, lui, leur, y y en',
    objectives: ['Reemplazar objetos directos e indirectos por pronombres.', 'Usar «y» y «en».'],
    introduction: 'Los pronombres van delante del verbo, como en español, pero el francés tiene dos que el español no: «y» y «en».',
    explanation: 'Directos: me, te, le, la, nous, vous, les (je le vois, je les connais). Indirectos (con «à» + persona): me, te, lui, nous, vous, leur (je lui parle, je leur écris). «Y» reemplaza un lugar o «à» + cosa: tu vas à Paris ? Oui, j\'y vais. Tu penses à l\'examen ? J\'y pense. «En» reemplaza «de» + algo o una cantidad: tu veux du pain ? Oui, j\'en veux. J\'en ai deux. En el passé composé, el participio concuerda con el objeto directo que va antes: les clés, je les ai prises.',
    examples: [{ text: 'Paul ? Je le vois demain.', note: '«Le» = a Paul, objeto directo.' }, { text: 'J\'écris à mes parents → Je leur écris.', note: '«Leur» sin -s: es pronombre.' }, { text: 'Des pommes ? J\'en achète un kilo.', note: '«En» con una cantidad.' }],
    exercises: [
      choice('pn-1', '«Tu téléphones à ta mère ? Oui, je ___ téléphone ce soir.»', ['la', 'lui', 'leur'], 1, '«Téléphoner à quelqu\'un»: indirecto singular, «lui».'),
      choice('pn-2', '«Tu vas à la boulangerie ? Oui, j\'___ vais.»', ['en', 'y', 'le'], 1, 'Lugar con «à»: «y».'),
      fill('pn-3', 'Completá: «Tu as des frères ? Oui, j\'___ ai deux.»', ['en'], 'Cantidad: «en».'),
      fill('pn-4', 'Completá: «Ces livres, je ___ ai lus.»', ['les'], 'Directo plural: «les»; el participio concuerda: «lus».'),
      order('pn-5', 'Ordená la frase.', ['Je', 'leur', 'donne', 'des', 'bonbons.'], 'El pronombre va delante del verbo.'),
    ],
  }),
  lesson('A2', {
    id: 'fr-a2-futur', unitId: 'fr-a2-pronoms', unitTitle: 'Pronombres', title: 'Futur simple y futur proche',
    objectives: ['Formar el futuro simple.', 'Usar «aller» + infinitivo para el futuro cercano.'],
    introduction: 'Como en español, hay un futuro de todos los días («voy a viajar») y uno más formal o lejano («viajaré»).',
    explanation: 'Futur proche: aller en presente + infinitivo, sin «à»: je vais partir, nous allons manger. Futur simple: infinitivo + -ai, -as, -a, -ons, -ez, -ont: je parlerai, tu finiras. Los verbos en -re pierden la e: je prendrai. Raíces irregulares: être → ser-, avoir → aur-, aller → ir-, faire → fer-, venir → viendr-, pouvoir → pourr-, vouloir → voudr-, voir → verr-, savoir → saur-. Después de «quand», el francés usa futuro donde el español usa subjuntivo: «quand je serai grand» (cuando sea grande).',
    examples: [{ text: 'Ce soir, on va regarder un film.', note: 'Futur proche: plan cercano.' }, { text: 'L\'année prochaine, je serai à Paris.', note: '«Être» → «ser-».' }, { text: 'Je t\'appellerai quand j\'arriverai.', note: '«Quand» + futuro.' }],
    exercises: [
      choice('fu-1', '«Demain, nous ___ au musée.»', ['irons', 'allerons', 'irions'], 0, '«Aller» tiene la raíz «ir-»: «nous irons».'),
      choice('fu-2', '«Je vais ___ mes amis ce soir.»', ['à voir', 'voir', 'verrai'], 1, 'Futur proche sin «à»: «je vais voir».'),
      fill('fu-3', 'Completá con «avoir» en futuro: «Tu ___ le temps demain ?»', ['auras'], 'Raíz «aur-»: «tu auras».'),
      fill('fu-4', 'Completá con «faire» en futuro: «Il ___ beau ce week-end.»', ['fera'], 'Raíz «fer-»: «il fera».'),
      order('fu-5', 'Ordená la frase.', ['Quand', 'je', 'serai', 'grand,', 'je', 'voyagerai.'], '«Quand» + futuro, como «cuando sea grande».'),
    ],
  }),
]

// ───────────────────────────── B1 ─────────────────────────────
const b1: LearningLesson[] = [
  lesson('B1', {
    id: 'fr-b1-conditionnel', unitId: 'fr-b1-modes', unitTitle: 'Modos y matices', title: 'Conditionnel présent',
    objectives: ['Formar el condicional.', 'Usarlo para la cortesía y las hipótesis con «si» + imparfait.'],
    introduction: 'Se arma con la raíz del futuro y las terminaciones del imparfait.',
    explanation: 'Raíz del futuro + -ais, -ais, -ait, -ions, -iez, -aient: je parlerais, je serais, j\'aurais, je voudrais, je pourrais. Sirve para pedir con cortesía (je voudrais un café), dar consejos (tu devrais dormir) y para hipótesis: si + imparfait, conditionnel. Nunca va condicional después de «si»: «si j\'avais le temps», no «si j\'aurais».',
    examples: [{ text: 'Je voudrais une table pour deux.', note: 'Cortesía.' }, { text: 'Si j\'avais de l\'argent, je voyagerais.', note: 'Si + imparfait, condicional.' }, { text: 'Tu devrais appeler ta sœur.', note: 'Consejo.' }],
    exercises: [
      choice('co-1', '«Si j\'___ le temps, je viendrais.»', ['aurais', 'avais', 'ai eu'], 1, 'Después de «si» va imparfait, nunca condicional.'),
      choice('co-2', '«___-vous m\'aider, s\'il vous plaît ?»', ['Pourriez', 'Pouvriez', 'Pourrez'], 0, 'Raíz «pourr-» + -iez: «pourriez».'),
      fill('co-3', 'Completá con «aimer»: «J\'___ bien venir avec vous.»', ['aimerais'], 'Condicional de cortesía: «j\'aimerais».'),
      fill('co-4', 'Completá con «être»: «Ce ___ génial !»', ['serait'], 'Raíz «ser-» + -ait.'),
      order('co-5', 'Ordená la frase.', ['Si', 'tu', 'venais,', 'on', 'irait', 'au', 'cinéma.'], 'Si + imparfait, condicional.'),
    ],
  }),
  lesson('B1', {
    id: 'fr-b1-subjonctif', unitId: 'fr-b1-modes', unitTitle: 'Modos y matices', title: 'Subjonctif présent',
    objectives: ['Formar el subjuntivo a partir de «ils».', 'Reconocer las expresiones que lo exigen.'],
    introduction: 'El francés usa el subjuntivo en casi los mismos casos que el español, pero no después de «espérer» ni de «quand».',
    explanation: 'Se toma «ils» del presente, se saca -ent y se agrega -e, -es, -e, -ions, -iez, -ent: ils parlent → que je parle; ils finissent → que je finisse; ils viennent → que je vienne (nous venions). Irregulares: être (que je sois), avoir (que j\'aie), aller (que j\'aille), faire (que je fasse), pouvoir (que je puisse), savoir (que je sache), vouloir (que je veuille). Lo exigen: il faut que, je veux que, bien que, pour que, avant que, je suis content que. Diferencias con el español: «j\'espère que tu viendras» (indicativo) y «quand tu viendras» (futuro).',
    examples: [{ text: 'Il faut que tu viennes.', note: 'Obligación: subjuntivo.' }, { text: 'Je veux que vous soyez à l\'heure.', note: '«Être» irregular: «soyez».' }, { text: 'J\'espère qu\'il fera beau.', note: '«Espérer» va con indicativo, no como «ojalá».' }],
    exercises: [
      choice('su-1', '«Il faut que nous ___ tôt.»', ['partons', 'partions', 'partirons'], 1, 'Subjuntivo: nous partions.'),
      choice('su-2', '«J\'espère que tu ___ demain.»', ['viennes', 'viendras', 'venais'], 1, 'Con «espérer» va indicativo (futuro), distinto del español.'),
      fill('su-3', 'Completá con «faire»: «Je veux que tu ___ tes devoirs.»', ['fasses'], 'Irregular: que tu fasses.'),
      fill('su-4', 'Completá con «avoir»: «Bien qu\'il ___ raison, personne ne l\'écoute.»', ['ait'], '«Bien que» exige subjuntivo: qu\'il ait.'),
      order('su-5', 'Ordená la frase.', ['Je', 'suis', 'content', 'que', 'tu', 'sois', 'là.'], 'Emoción + que + subjuntivo.'),
    ],
  }),
  lesson('B1', {
    id: 'fr-b1-relatifs', unitId: 'fr-b1-phrases', unitTitle: 'Frases más largas', title: 'Qui, que, dont, où',
    objectives: ['Elegir el pronombre relativo según su función.', 'Usar «dont» con verbos que llevan «de».'],
    introduction: 'Donde el español casi siempre dice «que», el francés distingue cuatro relativos.',
    explanation: '«Qui» es el sujeto del verbo que sigue: l\'homme qui parle. «Que» es el objeto directo: le livre que je lis (se apostrofa: qu\'il lit). «Où» indica lugar o tiempo: la ville où j\'habite, le jour où on s\'est rencontrés. «Dont» reemplaza «de» + algo: le film dont je t\'ai parlé (parler de), la fille dont le père est médecin (cuyo).',
    examples: [{ text: 'C\'est le prof qui m\'a aidé.', note: '«Qui»: sujeto de «a aidé».' }, { text: 'La robe que tu portes est jolie.', note: '«Que»: objeto de «portes».' }, { text: 'Voilà le livre dont j\'ai besoin.', note: '«Avoir besoin de» → «dont».' }],
    exercises: [
      choice('re-1', '«Le restaurant ___ nous avons dîné était excellent.»', ['que', 'où', 'dont'], 1, 'Lugar: «où».'),
      choice('re-2', '«C\'est un sujet ___ on parle beaucoup.»', ['que', 'dont', 'qui'], 1, '«Parler de» → «dont».'),
      fill('re-3', 'Completá: «La femme ___ habite ici est italienne.»', ['qui'], 'Sujeto de «habite»: «qui».'),
      fill('re-4', 'Completá: «Le gâteau ___ tu as fait est délicieux.»', ['que'], 'Objeto directo de «as fait»: «que».'),
      order('re-5', 'Ordená la frase.', ['C\'est', 'la', 'ville', 'où', 'je', 'suis', 'né.'], '«Où» para el lugar.'),
    ],
  }),
  lesson('B1', {
    id: 'fr-b1-comparatifs', unitId: 'fr-b1-phrases', unitTitle: 'Frases más largas', title: 'Comparativos: meilleur, mieux, pire',
    objectives: ['Comparar con plus, moins y aussi.', 'Distinguir «meilleur» (adjetivo) de «mieux» (adverbio).'],
    introduction: 'Como en español, «bueno» y «bien» tienen comparativos irregulares; en francés además son dos palabras distintas.',
    explanation: 'Plus / moins / aussi + adjetivo + que: plus grand que, aussi cher que. Con verbos: autant que (il travaille autant que toi). Bon → meilleur (adjetivo, concuerda: une meilleure idée). Bien → mieux (adverbio, invariable: elle chante mieux). «Plus bon» no existe. Mauvais → pire o plus mauvais. Superlativo: le/la/les plus + adjetivo: la plus belle ville, le meilleur restaurant.',
    examples: [{ text: 'Ce gâteau est meilleur que l\'autre.', note: '«Meilleur»: adjetivo de «gâteau».' }, { text: 'Tu parles mieux français que moi.', note: '«Mieux»: modifica al verbo.' }, { text: 'C\'est la plus belle plage de la région.', note: 'Superlativo.' }],
    exercises: [
      choice('cp-1', '«Ce vin est ___ que celui d\'hier.»', ['plus bon', 'meilleur', 'mieux'], 1, 'Comparativo de «bon»: «meilleur».'),
      choice('cp-2', '«Elle danse ___ que sa sœur.»', ['meilleure', 'mieux', 'plus bien'], 1, 'Modifica a «danse»: «mieux».'),
      fill('cp-3', 'Completá con el superlativo: «C\'est ___ meilleure pizza de Paris.»', ['la'], '«Pizza» es femenina: «la meilleure».'),
      fill('cp-4', 'Completá: «Mon frère est aussi grand ___ moi.»', ['que'], 'aussi + adjetivo + que.'),
      order('cp-5', 'Ordená la frase.', ['Paris', 'est', 'plus', 'grand', 'que', 'Lyon.'], 'plus + adjetivo + que.'),
    ],
  }),
]

// ───────────────────────────── B2 ─────────────────────────────
const b2: LearningLesson[] = [
  lesson('B2', {
    id: 'fr-b2-hypothese', unitId: 'fr-b2-recit', unitTitle: 'Hipótesis y narración', title: 'Hipótesis en el pasado',
    objectives: ['Formar el plus-que-parfait y el conditionnel passé.', 'Expresar lo que habría pasado.'],
    introduction: '«Si me lo hubieras dicho, te habría ayudado»: en francés no hay subjuntivo en esta frase.',
    explanation: 'Plus-que-parfait: avoir o être en imparfait + participio (j\'avais fini, elle était partie). Conditionnel passé: avoir o être en condicional + participio (j\'aurais aidé, nous serions venus). Hipótesis irreal del pasado: si + plus-que-parfait, conditionnel passé: «Si tu me l\'avais dit, je t\'aurais aidé». Para un reproche o un arrepentimiento: «J\'aurais dû partir plus tôt» (debería haber salido antes).',
    examples: [{ text: 'Si j\'avais su, je serais venu.', note: 'Si + plus-que-parfait, conditionnel passé.' }, { text: 'Tu aurais pu me prévenir !', note: 'Reproche.' }, { text: 'Quand je suis arrivé, le film avait commencé.', note: 'Plus-que-parfait: algo anterior a otro pasado.' }],
    exercises: [
      choice('hy-1', '«Si tu étais venu, tu ___ .»', ['te serais amusé', 'te amuserais', 't\'étais amusé'], 0, 'Conditionnel passé de un pronominal: «tu te serais amusé».'),
      choice('hy-2', '«Si elle ___ le train, elle serait arrivée à l\'heure.»', ['aurait pris', 'avait pris', 'a pris'], 1, 'Después de «si»: plus-que-parfait.'),
      fill('hy-3', 'Completá con «devoir»: «J\'aurais ___ t\'écouter.»', ['dû'], 'Participio de devoir: «dû».'),
      fill('hy-4', 'Completá con «partir» en plus-que-parfait: «Quand je suis arrivé, ils étaient déjà ___.»', ['partis'], 'Con être concuerda: «partis».'),
      order('hy-5', 'Ordená la frase.', ['Si', 'j\'avais', 'su,', 'je', 'serais', 'resté.'], 'Si + plus-que-parfait, conditionnel passé.'),
    ],
  }),
  lesson('B2', {
    id: 'fr-b2-passe-simple', unitId: 'fr-b2-recit', unitTitle: 'Hipótesis y narración', title: 'Passé simple: reconocerlo al leer',
    objectives: ['Reconocer el passé simple en novelas y artículos.', 'Asociar las formas frecuentes con su infinitivo.'],
    introduction: 'En la conversación ya no se usa, pero aparece en todas las novelas y cuentos. Alcanza con reconocerlo.',
    explanation: 'Se usa sobre todo en tercera persona. Verbos en -er: il parla, ils parlèrent. En -ir y -re: il finit, il vendit, ils vendirent. Irregulares frecuentes: il fut (être), il eut (avoir), il fit (faire), il dit (dire), il prit (prendre), il vit (voir), il vint (venir), il put (pouvoir), il sut (savoir), il mit (mettre). En una narración, el passé simple ocupa el lugar del passé composé y el imparfait sigue describiendo.',
    examples: [{ text: 'Il ouvrit la porte et entra.', note: 'ouvrir → ouvrit, entrer → entra.' }, { text: 'Elle fut surprise et ne dit rien.', note: 'être → fut, dire → dit.' }, { text: 'Ils vinrent le lendemain.', note: 'venir → vinrent.' }],
    exercises: [
      choice('ps-1', '¿De qué verbo es «il fit»?', ['finir', 'faire', 'falloir'], 1, '«Fit» es el passé simple de «faire».'),
      choice('ps-2', '¿Qué forma es el passé simple de «avoir», tercera persona?', ['il eut', 'il avait', 'il aurait'], 0, '«Il eut» (tuvo).'),
      fill('ps-3', 'Escribí el infinitivo de «elle vit» en «Elle vit la mer pour la première fois».', ['voir'], 'Acá «vit» es «vio»: passé simple de «voir». (También existe «elle vit» = vive, presente de «vivre»).'),
      fill('ps-4', 'Escribí el infinitivo de «ils prirent».', ['prendre'], '«Prirent» = tomaron.'),
      order('ps-5', 'Ordená la frase.', ['Il', 'prit', 'son', 'manteau', 'et', 'sortit.'], 'Dos acciones sucesivas en passé simple.'),
    ],
  }),
  lesson('B2', {
    id: 'fr-b2-passif', unitId: 'fr-b2-registre', unitTitle: 'Registro formal', title: 'La voz pasiva y «on»',
    objectives: ['Formar la pasiva con «être» + participio.', 'Usar «on» en lugar del «se» impersonal del español.'],
    introduction: 'El francés no tiene «se venden casas»: usa la pasiva o, más a menudo, «on».',
    explanation: 'Pasiva: être en el tiempo que corresponda + participio que concuerda con el sujeto, y «par» para el agente: «La décision a été prise par le directeur». «Se» impersonal del español → «on»: «on parle français» (se habla francés), «on m\'a dit» (me dijeron). En la charla, «on» también reemplaza a «nous»: «on y va ?». Algunos verbos pronominales tienen sentido pasivo: «ça se mange froid», «ce livre se vend bien».',
    examples: [{ text: 'Le musée a été construit en 1900.', note: 'Pasiva en passé composé.' }, { text: 'Ici, on parle anglais.', note: '«On» = se impersonal.' }, { text: 'Les résultats seront publiés demain.', note: 'Pasiva en futuro; «publiés» concuerda.' }],
    exercises: [
      choice('pa-1', '«La réunion ___ reportée à cause de la grève.»', ['a été', 'est été', 'a eu'], 0, 'Pasiva en passé composé: «a été» + participio.'),
      choice('pa-2', '¿Cómo se dice «se dice que es caro»?', ['Se dit que c\'est cher.', 'On dit que c\'est cher.', 'Il se dit que est cher.'], 1, '«Se» impersonal → «on».'),
      fill('pa-3', 'Completá: «Ces maisons ont été ___ (vendre) l\'an dernier.»', ['vendues'], 'El participio concuerda con «maisons»: femenino plural.'),
      fill('pa-4', 'Completá: «Le tableau a été peint ___ Monet.»', ['par'], 'El agente va con «par».'),
      order('pa-5', 'Ordená la frase.', ['Le', 'gâteau', 'a', 'été', 'mangé', 'par', 'les', 'enfants.'], 'Pasiva con agente.'),
    ],
  }),
  lesson('B2', {
    id: 'fr-b2-connecteurs', unitId: 'fr-b2-registre', unitTitle: 'Registro formal', title: 'Conectores: pourtant, bien que, afin que',
    objectives: ['Usar conectores de concesión, causa y finalidad.', 'Saber cuáles piden subjuntivo.'],
    introduction: 'Los conectores dan el tono de un texto formal y algunos cambian el modo del verbo.',
    explanation: 'Concesión: pourtant, cependant, toutefois (sin embargo) con indicativo; bien que y quoique con subjuntivo; même si con indicativo. Causa: parce que (respuesta a «pourquoi»), puisque (causa conocida), comme (al comienzo de la frase), car (escrito). Finalidad: pour + infinitivo; pour que y afin que + subjuntivo. Consecuencia: donc, c\'est pourquoi, si bien que.',
    examples: [{ text: 'Bien qu\'il soit tard, on continue.', note: '«Bien que» + subjuntivo.' }, { text: 'Il pleuvait ; pourtant, nous sommes sortis.', note: '«Pourtant» = sin embargo.' }, { text: 'Je parle lentement pour que tout le monde comprenne.', note: '«Pour que» + subjuntivo.' }],
    exercises: [
      choice('cn-1', '«___ il était fatigué, il a fini son travail.»', ['Comme', 'Bien qu\'', 'Même si'], 2, '«Même si» va con indicativo («était»); «bien qu\'» pediría subjuntivo.'),
      choice('cn-2', '«Je t\'explique afin que tu ___ .»', ['comprends', 'comprennes', 'comprendras'], 1, '«Afin que» exige subjuntivo.'),
      fill('cn-3', 'Completá con un conector de causa al comienzo: «___ je n\'avais pas la clé, j\'ai appelé le gardien.»', ['comme', 'puisque'], 'Causa al comienzo de la frase: «comme» o «puisque».'),
      fill('cn-4', 'Completá con «être»: «Tu peux venir, à condition que tu ___ à l\'heure.»', ['sois'], '«À condition que» exige subjuntivo: «sois».'),
      order('cn-5', 'Ordená la frase.', ['Il', 'était', 'tard;', 'pourtant,', 'nous', 'avons', 'continué.'], '«Pourtant» = sin embargo.'),
    ],
  }),
]

const course = (level: StudyLevel, title: string, description: string, lessons: LearningLesson[]): LearningCourse => Object.freeze({
  id: 'fr-' + level.toLowerCase(), languageId: 'fr', variantId: 'fr-FR', level, title, description,
  unitIds: Object.freeze([...new Set(lessons.map((item) => item.unitId))]), lessons: Object.freeze(lessons),
})

export const frenchCourses: readonly LearningCourse[] = Object.freeze([
  course('A1', 'Francés A1 · Primeros pasos', 'Artículos, être y avoir, presente regular, au y du, y la negación.', a1),
  course('A2', 'Francés A2 · Contar el pasado', 'Passé composé, imparfait, pronombres con y y en, y futuro.', a2),
  course('B1', 'Francés B1 · Matices', 'Condicional, subjuntivo, relativos y comparativos.', b1),
  course('B2', 'Francés B2 · Registro y narración', 'Hipótesis en el pasado, passé simple, pasiva y conectores.', b2),
])
