import type { StudyLevel } from '../../languages/types.ts'
import type { ChoiceExercise, FillExercise, LearningCourse, LearningLesson, OrderExercise } from './types.ts'

/** Cursos de portugués de Brasil (pt-BR) para hispanohablantes rioplatenses, de A1 a B2. */

const references = Object.freeze([
  { label: 'Michaelis – Dicionário Brasileiro da Língua Portuguesa', url: 'https://michaelis.uol.com.br/' },
  { label: 'Academia Brasileira de Letras – Nossa língua', url: 'https://www.academia.org.br/nossa-lingua' },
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
const lesson = (level: StudyLevel, input: LessonInput): LearningLesson => Object.freeze({ ...input, languageId: 'pt-BR', variantId: 'pt-BR', level, references })

// ───────────────────────────── A1 ─────────────────────────────
const a1: LearningLesson[] = [
  lesson('A1', {
    id: 'pt-a1-artigos', unitId: 'pt-a1-bases', unitTitle: 'Las bases', title: 'Artículos y contracciones: no, na, do, da, ao, pelo',
    objectives: ['Usar los artículos o, a, os, as y um, uma.', 'Fundir la preposición con el artículo: no, na, do, da, ao, à, pelo, pela.'],
    introduction: 'Los artículos se parecen a los del español, pero en portugués la preposición y el artículo casi nunca van separados: se funden en una sola palabra.',
    explanation: 'Definidos: «o, a, os, as». Indefinidos: «um, uma, uns, umas». Cuando una preposición queda delante de un artículo, se contraen siempre: em + o = «no», em + a = «na»; de + o = «do», de + a = «da»; a + o = «ao», a + a = «à» (con acento grave); por + o = «pelo», por + a = «pela». Los plurales siguen la misma lógica: «nos, das, aos, pelas». Los países suelen llevar artículo («o Brasil», «a Argentina», «os Estados Unidos»); las ciudades en general no («em Curitiba»), salvo algunas como «o Rio de Janeiro».',
    examples: [{ text: 'Eu moro no Brasil.', note: 'em + o Brasil = «no Brasil». En español no hay contracción: «en Brasil».' }, { text: 'O livro da Ana está na mesa.', note: 'de + a = «da»; em + a = «na».' }, { text: 'Vou ao mercado pela manhã.', note: 'a + o = «ao»; por + a = «pela».' }],
    exercises: [
      choice('art-1', 'Completá: «Eu moro ___ Argentina.»', ['em', 'na', 'no'], 1, '«Argentina» lleva artículo femenino: em + a = «na Argentina».'),
      choice('art-2', 'Completá: «Esse é o carro ___ meu pai.»', ['de', 'do', 'da'], 1, 'de + o = «do»: «o carro do meu pai».'),
      fill('art-3', 'Completá con la contracción: «Vou ___ cinema hoje.»', ['ao'], 'a + o = «ao»: «vou ao cinema».'),
      fill('art-4', 'Completá con la contracción: «Ela passou ___ praça.»', ['pela'], 'por + a = «pela»: «passou pela praça».'),
      order('art-5', 'Ordená la frase.', ['O', 'gato', 'está', 'na', 'cozinha.'], '«Na cozinha» = en la cocina (em + a).'),
    ],
  }),
  lesson('A1', {
    id: 'pt-a1-ser-estar', unitId: 'pt-a1-bases', unitTitle: 'Las bases', title: 'Ser, estar y ficar',
    objectives: ['Conjugar «ser» y «estar» en presente.', 'Usar «ficar» para decir dónde queda algo y cómo se pone alguien.'],
    introduction: '«Ser» y «estar» se reparten casi igual que en español. La novedad es «ficar», un verbo que el portugués usa todo el tiempo.',
    explanation: 'Ser: «eu sou, você é, ele é, nós somos, eles são». Estar: «eu estou, você está, ele está, nós estamos, eles estão»; en la conversación se acortan a «tô, tá, tamos, tão». «Ser» va con identidad, origen, profesión y eventos («A festa é na casa da Júlia»); «estar», con estados y lugares donde alguien está por ahora. «Ficar» tiene dos usos centrales: dónde queda algo que no se mueve («O banco fica na esquina») y cambios de estado, como «ponerse» («Ela ficou feliz»). También significa «quedarse»: «Vou ficar em casa».',
    examples: [{ text: 'Eu sou argentino, mas estou no Brasil.', note: 'Origen con «ser»; lugar momentáneo con «estar».' }, { text: 'O banco fica na esquina.', note: 'Para lo que no se mueve, «ficar» (o «ser»): queda en la esquina.' }, { text: 'Tô cansado hoje.', note: '«Tô» es «estou» en la conversación.' }],
    exercises: [
      choice('se-1', 'Completá: «Eu ___ argentino.»', ['sou', 'estou', 'fico'], 0, 'El origen va con «ser»: «eu sou argentino».'),
      choice('se-2', 'Completá: «Hoje eu ___ cansado.»', ['sou', 'estou', 'são'], 1, 'Un estado del momento va con «estar»: «estou cansado».'),
      fill('se-3', 'Completá con «ser»: «Nós ___ brasileiros.»', ['somos'], '«Nós somos».'),
      fill('se-4', 'Completá con «estar»: «Eles ___ em casa agora.»', ['estão', 'tão'], '«Eles estão» (en la conversación, «tão»).'),
      order('se-5', 'Ordená la frase.', ['O', 'banco', 'fica', 'na', 'esquina.'], '«Ficar» dice dónde queda un lugar.'),
    ],
  }),
  lesson('A1', {
    id: 'pt-a1-presente', unitId: 'pt-a1-verbos', unitTitle: 'Primeros verbos', title: 'Presente de los verbos regulares',
    objectives: ['Conjugar verbos en -ar, -er e -ir.', 'Negar y preguntar sin cambiar el orden de la frase.'],
    introduction: 'El presente tiene menos formas que en español: «você», «ele» y «ela» comparten una, y «vocês» y «eles» comparten otra.',
    explanation: 'Verbos en -ar (falar): «eu falo, você fala, ele fala, nós falamos, eles falam». En -er (comer): «como, come, come, comemos, comem». En -ir (abrir): «abro, abre, abre, abrimos, abrem». La forma de «nós» siempre termina en «-mos» y la de «eles / vocês» en «-m». Para negar se pone «não» delante del verbo: «Eu não falo alemão». Para preguntar no se cambia el orden, solo la entonación: «Você fala português?». No hay signo de apertura «¿».',
    examples: [{ text: 'Você fala português?', note: 'Pregunta con el mismo orden que la afirmación.' }, { text: 'Nós moramos em Curitiba.', note: '«Morar» = vivir en un lugar.' }, { text: 'Eu não bebo café à noite.', note: '«Não» va delante del verbo.' }],
    exercises: [
      choice('pr-1', 'Completá: «Você ___ português?»', ['falo', 'fala', 'falam'], 1, 'Con «você» el verbo va en tercera del singular: «você fala».'),
      choice('pr-2', 'Completá: «Nós ___ em São Paulo.»', ['moramos', 'moram', 'mora'], 0, '«Nós» termina en «-mos»: «moramos».'),
      fill('pr-3', 'Completá con «comer»: «Eu ___ arroz e feijão.»', ['como'], '«Eu como».'),
      fill('pr-4', 'Completá con «abrir»: «Eles ___ a loja às nove.»', ['abrem'], '«Eles abrem»: la tercera del plural termina en «-m».'),
      order('pr-5', 'Ordená la frase.', ['Eu', 'não', 'bebo', 'café', 'à', 'noite.'], '«Não» va delante del verbo.'),
    ],
  }),
  lesson('A1', {
    id: 'pt-a1-voce-a-gente', unitId: 'pt-a1-verbos', unitTitle: 'Primeros verbos', title: 'Você, tu y a gente',
    objectives: ['Elegir entre «você», «tu» y «o senhor / a senhora».', 'Usar «a gente» como «nosotros» con el verbo en singular.'],
    introduction: 'En Brasil casi no se usan las formas de «tú» ni de «vosotros». Dos expresiones hacen casi todo el trabajo: «você» y «a gente».',
    explanation: '«Você» es el trato corriente en la mayor parte de Brasil y lleva el verbo en tercera persona: «você fala». En el sur (Rio Grande do Sul, Santa Catarina y parte de Paraná) se oye mucho «tu», y al hablar suele ir con la misma forma que «você»: «tu vai?». Para el trato de respeto se usa «o senhor» o «a senhora», también con tercera persona. «A gente» significa «nosotros» y es más frecuente que «nós» en la conversación; el verbo va en tercera del singular: «a gente vai», nunca «a gente vamos». El plural de «você» es «vocês».',
    examples: [{ text: 'A gente mora em Curitiba.', note: '= «Nós moramos em Curitiba».' }, { text: 'O senhor precisa de ajuda?', note: 'Trato de respeto, con verbo en tercera persona.' }, { text: 'Vocês falam espanhol?', note: '«Vocês» es el único «ustedes».' }],
    exercises: [
      choice('vg-1', 'Completá: «A gente ___ ao cinema hoje.»', ['vamos', 'vai', 'vão'], 1, '«A gente» lleva el verbo en tercera del singular: «a gente vai».'),
      choice('vg-2', '¿Qué significa «a gente» en «A gente fala depois»?', ['la gente (ellos)', 'nosotros', 'ustedes'], 1, '«A gente» = nosotros. «La gente» es «as pessoas».'),
      fill('vg-3', 'Completá con «morar»: «Vocês ___ aqui?»', ['moram'], '«Vocês moram».'),
      choice('vg-4', 'Para hablarle con respeto a una persona mayor usás:', ['tu', 'você', 'o senhor / a senhora'], 2, '«O senhor» y «a senhora» son el trato de respeto.'),
      order('vg-5', 'Ordená la frase.', ['A', 'gente', 'mora', 'em', 'Curitiba.'], '«A gente mora» = nosotros vivimos.'),
    ],
  }),
]

// ───────────────────────────── A2 ─────────────────────────────
const a2: LearningLesson[] = [
  lesson('A2', {
    id: 'pt-a2-perfeito', unitId: 'pt-a2-passado', unitTitle: 'Contar el pasado', title: 'Pretérito perfeito',
    objectives: ['Conjugar el pasado de los verbos regulares.', 'Reconocer los irregulares más usados: fui, tive, fiz, estive.'],
    introduction: 'Es el pasado de todos los días. En Brasil cubre también lo que en otros idiomas se dice con «he hecho».',
    explanation: 'Verbos en -ar: «falei, falou, falou, falamos, falaram». En -er: «comi, comeu, comeu, comemos, comeram». En -ir: «abri, abriu, abriu, abrimos, abriram». «Ser» e «ir» comparten el pasado: «fui, foi, foi, fomos, foram». Otros irregulares: ter («tive, teve, tivemos, tiveram»), fazer («fiz, fez, fizemos, fizeram»), estar («estive, esteve»). Los verbos en -car, -gar y -çar cambian la letra en «eu»: «fiquei, cheguei, comecei». Atención: «tenho estudado» no es «he estudiado» sino «vengo estudiando últimamente». Para «¿ya comiste?» se dice «Você já comeu?».',
    examples: [{ text: 'Ontem eu falei com a Marina.', note: '«Falei»: primera persona de -ar.' }, { text: 'Você já comeu?', note: 'Como en el rioplatense: «¿ya comiste?».' }, { text: 'Nós fomos à praia no sábado.', note: '«Fomos» sirve para «ir» y para «ser».' }],
    exercises: [
      choice('pf-1', 'Completá: «Ontem eu ___ com a Marina.»', ['falei', 'falou', 'falava'], 0, '«Eu falei»: pasado terminado, primera persona.'),
      choice('pf-2', '¿Cómo se dice «¿Ya comiste?»', ['Você já comi?', 'Você já comeu?', 'Você já tem comido?'], 1, 'Se usa el pretérito perfeito: «Você já comeu?».'),
      fill('pf-3', 'Completá con «ir»: «Nós ___ à praia no sábado.»', ['fomos'], '«Nós fomos».'),
      fill('pf-4', 'Completá con «fazer»: «Ela ___ um bolo.»', ['fez'], '«Ela fez» (irregular).'),
      order('pf-5', 'Ordená la frase.', ['Eu', 'cheguei', 'em', 'casa', 'tarde.'], '«Cheguei» lleva «gu» para mantener el sonido de «chegar».'),
    ],
  }),
  lesson('A2', {
    id: 'pt-a2-imperfeito', unitId: 'pt-a2-passado', unitTitle: 'Contar el pasado', title: 'Pretérito imperfeito',
    objectives: ['Conjugar el imperfeito regular y los cuatro irregulares.', 'Elegir entre perfeito e imperfeito.'],
    introduction: 'Se usa como el imperfecto del español: hábitos, descripciones y lo que estaba pasando cuando ocurrió otra cosa.',
    explanation: 'Verbos en -ar: «falava, falava, falava, falávamos, falavam». En -er e -ir: «comia, comia, comia, comíamos, comiam». Solo cuatro verbos son irregulares: ser («era»), ter («tinha»), vir («vinha») y pôr («punha»). Va con hábitos del pasado («Antes ele fumava muito»), descripciones («A casa era grande») y acciones en curso que otra interrumpe («Eu dormia quando o telefone tocou»). También suaviza un pedido: «Eu queria um café» es la forma amable de pedir.',
    examples: [{ text: 'Quando eu era criança, morava em Córdoba.', note: 'Descripción y hábito: dos imperfeitos.' }, { text: 'Eu dormia quando o telefone tocou.', note: 'En curso («dormia») e interrupción («tocou»).' }, { text: 'Eu queria um suco de laranja.', note: 'Pedido amable.' }],
    exercises: [
      choice('im-1', 'Completá: «Quando eu ___ criança, morava em Córdoba.»', ['fui', 'era', 'estive'], 1, 'Descripción en el pasado: «era» (imperfeito de «ser»).'),
      choice('im-2', 'Completá: «Eu ___ quando o telefone tocou.»', ['dormi', 'dormia', 'durmo'], 1, 'Acción en curso: «dormia».'),
      fill('im-3', 'Completá con «ter»: «Nós ___ um cachorro.»', ['tínhamos'], '«Nós tínhamos» (irregular, con tilde).'),
      fill('im-4', 'Completá con «fumar»: «Antes ele ___ muito.»', ['fumava'], 'Hábito del pasado: «fumava».'),
      order('im-5', 'Ordená la frase.', ['Eu', 'queria', 'um', 'suco', 'de', 'laranja.'], '«Queria» suaviza el pedido.'),
    ],
  }),
  lesson('A2', {
    id: 'pt-a2-futuro-gerundio', unitId: 'pt-a2-agora', unitTitle: 'Ahora y después', title: 'Futuro con «ir» y «estar» + gerundio',
    objectives: ['Hablar del futuro con «ir» + infinitivo, sin «a».', 'Decir lo que está pasando con «estar» + gerundio.'],
    introduction: 'Dos construcciones muy parecidas a las del español rioplatense, con una trampa: en portugués no hay «a» entre «ir» y el verbo.',
    explanation: 'Futuro: «ir» en presente («vou, vai, vai, vamos, vão») + infinitivo, sin preposición: «Amanhã eu vou viajar», nunca «vou a viajar». El futuro de una sola palabra («viajarei») existe, pero queda para la escritura formal. Para lo que está pasando ahora se usa «estar» + gerundio, que termina en «-ando», «-endo» o «-indo»: «estou falando», «está chovendo», «estão dormindo». En Portugal dirían «estou a falar»; en Brasil el gerundio se usa muchísimo.',
    examples: [{ text: 'Amanhã eu vou viajar.', note: 'Sin «a» entre «vou» y «viajar».' }, { text: 'O que você está fazendo?', note: '«Fazendo»: gerundio de «fazer».' }, { text: 'Está chovendo muito.', note: 'Lo que pasa en este momento.' }],
    exercises: [
      choice('fg-1', 'Completá: «Amanhã eu ___ viajar.»', ['vou a', 'vou', 'vai'], 1, '«Ir» + infinitivo va sin «a»: «vou viajar».'),
      choice('fg-2', 'Completá: «Agora ela está ___.»', ['trabalhar', 'trabalhando', 'trabalhado'], 1, '«Estar» + gerundio: «está trabalhando».'),
      fill('fg-3', 'Completá con «ir»: «Nós ___ jantar fora hoje.»', ['vamos'], '«Nós vamos jantar».'),
      fill('fg-4', 'Completá con el gerundio de «chover»: «Está ___ muito.»', ['chovendo'], 'Los verbos en -er hacen el gerundio en «-endo».'),
      order('fg-5', 'Ordená la frase.', ['O', 'que', 'você', 'está', 'fazendo?'], 'Pregunta con el mismo orden que una afirmación.'),
    ],
  }),
  lesson('A2', {
    id: 'pt-a2-pronomes', unitId: 'pt-a2-agora', unitTitle: 'Ahora y después', title: 'Pronombres de objeto: me, te, o, a, lhe',
    objectives: ['Colocar el pronombre delante del verbo, como se habla en Brasil.', 'Distinguir la forma cuidada («eu a vi») de la coloquial («eu vi ela»).'],
    introduction: 'Acá el portugués de Brasil se aleja de los libros: lo que se escribe en un texto formal y lo que se dice en la calle no coinciden.',
    explanation: 'Los pronombres son «me, te, o / a, lhe, nos, os / as, lhes». En la conversación brasileña van delante del verbo, incluso al empezar la frase: «Me dá um copo d\'água». La gramática tradicional pide «Dê-me», que hoy suena a texto escrito. Para la tercera persona, la forma cuidada es «Eu o vi» o «Eu a vi»; al hablar se dice «Eu vi ele» o «Eu vi ela», y nadie lo siente raro. «Te» se usa aunque trates a la persona de «você»: «Eu te amo», «Te ligo amanhã». Con dos verbos, el pronombre va en el medio: «Vou te ligar».',
    examples: [{ text: 'Me dá um copo d\'água, por favor.', note: 'Pronombre delante del verbo: así se habla.' }, { text: 'Eu a vi ontem. / Eu vi ela ontem.', note: 'Forma escrita y forma hablada.' }, { text: 'Vou te ligar amanhã.', note: 'Entre los dos verbos.' }],
    exercises: [
      choice('pn-1', 'En la conversación de todos los días: «___ um copo d\'água, por favor.»', ['Dá-me', 'Me dá', 'Dá eu'], 1, 'En Brasil el pronombre va delante: «Me dá».'),
      choice('pn-2', '¿Cuál es la forma cuidada, para escribir, de «Eu vi ela»?', ['Eu a vi', 'Eu lhe vi', 'Eu vi a'], 0, 'El objeto directo femenino es «a»: «Eu a vi».'),
      fill('pn-3', 'Completá con el pronombre (a vos): «Eu ___ amo.»', ['te'], '«Eu te amo».'),
      choice('pn-4', 'Completá: «Vou ___ ligar amanhã.»', ['te', 'tu', 'ti'], 0, 'El pronombre de objeto es «te»: «vou te ligar».'),
      order('pn-5', 'Ordená la frase.', ['Você', 'me', 'ajuda', 'com', 'isso?'], '«Me» va delante de «ajuda».'),
    ],
  }),
]

// ───────────────────────────── B1 ─────────────────────────────
const b1: LearningLesson[] = [
  lesson('B1', {
    id: 'pt-b1-condicional', unitId: 'pt-b1-modos', unitTitle: 'Modos y matices', title: 'Futuro do pretérito (condicional)',
    objectives: ['Formar el condicional a partir del infinitivo.', 'Pedir con cortesía y plantear hipótesis.'],
    introduction: 'Es el condicional del español, con otro nombre: «futuro do pretérito».',
    explanation: 'Se forma con el infinitivo entero más «-ia, -ia, -ia, -íamos, -iam»: «falaria, comeria, abriria». Solo tres verbos acortan la raíz: fazer («faria»), dizer («diria») y trazer («traria»). Sirve para pedir con cortesía («Eu gostaria de um café», «Você poderia me ajudar?») y para la consecuencia de una hipótesis («Eu viajaria mais se tivesse tempo»). En la conversación, el imperfeito lo reemplaza muy seguido: «Eu queria um café», «Se eu pudesse, eu ia».',
    examples: [{ text: 'Eu gostaria de um café, por favor.', note: 'Pedido cortés. «Gostar» siempre con «de».' }, { text: 'Você poderia me ajudar?', note: 'Más amable que «Você pode…?».' }, { text: 'Eu viajaria mais se tivesse tempo.', note: 'Consecuencia de una hipótesis.' }],
    exercises: [
      choice('cd-1', 'Completá el pedido cortés: «Eu ___ de um café, por favor.»', ['gostei', 'gostaria', 'gosto'], 1, 'El condicional de cortesía: «gostaria».'),
      choice('cd-2', '¿Cuál es el condicional de «fazer» para «eu»?', ['fazeria', 'faria', 'fizeria'], 1, '«Fazer» acorta la raíz: «faria».'),
      fill('cd-3', 'Completá con «poder»: «Você ___ me ajudar?»', ['poderia'], 'Infinitivo + «-ia»: «poderia».'),
      fill('cd-4', 'Completá con «dizer»: «Nós ___ a verdade.»', ['diríamos'], '«Dizer» acorta la raíz y «nós» lleva tilde: «diríamos».'),
      order('cd-5', 'Ordená la frase.', ['Eu', 'viajaria', 'mais', 'se', 'tivesse', 'tempo.'], 'Condicional + «se» + imperfeito do subjuntivo.'),
    ],
  }),
  lesson('B1', {
    id: 'pt-b1-subjuntivo', unitId: 'pt-b1-modos', unitTitle: 'Modos y matices', title: 'Presente do subjuntivo',
    objectives: ['Formar el subjuntivo a partir de la forma de «eu».', 'Usarlo después de «espero que», «talvez» y «tomara que».'],
    introduction: 'Funciona casi como en español. Lo que cambia son algunas expresiones que lo piden, como «tomara que» (ojalá).',
    explanation: 'Se parte de la forma de «eu» del presente y se cambia la vocal: los verbos en -ar pasan a «-e» («falo → fale») y los verbos en -er e -ir pasan a «-a» («como → coma», «abro → abra»). Por eso los irregulares en «eu» lo son también acá: «tenho → tenha», «faço → faça», «venho → venha», «digo → diga». Totalmente irregulares: ser («seja»), estar («esteja»), ir («vá»), dar («dê»), saber («saiba»), querer («queira»). Se usa después de «espero que», «quero que», «é importante que», «talvez», «tomara que» y «embora».',
    examples: [{ text: 'Espero que você esteja bem.', note: 'Deseo: subjuntivo de «estar».' }, { text: 'Talvez ele venha amanhã.', note: '«Talvez» delante del verbo pide subjuntivo.' }, { text: 'Tomara que faça sol!', note: '«Tomara que» = ojalá.' }],
    exercises: [
      choice('sj-1', 'Completá: «Espero que você ___ bem.»', ['está', 'esteja', 'estar'], 1, '«Espero que» pide subjuntivo: «esteja».'),
      choice('sj-2', 'Completá: «Talvez ele ___ amanhã.»', ['vem', 'venha', 'vir'], 1, 'Después de «talvez»: «venha» (de «venho»).'),
      fill('sj-3', 'Completá con «falar»: «Quero que você ___ com ela.»', ['fale'], 'Los verbos en -ar hacen el subjuntivo en «-e»: «fale».'),
      fill('sj-4', 'Completá con «fazer»: «Tomara que ___ sol no fim de semana.»', ['faça'], 'De «faço» sale «faça».'),
      order('sj-5', 'Ordená la frase.', ['É', 'importante', 'que', 'vocês', 'cheguem', 'cedo.'], '«Cheguem» lleva «gu», como «cheguei».'),
    ],
  }),
  lesson('B1', {
    id: 'pt-b1-falsos-amigos', unitId: 'pt-b1-lexico', unitTitle: 'Palabras y comparaciones', title: 'Falsos amigos con el español',
    objectives: ['Reconocer las palabras iguales al español que significan otra cosa.', 'Encontrar la palabra portuguesa para lo que querías decir.'],
    introduction: 'Hablar español ayuda muchísimo, y también tiende trampas: hay palabras idénticas que significan algo muy distinto.',
    explanation: 'Los más frecuentes: «esquisito» es raro (exquisito se dice «delicioso»); «apelido» es apodo (apellido es «sobrenome»); «embaraçada» es avergonzada (embarazada es «grávida»); «oficina» es taller (oficina es «escritório»); «propina» es soborno (propina es «gorjeta»); «polvo» es pulpo (polvo es «pó» o «poeira»); «vaso» es maceta o inodoro (vaso es «copo»); «borracha» es goma (borracha es «bêbada»); «largo» es ancho (largo es «comprido»); «salsa» es perejil (salsa es «molho»); «rato» es ratón (un rato es «um momento»); «todavia» es sin embargo (todavía es «ainda»); «acordar» es despertarse (acordar es «combinar»); «tirar» es sacar (tirar es «jogar»); «pegar» es agarrar o tomar («pegar o ônibus»); «logo» es enseguida.',
    examples: [{ text: 'Que comida esquisita!', note: 'No es un elogio: «¡qué comida rara!».' }, { text: 'Qual é o seu sobrenome?', note: '«Sobrenome» = apellido. «Apelido» = apodo.' }, { text: 'Eu acordei cedo e peguei o ônibus.', note: 'Me desperté temprano y tomé el colectivo.' }],
    exercises: [
      choice('fa-1', '«Que comida esquisita!» significa:', ['¡Qué comida exquisita!', '¡Qué comida rara!', '¡Qué comida cara!'], 1, '«Esquisito» = raro, extraño.'),
      choice('fa-2', '¿Cómo se dice «apellido»?', ['apelido', 'sobrenome', 'esquisito'], 1, '«Sobrenome». «Apelido» es el apodo.'),
      choice('fa-3', 'En un restaurante le dejás al mozo una…', ['propina', 'gorjeta', 'borracha'], 1, '«Gorjeta». «Propina» es un soborno.'),
      fill('fa-4', 'Completá (embarazada): «Ela está ___ de oito meses.»', ['grávida', 'gravida'], '«Grávida». «Embaraçada» es avergonzada.'),
      choice('fa-5', '«Eu acordei cedo» significa:', ['Me acordé temprano', 'Me desperté temprano', 'Acordé temprano'], 1, '«Acordar» = despertarse.'),
    ],
  }),
  lesson('B1', {
    id: 'pt-b1-comparativos', unitId: 'pt-b1-lexico', unitTitle: 'Palabras y comparaciones', title: 'Comparativos y superlativos',
    objectives: ['Comparar con «mais … do que» y «tão … quanto».', 'Usar los comparativos irregulares: melhor, pior, maior, menor.'],
    introduction: 'La estructura es la del español, con dos diferencias: «do que» en lugar de «que», y «maior» y «menor» para el tamaño.',
    explanation: 'Superioridad e inferioridad: «mais / menos + adjetivo + do que» («Hoje está mais frio do que ontem»); «que» solo también se acepta. Igualdad: «tão + adjetivo + quanto» («Ela é tão alta quanto o irmão») y «tanto / tanta + sustantivo + quanto». Cuatro adjetivos tienen comparativo propio: bom → «melhor», mau o ruim → «pior», grande → «maior», pequeno → «menor». Decir «mais grande» o «mais bom» es un error. Superlativo: «o mais caro da cidade» o la terminación «-íssimo» («caríssimo»). En la conversación se refuerza con «muito», «super» o «pra caramba».',
    examples: [{ text: 'O Brasil é maior do que a Argentina.', note: '«Maior», no «mais grande».' }, { text: 'Ela é tão alta quanto o irmão.', note: 'Igualdad con «tão … quanto».' }, { text: 'É o restaurante mais caro da cidade.', note: 'Superlativo: «o mais … de».' }],
    exercises: [
      choice('cp-1', 'Completá: «O Brasil é ___ que a Argentina.»', ['mais grande', 'maior', 'mais maior'], 1, 'El comparativo de «grande» es «maior».'),
      choice('cp-2', 'Completá: «Ela é tão alta ___ o irmão.»', ['que', 'quanto', 'do que'], 1, 'Igualdad: «tão … quanto».'),
      fill('cp-3', 'Completá con el comparativo de «bom»: «Este vinho é ___ do que aquele.»', ['melhor'], '«Bom» → «melhor».'),
      fill('cp-4', 'Completá: «É o restaurante ___ caro da cidade.»', ['mais'], 'Superlativo: «o mais caro da cidade».'),
      order('cp-5', 'Ordená la frase.', ['Hoje', 'está', 'mais', 'frio', 'do', 'que', 'ontem.'], '«Mais … do que».'),
    ],
  }),
]

// ───────────────────────────── B2 ─────────────────────────────
const b2: LearningLesson[] = [
  lesson('B2', {
    id: 'pt-b2-hipoteses', unitId: 'pt-b2-subjuntivo', unitTitle: 'El subjuntivo a fondo', title: 'Imperfeito do subjuntivo y las hipótesis',
    objectives: ['Formar el imperfeito do subjuntivo: falasse, tivesse, fosse.', 'Armar hipótesis con «se».'],
    introduction: 'Es el «si tuviera» del español. Tiene una sola terminación, «-sse», en lugar de las dos del español («-ra» y «-se»).',
    explanation: 'Se parte de la tercera del plural del pretérito perfeito, se quita «-ram» y se agrega «-sse»: «falaram → falasse», «comeram → comesse», «foram → fosse», «tiveram → tivesse», «fizeram → fizesse», «estiveram → estivesse», «puderam → pudesse», «vieram → viesse». Personas: «-sse, -sse, -sse, -ssemos, -ssem»; la de «nós» lleva tilde en la vocal anterior («falássemos», «tivéssemos», «fôssemos»). La hipótesis se arma con «se» + imperfeito do subjuntivo y, en la otra parte, el condicional: «Se eu tivesse dinheiro, viajaria». Al hablar, el condicional suele cambiarse por el imperfeito: «…eu viajava».',
    examples: [{ text: 'Se eu tivesse tempo, estudaria mais.', note: '«Tivesse» sale de «tiveram».' }, { text: 'Se eu fosse você, não faria isso.', note: '«Fosse» sirve para «ser» y para «ir».' }, { text: 'Eu queria que você viesse comigo.', note: 'Deseo en pasado: también pide este tiempo.' }],
    exercises: [
      choice('hp-1', 'Completá: «Se eu ___ tempo, estudaria mais.»', ['tenho', 'tivesse', 'teria'], 1, 'Hipótesis: «se» + imperfeito do subjuntivo, «tivesse».'),
      choice('hp-2', 'Completá: «Se ele ___ aqui, tudo seria mais fácil.»', ['estivesse', 'estaria', 'esteve'], 0, 'Después de «se» va «estivesse», no el condicional.'),
      fill('hp-3', 'Completá con «poder»: «Se nós ___, iríamos com vocês.»', ['pudéssemos'], 'De «puderam» sale «pudesse»; con «nós», «pudéssemos».'),
      fill('hp-4', 'Completá con «vir»: «Eu queria que você ___ comigo.»', ['viesse'], 'De «vieram» sale «viesse».'),
      order('hp-5', 'Ordená la frase.', ['Se', 'eu', 'fosse', 'você,', 'não', 'faria', 'isso.'], '«Se eu fosse você» = yo en tu lugar.'),
    ],
  }),
  lesson('B2', {
    id: 'pt-b2-futuro-subjuntivo', unitId: 'pt-b2-subjuntivo', unitTitle: 'El subjuntivo a fondo', title: 'Futuro do subjuntivo',
    objectives: ['Formar el futuro do subjuntivo: chegar, for, tiver, quiser.', 'Usarlo después de «quando» y «se» al hablar del futuro.'],
    introduction: 'Este tiempo no tiene equivalente vivo en español y aparece todo el tiempo. Donde el español dice «cuando llegues» o «si querés», el portugués usa una forma propia.',
    explanation: 'Se parte otra vez de la tercera del plural del pretérito perfeito y se quita «-am»: «falaram → falar», «comeram → comer», «foram → for», «tiveram → tiver», «fizeram → fizer», «estiveram → estiver», «quiseram → quiser», «puderam → puder», «vieram → vier», «souberam → souber». Personas: «eu for, você for, nós formos, eles forem». En los verbos regulares coincide con el infinitivo, y por eso pasa desapercibido. Se usa cuando la acción todavía no ocurrió, después de «quando», «se», «assim que», «enquanto», «quem» y «como»: «Quando eu chegar, te ligo», «Se você quiser, a gente vai», «Faça como você achar melhor».',
    examples: [{ text: 'Quando você chegar, me avisa.', note: 'En español: «cuando llegues».' }, { text: 'Se fizer sol amanhã, vamos à praia.', note: '«Fizer» sale de «fizeram».' }, { text: 'Assim que eu souber, te conto.', note: '«Assim que» = apenas, en cuanto.' }],
    exercises: [
      choice('fs-1', 'Completá: «Quando você ___, me avisa.»', ['chega', 'chegar', 'chegue'], 1, 'Futuro todavía no ocurrido después de «quando»: «chegar».'),
      choice('fs-2', 'Completá: «Se ___ sol amanhã, vamos à praia.»', ['faz', 'fizer', 'faça'], 1, 'Con «se» y futuro: «fizer» (de «fizeram»).'),
      fill('fs-3', 'Completá con «querer»: «Se você ___, eu te ajudo.»', ['quiser'], 'De «quiseram» sale «quiser».'),
      fill('fs-4', 'Completá con «ter»: «Quando nós ___ tempo, viajamos.»', ['tivermos'], 'De «tiveram» sale «tiver»; con «nós», «tivermos».'),
      order('fs-5', 'Ordená la frase.', ['Assim', 'que', 'eu', 'souber,', 'te', 'conto.'], '«Souber» sale de «souberam».'),
    ],
  }),
  lesson('B2', {
    id: 'pt-b2-infinitivo-pessoal', unitId: 'pt-b2-registro', unitTitle: 'Registro y conexión', title: 'Infinitivo pessoal',
    objectives: ['Conjugar el infinitivo: falarmos, falarem.', 'Usarlo después de preposiciones cuando el infinitivo tiene sujeto propio.'],
    introduction: 'Otra rareza del portugués: el infinitivo se puede conjugar. Así queda claro quién hace la acción sin armar una oración con «que».',
    explanation: 'El infinitivo recibe terminación en plural: «eu falar, você falar, nós falarmos, eles falarem». En singular no cambia. Se usa cuando el infinitivo tiene su propio sujeto, sobre todo después de preposiciones como «para», «antes de», «depois de», «sem», «até» y «por»: «Vou esperar até eles chegarem», «É melhor nós irmos embora», «Fiz isso sem vocês saberem». Por la misma lógica, delante de un infinitivo el sujeto es «eu» y no «mim»: «Isso é para eu fazer». «Para mim» va sin verbo: «Isso é para mim». En el uso cuidado no se contrae la preposición con el sujeto: «antes de eles chegarem».',
    examples: [{ text: 'Isso é para eu fazer.', note: '«Eu» es el sujeto de «fazer». No «para mim fazer».' }, { text: 'Vou esperar até eles chegarem.', note: 'Infinitivo conjugado para «eles».' }, { text: 'É melhor nós irmos embora.', note: '«Irmos»: infinitivo de «ir» para «nós».' }],
    exercises: [
      choice('ip-1', 'Completá: «Isso é para ___ fazer.»', ['mim', 'eu', 'me'], 1, 'Delante de un infinitivo, el sujeto es «eu».'),
      choice('ip-2', 'Completá: «Vou esperar até eles ___.»', ['chegar', 'chegarem', 'cheguem'], 1, 'Infinitivo pessoal para «eles»: «chegarem».'),
      fill('ip-3', 'Completá con «ir»: «É melhor nós ___ embora.»', ['irmos'], 'Infinitivo pessoal para «nós»: «irmos».'),
      fill('ip-4', 'Completá con «saber»: «Fiz isso sem vocês ___.»', ['saberem'], 'Infinitivo pessoal para «vocês»: «saberem».'),
      order('ip-5', 'Ordená la frase.', ['Antes', 'de', 'sairmos,', 'vamos', 'fechar', 'as', 'janelas.'], '«Sairmos»: antes de que salgamos.'),
    ],
  }),
  lesson('B2', {
    id: 'pt-b2-conectores', unitId: 'pt-b2-registro', unitTitle: 'Registro y conexión', title: 'Conectores: porém, no entanto, embora, desde que',
    objectives: ['Oponer ideas con «porém», «no entanto» y «embora».', 'Saber qué conectores piden subjuntivo.'],
    introduction: 'Los conectores le dan forma a un texto. Algunos van con indicativo y otros exigen subjuntivo, y uno es un falso amigo.',
    explanation: 'Con indicativo: «mas», «porém», «no entanto», «contudo» y «todavia» significan «pero» o «sin embargo» («todavia» no es «todavía»); «portanto» y «por isso» introducen una consecuencia; «já que» y «visto que» dan una causa. Con subjuntivo: «embora» (aunque), «desde que» y «contanto que» (siempre que, con tal de que), «para que» y «a fim de que» (para que), «caso» (en caso de que) y «a não ser que» (a menos que). «Apesar de» va con infinitivo o sustantivo: «Apesar de estar cansado, continuou». En la conversación se prefiere «mas» y «mesmo assim»; «porém» y «contudo» suenan a texto escrito.',
    examples: [{ text: 'Embora estivesse cansado, ele continuou.', note: '«Embora» siempre con subjuntivo.' }, { text: 'Estudei muito; no entanto, não passei.', note: '«No entanto» = sin embargo, con indicativo.' }, { text: 'Você pode ir, desde que volte cedo.', note: '«Desde que» + subjuntivo = siempre que.' }],
    exercises: [
      choice('cn-1', 'Completá: «___ estivesse cansado, ele continuou.»', ['Porém', 'Embora', 'Portanto'], 1, '«Embora» (aunque) es el que va con subjuntivo.'),
      choice('cn-2', '«Todavia» en portugués significa:', ['todavía', 'sin embargo', 'ya'], 1, 'Es un falso amigo: «todavia» = sin embargo. «Todavía» es «ainda».'),
      fill('cn-3', 'Completá con «voltar»: «Você pode ir, desde que ___ cedo.»', ['volte'], '«Desde que» pide subjuntivo: «volte».'),
      fill('cn-4', 'Completá con «ser»: «Embora ___ tarde, vou terminar.»', ['seja'], '«Embora» pide subjuntivo: «seja».'),
      order('cn-5', 'Ordená la frase.', ['Estudei', 'muito;', 'no', 'entanto,', 'não', 'passei.'], '«No entanto» = sin embargo.'),
    ],
  }),
]

const course = (level: StudyLevel, title: string, description: string, lessons: LearningLesson[]): LearningCourse => Object.freeze({
  id: 'pt-' + level.toLowerCase(), languageId: 'pt-BR', variantId: 'pt-BR', level, title, description,
  unitIds: Object.freeze([...new Set(lessons.map((item) => item.unitId))]), lessons: Object.freeze(lessons),
})

export const portugueseCourses: readonly LearningCourse[] = Object.freeze([
  course('A1', 'Portugués A1 · Primeros pasos', 'Artículos y contracciones, ser, estar y ficar, presente regular, você y a gente.', a1),
  course('A2', 'Portugués A2 · Contar el pasado', 'Pretérito perfeito e imperfeito, futuro con «ir», gerundio y pronombres.', a2),
  course('B1', 'Portugués B1 · Matices', 'Condicional, subjuntivo, falsos amigos y comparaciones.', b1),
  course('B2', 'Portugués B2 · El subjuntivo a fondo', 'Hipótesis, futuro do subjuntivo, infinitivo pessoal y conectores.', b2),
])
