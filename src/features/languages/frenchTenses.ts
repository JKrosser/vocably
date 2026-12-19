import { availableVerbs, conjugatePresent } from './conjugation.ts'

/**
 * Tiempos del francés para los verbos de conjugation.ts.
 * Seis personas: je, tu, il/elle/on, nous, vous, ils/elles. Las formas van sin pronombre («ai parlé»):
 * con «je» delante de vocal se escribe «j'ai parlé», y en los ejercicios se acepta escribir «j'» o «je».
 * Con «être» el participio concuerda: «allé(e)» se puede responder «allé» o «allée».
 */

export type FrenchTense = 'present' | 'passe-compose' | 'imparfait' | 'futur' | 'conditionnel' | 'subjonctif'

export const frenchTenses: readonly Readonly<{ id: FrenchTense; label: string; note: string }>[] = Object.freeze([
  { id: 'present', label: 'Présent', note: 'Acciones habituales o del momento: «Je parle français».' },
  { id: 'passe-compose', label: 'Passé composé', note: 'Pasado terminado, con «avoir» o «être» + participio: «J’ai mangé», «Elle est partie». Es el pasado de la conversación.' },
  { id: 'imparfait', label: 'Imparfait', note: 'Pasado habitual, descripciones y acciones en curso: «Quand j’étais petit, je jouais au foot».' },
  { id: 'futur', label: 'Futur simple', note: 'Futuro y promesas: «Demain, je partirai». En la charla también se usa «aller» + infinitivo: «Je vais partir».' },
  { id: 'conditionnel', label: 'Conditionnel présent', note: 'Cortesía, deseos e hipótesis: «Je voudrais un café», «Si j’avais le temps, je viendrais».' },
  { id: 'subjonctif', label: 'Subjonctif présent', note: 'Después de «il faut que», «je veux que», «bien que»: «Il faut que tu viennes».' },
])

/** Verbos que forman el passé composé con «être». */
const withEtre = new Set(['aller', 'venir', 'devenir', 'revenir', 'arriver', 'partir', 'entrer', 'rentrer', 'sortir', 'rester', 'tomber', 'monter', 'descendre', 'retourner', 'naître', 'mourir'])

const participles: Readonly<Record<string, string>> = {
  être: 'été', avoir: 'eu', faire: 'fait', dire: 'dit', venir: 'venu', devenir: 'devenu', revenir: 'revenu', tenir: 'tenu', pouvoir: 'pu', vouloir: 'voulu',
  devoir: 'dû', savoir: 'su', prendre: 'pris', comprendre: 'compris', apprendre: 'appris', mettre: 'mis', voir: 'vu', croire: 'cru', boire: 'bu', écrire: 'écrit',
  lire: 'lu', conduire: 'conduit', ouvrir: 'ouvert', offrir: 'offert', connaître: 'connu', naître: 'né', recevoir: 'reçu', vivre: 'vécu', suivre: 'suivi',
  courir: 'couru', mourir: 'mort', rire: 'ri', dormir: 'dormi', partir: 'parti', sortir: 'sorti', sentir: 'senti', servir: 'servi',
}

/** Raíz de futuro y condicional cuando no sale del infinitivo. */
const futureStems: Readonly<Record<string, string>> = {
  être: 'ser', avoir: 'aur', aller: 'ir', faire: 'fer', venir: 'viendr', devenir: 'deviendr', revenir: 'reviendr', tenir: 'tiendr', pouvoir: 'pourr',
  vouloir: 'voudr', devoir: 'devr', savoir: 'saur', voir: 'verr', recevoir: 'recevr', courir: 'courr', mourir: 'mourr', envoyer: 'enverr',
  payer: 'paier', essayer: 'essaier', nettoyer: 'nettoier', acheter: 'achèter', lever: 'lèver', appeler: 'appeller', jeter: 'jetter',
}

const subjunctiveIrregular: Readonly<Record<string, readonly string[]>> = {
  être: ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient'], avoir: ['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient'],
  aller: ['aille', 'ailles', 'aille', 'allions', 'alliez', 'aillent'], faire: ['fasse', 'fasses', 'fasse', 'fassions', 'fassiez', 'fassent'],
  pouvoir: ['puisse', 'puisses', 'puisse', 'puissions', 'puissiez', 'puissent'], savoir: ['sache', 'saches', 'sache', 'sachions', 'sachiez', 'sachent'],
  vouloir: ['veuille', 'veuilles', 'veuille', 'voulions', 'vouliez', 'veuillent'],
}

const avoir = ['ai', 'as', 'a', 'avons', 'avez', 'ont']
const etre = ['suis', 'es', 'est', 'sommes', 'êtes', 'sont']
const present = (lemma: string) => conjugatePresent('fr', lemma) ?? []

function participle(lemma: string): string {
  if (participles[lemma]) return participles[lemma]!
  const ending = lemma.slice(-2), stem = lemma.slice(0, -2)
  return stem + (ending === 'er' ? 'é' : ending === 'ir' ? 'i' : 'u')
}

function passeCompose(lemma: string): readonly string[] {
  const p = participle(lemma)
  if (!withEtre.has(lemma)) return avoir.map((aux) => aux + ' ' + p)
  return etre.map((aux, person) => aux + ' ' + p + (person < 3 ? '(e)' : '(e)s'))
}

/** La terminación se pega a una raíz: delante de -a se escribe «mangea», «commença»; delante de -i, «mangions», «commencions». */
function join(stem: string, ending: string): string {
  if (/^[ao]/u.test(ending)) {
    if (stem.endsWith('g')) return stem + 'e' + ending
    if (stem.endsWith('c')) return stem.slice(0, -1) + 'ç' + ending
  }
  if (/^[ie]/u.test(ending) && stem.endsWith('ç')) return stem.slice(0, -1) + 'c' + ending
  return stem + ending
}

/** Raíz del imparfait: la forma de «nous» del presente sin -ons (nous finissons → finiss-); «être» es ét-. */
function imparfaitStem(lemma: string): string {
  if (lemma === 'être') return 'ét'
  const nous = present(lemma)[3] ?? ''
  const stem = nous.slice(0, -3)
  return stem.endsWith('ge') ? stem.slice(0, -1) : stem.endsWith('ç') ? stem.slice(0, -1) + 'c' : stem
}

function imparfait(lemma: string): readonly string[] {
  const stem = imparfaitStem(lemma)
  return ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'].map((ending) => join(stem, ending))
}

function futureStem(lemma: string): string {
  if (futureStems[lemma]) return futureStems[lemma]!
  return lemma.endsWith('re') ? lemma.slice(0, -1) : lemma
}

/** El subjonctif sale de «ils» del presente (ils viennent → que je vienne) y, para nous/vous, del imparfait. */
function subjonctif(lemma: string): readonly string[] {
  if (subjunctiveIrregular[lemma]) return subjunctiveIrregular[lemma]!
  const ils = present(lemma)[5] ?? ''
  const stem = ils.slice(0, -3)
  const nous = imparfaitStem(lemma)
  return [stem + 'e', stem + 'es', stem + 'e', nous + 'ions', nous + 'iez', stem + 'ent']
}

/** Formas de un verbo francés en el tiempo pedido (una por persona: je, tu, il/elle/on, nous, vous, ils/elles). */
export function conjugateFrench(lemmaInput: string, tense: FrenchTense): readonly string[] | undefined {
  const lemma = lemmaInput.trim().normalize('NFC').toLocaleLowerCase('fr')
  if (!availableVerbs('fr').includes(lemma)) return undefined
  switch (tense) {
    case 'present': return conjugatePresent('fr', lemma)
    case 'passe-compose': return passeCompose(lemma)
    case 'imparfait': return imparfait(lemma)
    case 'futur': { const stem = futureStem(lemma); return ['ai', 'as', 'a', 'ons', 'ez', 'ont'].map((ending) => stem + ending) }
    case 'conditionnel': { const stem = futureStem(lemma); return ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'].map((ending) => stem + ending) }
    case 'subjonctif': return subjonctif(lemma)
  }
}

/** Tiempos que entran en el minijuego según la dificultad del nivel. */
export function frenchTensesForDifficulty(difficulty: number): readonly FrenchTense[] {
  if (difficulty <= 1) return ['present']
  if (difficulty === 2) return ['present', 'passe-compose']
  if (difficulty === 3) return ['present', 'passe-compose', 'imparfait', 'futur']
  return ['passe-compose', 'imparfait', 'futur', 'conditionnel', 'subjonctif']
}
