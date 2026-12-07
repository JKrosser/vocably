import { availableVerbs, conjugatePresent, germanNeedsE } from './conjugation.ts'

/**
 * Tiempos verbales alemanes para los verbos de conjugation.ts:
 * Präsens, Perfekt, Präteritum, Plusquamperfekt, Futur I y Konjunktiv II.
 * Los verbos fuertes y mixtos llevan su raíz de Präteritum y su participio escritos a mano.
 */

export type GermanTense = 'praesens' | 'perfekt' | 'praeteritum' | 'plusquamperfekt' | 'futur1' | 'konjunktiv2'

export const germanTenses: readonly Readonly<{ id: GermanTense; label: string; note: string }>[] = Object.freeze([
  { id: 'praesens', label: 'Präsens', note: 'Presente y también futuro cercano: «Ich lerne Deutsch», «Morgen fahre ich nach Berlin».' },
  { id: 'perfekt', label: 'Perfekt', note: 'El pasado de la conversación: «haben» o «sein» + participio al final. «Ich habe gegessen», «Wir sind gefahren».' },
  { id: 'praeteritum', label: 'Präteritum', note: 'Pasado de la escritura y de los relatos; al hablar se usa sobre todo con sein, haben y los modales: «Ich war müde», «Ich konnte nicht kommen».' },
  { id: 'plusquamperfekt', label: 'Plusquamperfekt', note: 'Lo que pasó antes de otro pasado: «Als ich ankam, war der Zug schon abgefahren».' },
  { id: 'futur1', label: 'Futur I', note: '«werden» + infinitivo al final: planes, promesas y suposiciones. «Ich werde dich anrufen».' },
  { id: 'konjunktiv2', label: 'Konjunktiv II', note: 'Cortesía, deseos e hipótesis: «Ich hätte gern…», «Wenn ich Zeit hätte…». Casi todos los verbos usan «würde» + infinitivo.' },
])

/** Verbos que forman el Perfekt con «sein» (movimiento o cambio de estado, más sein, werden y bleiben). */
const withSein = new Set(['sein', 'werden', 'bleiben', 'gehen', 'kommen', 'fahren', 'laufen', 'fliegen', 'schwimmen', 'springen', 'steigen', 'fallen', 'sterben', 'reisen', 'passieren', 'rennen'])

/** Verbos fuertes, mixtos e irregulares: [raíz de Präteritum, participio]. */
const strong: Readonly<Record<string, readonly [string, string]>> = {
  sein: ['war', 'gewesen'], haben: ['hatte', 'gehabt'], werden: ['wurde', 'geworden'],
  können: ['konnte', 'gekonnt'], wollen: ['wollte', 'gewollt'], müssen: ['musste', 'gemusst'], mögen: ['mochte', 'gemocht'],
  dürfen: ['durfte', 'gedurft'], sollen: ['sollte', 'gesollt'], wissen: ['wusste', 'gewusst'],
  bringen: ['brachte', 'gebracht'], denken: ['dachte', 'gedacht'], kennen: ['kannte', 'gekannt'], nennen: ['nannte', 'genannt'], rennen: ['rannte', 'gerannt'],
  gehen: ['ging', 'gegangen'], kommen: ['kam', 'gekommen'], trinken: ['trank', 'getrunken'], schreiben: ['schrieb', 'geschrieben'],
  bleiben: ['blieb', 'geblieben'], heißen: ['hieß', 'geheißen'], finden: ['fand', 'gefunden'], fahren: ['fuhr', 'gefahren'],
  schlafen: ['schlief', 'geschlafen'], essen: ['aß', 'gegessen'], sprechen: ['sprach', 'gesprochen'], sehen: ['sah', 'gesehen'],
  lesen: ['las', 'gelesen'], nehmen: ['nahm', 'genommen'], geben: ['gab', 'gegeben'], helfen: ['half', 'geholfen'],
  laufen: ['lief', 'gelaufen'], treffen: ['traf', 'getroffen'], vergessen: ['vergaß', 'vergessen'], tragen: ['trug', 'getragen'],
  tun: ['tat', 'getan'], halten: ['hielt', 'gehalten'], lassen: ['ließ', 'gelassen'], fallen: ['fiel', 'gefallen'],
  gefallen: ['gefiel', 'gefallen'], waschen: ['wusch', 'gewaschen'], werfen: ['warf', 'geworfen'], sterben: ['starb', 'gestorben'],
  empfehlen: ['empfahl', 'empfohlen'], beginnen: ['begann', 'begonnen'], bitten: ['bat', 'gebeten'], fliegen: ['flog', 'geflogen'],
  gewinnen: ['gewann', 'gewonnen'], liegen: ['lag', 'gelegen'], rufen: ['rief', 'gerufen'], scheinen: ['schien', 'geschienen'],
  schließen: ['schloss', 'geschlossen'], schwimmen: ['schwamm', 'geschwommen'], singen: ['sang', 'gesungen'], sitzen: ['saß', 'gesessen'],
  springen: ['sprang', 'gesprungen'], stehen: ['stand', 'gestanden'], steigen: ['stieg', 'gestiegen'], verlieren: ['verlor', 'verloren'],
  verstehen: ['verstand', 'verstanden'], ziehen: ['zog', 'gezogen'], bekommen: ['bekam', 'bekommen'],
}

/** Konjunktiv II con forma propia; el resto usa «würde» + infinitivo. */
const subjunctiveStems: Readonly<Record<string, string>> = {
  sein: 'wäre', haben: 'hätte', werden: 'würde', können: 'könnte', müssen: 'müsste', dürfen: 'dürfte',
  mögen: 'möchte', wollen: 'wollte', sollen: 'sollte', wissen: 'wüsste',
}

const inseparable = /^(be|emp|ent|er|ge|miss|ver|zer)/u
const stemOf = (lemma: string) => lemma.endsWith('en') ? lemma.slice(0, -2) : lemma.slice(0, -1)

export function germanParticiple(lemma: string): string {
  const fixed = strong[lemma]
  if (fixed) return fixed[1]
  const stem = stemOf(lemma)
  const ending = germanNeedsE(stem) ? 'et' : 't'
  return (inseparable.test(lemma) || lemma.endsWith('ieren') ? '' : 'ge') + stem + ending
}

/** Formas sobre una raíz que ya termina en «-te» o «-e» (brachte, hätte, wäre). */
const weakEndings = (form: string) => [form, form + 'st', form, form + 'n', form + 't', form + 'n']

function strongEndings(stem: string): string[] {
  const dental = /[td]$/u.test(stem), sibilant = /(s|ß|z|x)$/u.test(stem)
  return [stem, stem + (dental || sibilant ? 'est' : 'st'), stem, stem + 'en', stem + (dental ? 'et' : 't'), stem + 'en']
}

function preterite(lemma: string): string[] {
  const fixed = strong[lemma]
  if (fixed) return fixed[0].endsWith('e') ? weakEndings(fixed[0]) : strongEndings(fixed[0])
  const stem = stemOf(lemma)
  return weakEndings(stem + (germanNeedsE(stem) ? 'ete' : 'te'))
}

const presentOf = (lemma: string) => conjugatePresent('de', lemma) ?? []
const auxiliary = (lemma: string) => withSein.has(lemma) ? 'sein' : 'haben'

/** Formas de un verbo alemán en el tiempo pedido (ich, du, er/sie/es, wir, ihr, sie/Sie). */
export function conjugateGerman(lemmaInput: string, tense: GermanTense): readonly string[] | undefined {
  const lemma = lemmaInput.trim().toLocaleLowerCase('de')
  if (!availableVerbs('de').includes(lemma)) return undefined
  const participle = germanParticiple(lemma)
  switch (tense) {
    case 'praesens': return presentOf(lemma)
    case 'perfekt': return presentOf(auxiliary(lemma)).map((aux) => aux + ' ' + participle)
    case 'praeteritum': return preterite(lemma)
    case 'plusquamperfekt': return preterite(auxiliary(lemma)).map((aux) => aux + ' ' + participle)
    case 'futur1': return presentOf('werden').map((aux) => aux + ' ' + lemma)
    case 'konjunktiv2': {
      const own = subjunctiveStems[lemma]
      if (own) return own === 'wäre' ? ['wäre', 'wärst', 'wäre', 'wären', 'wärt', 'wären'] : weakEndings(own)
      return weakEndings('würde').map((aux) => aux + ' ' + lemma)
    }
  }
}

/** Tiempos que entran en el minijuego según la dificultad del nivel. */
export function germanTensesForDifficulty(difficulty: number): readonly GermanTense[] {
  if (difficulty <= 1) return ['praesens']
  if (difficulty === 2) return ['praesens', 'perfekt']
  if (difficulty === 3) return ['praesens', 'perfekt', 'praeteritum', 'futur1']
  return ['perfekt', 'praeteritum', 'plusquamperfekt', 'futur1', 'konjunktiv2']
}
