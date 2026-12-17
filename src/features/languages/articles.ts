import type { LanguageId } from './types.ts'

/**
 * Artículos de cada idioma: separar «der Apfel» en artículo + sustantivo, y explicar por qué lleva ese artículo.
 * El inglés no marca género, así que queda afuera del taller.
 */

export type ArticleLanguage = Exclude<LanguageId, 'en'>
export type Gender = 'm' | 'f' | 'n'

export const articleLanguages: readonly ArticleLanguage[] = ['es-AR', 'de', 'it', 'pt-BR']
export const hasArticles = (id: LanguageId): id is ArticleLanguage => id !== 'en'

/** Artículos determinados que pueden ir delante del sustantivo, en el orden en que se muestran como opciones. */
export const definiteArticles: Readonly<Record<ArticleLanguage, readonly string[]>> = Object.freeze({
  'es-AR': ['el', 'la', 'los', 'las'],
  de: ['der', 'die', 'das'],
  it: ['il', 'lo', "l'", 'la', 'i', 'gli', 'le'],
  'pt-BR': ['o', 'a', 'os', 'as'],
})

const apostrophes = /[’`´]/gu

/** Separa el artículo del sustantivo: «l'arancia» → { article: "l'", noun: 'arancia' }. Sin artículo, article es ''. */
export function splitArticle(languageId: LanguageId, text: string): { article: string; noun: string } {
  const clean = text.normalize('NFC').trim().replace(apostrophes, "'").replace(/\s+/gu, ' ')
  if (!hasArticles(languageId)) return { article: '', noun: clean }
  if (languageId === 'it' && /^l'/iu.test(clean)) return { article: "l'", noun: clean.slice(2).trim() }
  const [first = '', ...rest] = clean.split(' ')
  if (rest.length && definiteArticles[languageId].includes(first.toLocaleLowerCase())) return { article: first.toLocaleLowerCase(), noun: rest.join(' ') }
  return { article: '', noun: clean }
}

/** Género y número que marca el artículo. En alemán, «die» puede ser femenino o plural: se decide con `plural`. */
export function readArticle(languageId: ArticleLanguage, article: string, noun: string, plural = false): { gender: Gender; plural: boolean } | undefined {
  switch (languageId) {
    case 'es-AR': return article === 'el' ? { gender: feminineWithEl(noun) ? 'f' : 'm', plural: false } : article === 'la' ? { gender: 'f', plural: false }
      : article === 'los' ? { gender: 'm', plural: true } : article === 'las' ? { gender: 'f', plural: true } : undefined
    case 'pt-BR': return article === 'o' ? { gender: 'm', plural: false } : article === 'a' ? { gender: 'f', plural: false }
      : article === 'os' ? { gender: 'm', plural: true } : article === 'as' ? { gender: 'f', plural: true } : undefined
    case 'de': return article === 'der' ? { gender: 'm', plural: false } : article === 'das' ? { gender: 'n', plural: false }
      : article === 'die' ? { gender: 'f', plural } : undefined
    case 'it': {
      if (article === 'il' || article === 'lo') return { gender: 'm', plural: false }
      if (article === 'la') return { gender: 'f', plural: false }
      if (article === 'i' || article === 'gli') return { gender: 'm', plural: true }
      if (article === 'le') return { gender: 'f', plural: true }
      // «l'» no dice el género: casi siempre lo dice la terminación (-a femenino).
      if (article === "l'") return { gender: /a$/u.test(noun) ? 'f' : 'm', plural: false }
      return undefined
    }
  }
}

/** Español: femeninos que empiezan con «a» o «ha» tónica llevan «el» en singular (el agua, el hacha). */
const stressedA = new Set(['agua', 'águila', 'aula', 'hambre', 'hacha', 'alma', 'arma', 'área', 'ala', 'hada', 'ancla', 'arpa'])
function feminineWithEl(noun: string) { return stressedA.has(noun.toLocaleLowerCase()) }

/** Italiano: qué artículo pide cada comienzo de palabra. */
export function italianOnset(noun: string): 'vowel' | 'special' | 'consonant' {
  const word = noun.toLocaleLowerCase('it')
  if (/^[aeiouàèéìòù]/u.test(word) || /^h[aeiou]/u.test(word)) return 'vowel'
  if (/^(s[^aeiouàèéìòù]|z|gn|ps|pn|x|y|i[aeiou])/u.test(word)) return 'special'
  return 'consonant'
}

/** Artículo indeterminado («un», «eine», «uma»…) para mostrar junto al determinado. Vacío si no existe (plural). */
export function indefiniteArticle(languageId: ArticleLanguage, gender: Gender, plural: boolean, noun: string): string {
  if (plural) return languageId === 'es-AR' ? (gender === 'f' ? 'unas' : 'unos') : languageId === 'pt-BR' ? (gender === 'f' ? 'umas' : 'uns') : ''
  switch (languageId) {
    case 'es-AR': return gender === 'f' && !feminineWithEl(noun) ? 'una' : 'un'
    case 'pt-BR': return gender === 'f' ? 'uma' : 'um'
    case 'de': return gender === 'f' ? 'eine' : 'ein'
    case 'it': {
      const onset = italianOnset(noun)
      if (gender === 'f') return onset === 'vowel' ? "un'" : 'una'
      return onset === 'special' ? 'uno' : 'un'
    }
  }
}

/** Une artículo y sustantivo: «l'» va pegado. */
export function joinArticle(article: string, noun: string): string {
  return article.endsWith("'") ? article + noun : article + ' ' + noun
}

/**
 * Por qué lleva ese artículo, cuando hay una regla que lo explica. Vacío si es de memoria.
 * `lexicon` son los demás sustantivos del idioma, para reconocer palabras compuestas en alemán.
 */
export function articleReason(languageId: ArticleLanguage, article: string, noun: string, plural = false, lexicon: readonly { article: string; noun: string }[] = []): string {
  const word = noun.toLocaleLowerCase()
  switch (languageId) {
    case 'de': {
      if (plural) return 'En plural, todos los sustantivos llevan «die».'
      for (const rule of germanSuffixes) if (rule.article === article && rule.endings.some((ending) => word.endsWith(ending))) return rule.reason
      // Compuestas: decide la última palabra (die Melone → die Wassermelone).
      const tail = lexicon.filter((entry) => entry.noun.length >= 3 && entry.noun.length < noun.length && word.endsWith(entry.noun.toLocaleLowerCase()))
        .sort((a, b) => b.noun.length - a.noun.length)[0]
      if (tail && tail.article === article) return `Es una palabra compuesta: manda la última parte, ${tail.article} ${tail.noun}.`
      if (article === 'die' && word.endsWith('e')) return 'Casi todos los sustantivos que terminan en -e son femeninos: die.'
      return ''
    }
    case 'it': {
      const onset = italianOnset(noun)
      if (article === "l'") return 'Empieza con vocal: «lo» y «la» se apostrofan y quedan «l\'».'
      if (article === 'lo') return 'Masculino que empieza con s + consonante, z, gn, ps, x o y: lleva «lo», no «il».'
      if (article === 'gli') return onset === 'vowel' ? 'Plural masculino que empieza con vocal: «gli».' : 'Plural de «lo»: masculino que empieza con s + consonante, z, gn o ps lleva «gli».'
      if (article === 'il') return 'Masculino que empieza con consonante común: «il».'
      if (article === 'i') return 'Plural de «il»: masculino que empieza con consonante común.'
      if (article === 'le') return 'Plural femenino: siempre «le», también delante de vocal.'
      if (article === 'la') return word.endsWith('a') ? 'Termina en -a: femenino, «la».' : ''
      return ''
    }
    case 'es-AR': {
      if (article === 'el' && feminineWithEl(noun)) return 'Es femenina, pero empieza con «a» tónica: en singular lleva «el» (el agua fría). En plural vuelve a «las».'
      if ((article === 'la' || article === 'las') && /(ción|sión|dad|tad|tud|umbre)s?$/u.test(word)) return 'Las terminadas en -ción, -sión, -dad, -tad, -tud y -umbre son femeninas.'
      if (article === 'el' && /ma$/u.test(word) && !/^(cama|forma|goma|llama|pluma|rama|broma|lima|calma|crema|toma)$/u.test(word)) return 'Muchas terminadas en -ma que vienen del griego son masculinas: el problema, el idioma.'
      if (article === 'la' && word.endsWith('a')) return 'Termina en -a: casi siempre femenina.'
      if (article === 'el' && word.endsWith('o')) return 'Termina en -o: casi siempre masculina.'
      return ''
    }
    case 'pt-BR': {
      if ((article === 'a' || article === 'as') && /(ção|são|dade|gem|agem)s?$/u.test(word)) return 'As terminadas em -ção, -são, -dade e -gem são femininas: a viagem, a cidade.'
      if (article === 'o' && /ma$/u.test(word)) return 'Muchas terminadas en -ma del griego son masculinas: o problema, o tema.'
      if (article === 'a' && word.endsWith('a')) return 'Termina en -a: casi siempre femenina.'
      if (article === 'o' && word.endsWith('o')) return 'Termina en -o: casi siempre masculina.'
      return ''
    }
  }
}

const germanSuffixes: readonly { article: string; endings: readonly string[]; reason: string }[] = [
  { article: 'die', endings: ['ung', 'heit', 'keit', 'schaft', 'ion', 'tät'], reason: 'Las terminaciones -ung, -heit, -keit, -schaft, -ion y -tät son siempre femeninas: die.' },
  { article: 'die', endings: ['ik', 'ei', 'ie', 'ur', 'enz', 'anz'], reason: 'Las terminaciones -ei, -ie, -ik, -ur, -enz y -anz suelen ser femeninas: die.' },
  { article: 'das', endings: ['chen', 'lein'], reason: 'Los diminutivos en -chen y -lein son siempre neutros: das.' },
  { article: 'das', endings: ['ment', 'um', 'nis'], reason: 'Las terminaciones -ment, -um y casi siempre -nis son neutras: das.' },
  { article: 'der', endings: ['ling', 'ismus', 'ig', 'or', 'ich'], reason: 'Las terminaciones -ling, -ismus, -ig, -or e -ich son masculinas: der.' },
]

/** Tablas del taller: filas y columnas listas para mostrar. */
export type ArticleTable = Readonly<{ caption: string; columns: readonly string[]; rows: readonly (readonly string[])[] }>

export type ArticleGuide = Readonly<{
  title: string
  tables: readonly ArticleTable[]
  rules: readonly Readonly<{ title: string; text: string; examples: string }>[]
}>

export const articleGuides: Readonly<Record<ArticleLanguage, ArticleGuide>> = Object.freeze({
  'es-AR': {
    title: 'El, la, los, las',
    tables: [
      { caption: 'Artículos', columns: ['', 'Masculino', 'Femenino'], rows: [['Determinado', 'el', 'la'], ['Plural', 'los', 'las'], ['Indeterminado', 'un', 'una'], ['Plural', 'unos', 'unas']] },
      { caption: 'Contracciones', columns: ['Preposición', '+ el'], rows: [['a', 'al (voy al cine)'], ['de', 'del (vuelvo del trabajo)']] },
    ],
    rules: [
      { title: '-o masculino, -a femenino', text: 'Es la regla general, con excepciones que hay que aprender.', examples: 'el libro · la casa · la mano · el día' },
      { title: 'Siempre femeninas', text: 'Las terminadas en -ción, -sión, -dad, -tad, -tud y -umbre.', examples: 'la canción · la ciudad · la costumbre' },
      { title: '-ma del griego', text: 'Muchas son masculinas aunque terminen en -a.', examples: 'el problema · el tema · el idioma' },
      { title: 'El agua', text: 'Femeninas con «a» tónica llevan «el» en singular para que no choquen las dos aes.', examples: 'el agua fría · las aguas' },
    ],
  },
  de: {
    title: 'Der, die, das',
    tables: [
      { caption: 'Artículo determinado por caso', columns: ['Caso', 'Masc.', 'Fem.', 'Neutro', 'Plural'], rows: [['Nominativ', 'der', 'die', 'das', 'die'], ['Akkusativ', 'den', 'die', 'das', 'die'], ['Dativ', 'dem', 'der', 'dem', 'den'], ['Genitiv', 'des', 'der', 'des', 'der']] },
      { caption: 'Artículo indeterminado por caso', columns: ['Caso', 'Masc.', 'Fem.', 'Neutro'], rows: [['Nominativ', 'ein', 'eine', 'ein'], ['Akkusativ', 'einen', 'eine', 'ein'], ['Dativ', 'einem', 'einer', 'einem'], ['Genitiv', 'eines', 'einer', 'eines']] },
    ],
    rules: [
      { title: 'Aprendé la palabra con su artículo', text: 'El género casi nunca se deduce del significado: «das Mädchen» (la chica) es neutro. Decí siempre «der Apfel», nunca «Apfel» solo.', examples: 'der Apfel · die Banane · das Brot' },
      { title: 'Femeninas: die', text: '-ung, -heit, -keit, -schaft, -ion y -tät, siempre. -ei, -ie, -ik y -ur, casi siempre. Y casi todas las que terminan en -e.', examples: 'die Zeitung · die Freiheit · die Tomate' },
      { title: 'Siempre das', text: 'Diminutivos en -chen y -lein, y verbos usados como sustantivo.', examples: 'das Brötchen · das Essen · das Museum' },
      { title: 'Casi siempre der', text: 'Días, meses, estaciones, y las terminaciones -ling, -ismus, -or.', examples: 'der Montag · der Winter · der Motor' },
      { title: 'Compuestas: manda la última', text: 'Una palabra compuesta toma el artículo de su última parte.', examples: 'die Melone → die Wassermelone · der Schrank → der Kühlschrank' },
      { title: 'Plural: siempre die', text: 'En nominativo y acusativo plural no hay que pensar el género.', examples: 'die Äpfel · die Bananen · die Brote' },
    ],
  },
  it: {
    title: 'Il, lo, la, l\'',
    tables: [
      { caption: 'Cuál va según cómo empieza la palabra', columns: ['Empieza con', 'Masc.', 'Masc. pl.', 'Fem.', 'Fem. pl.'], rows: [['Consonante', 'il / un', 'i', 'la / una', 'le'], ['s + cons., z, gn, ps, x, y', 'lo / uno', 'gli', 'la / una', 'le'], ['Vocal', "l' / un", 'gli', "l' / un'", 'le']] },
      { caption: 'Preposiciones articuladas', columns: ['', 'il', 'lo', "l'", 'la', 'i', 'gli', 'le'], rows: [['di', 'del', 'dello', "dell'", 'della', 'dei', 'degli', 'delle'], ['a', 'al', 'allo', "all'", 'alla', 'ai', 'agli', 'alle'], ['da', 'dal', 'dallo', "dall'", 'dalla', 'dai', 'dagli', 'dalle'], ['in', 'nel', 'nello', "nell'", 'nella', 'nei', 'negli', 'nelle'], ['su', 'sul', 'sullo', "sull'", 'sulla', 'sui', 'sugli', 'sulle']] },
    ],
    rules: [
      { title: 'Mirá la primera letra', text: 'En italiano el artículo depende del género y también de cómo empieza la palabra.', examples: 'il limone · lo zenzero · l\'uovo' },
      { title: 'Lo y gli', text: 'Masculinos que empiezan con s + consonante, z, gn, ps, x o y.', examples: 'lo studente · gli studenti · lo zucchero' },
      { title: 'Delante de vocal', text: '«lo» y «la» se apostrofan: l\'. En plural queda «gli» (masc.) y «le» (fem.), sin apóstrofo.', examples: 'l\'albero → gli alberi · l\'arancia → le arance' },
      { title: 'Un\' solo en femenino', text: 'El indeterminado lleva apóstrofo solo con femeninas: un amico, un\'amica.', examples: 'un uovo · un\'anguria' },
      { title: 'Distinto que en español', text: 'Algunas cambian de género respecto al español.', examples: 'il latte (la leche) · il sale (la sal) · il fiore' },
    ],
  },
  'pt-BR': {
    title: 'O, a, os, as',
    tables: [
      { caption: 'Artigos', columns: ['', 'Masculino', 'Feminino'], rows: [['Definido', 'o', 'a'], ['Plural', 'os', 'as'], ['Indefinido', 'um', 'uma'], ['Plural', 'uns', 'umas']] },
      { caption: 'Contracciones (obligatorias)', columns: ['', 'o', 'a', 'os', 'as'], rows: [['de', 'do', 'da', 'dos', 'das'], ['em', 'no', 'na', 'nos', 'nas'], ['a', 'ao', 'à', 'aos', 'às'], ['por', 'pelo', 'pela', 'pelos', 'pelas']] },
    ],
    rules: [
      { title: '-o masculino, -a femenino', text: 'Igual que en español, con excepciones.', examples: 'o livro · a casa · o dia' },
      { title: 'Siempre femeninas', text: 'Las terminadas en -ção, -são, -dade y -gem.', examples: 'a canção · a cidade · a viagem' },
      { title: 'Distinto que en español', text: 'Algunas palabras cambian de género. Conviene memorizarlas.', examples: 'o leite (la leche) · o sal (la sal) · a ponte (el puente) · a árvore (el árbol)' },
      { title: 'En Brasil va con nombres', text: 'En el habla de Brasil es común usar artículo delante de nombres propios y posesivos.', examples: 'o João chegou · a minha casa' },
    ],
  },
})
