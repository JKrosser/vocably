import type { LanguageId } from '../../languages/types.ts'
import { languageKey, type V39LanguageKey } from './content.ts'

/**
 * Vira, la Cartógrafa de las Voces, reconstruye un mapa aprendiendo palabras. La acompaña Punto, el punto del logo
 * de Vocably: reacciona al audio, festeja los aciertos y ayuda con los errores sin hacer sentir mal a nadie.
 */
export type PuntoMood = 'idle' | 'listening' | 'correct' | 'wrong'

/** Punto: el punto lima de la marca con ojos. Cada estado cambia la cara y una animación corta (sin movimiento si se pide). */
export function Punto({ mood = 'idle', className = '' }: { mood?: PuntoMood; className?: string }) {
  return <svg className={'v39-punto is-' + mood + (className ? ' ' + className : '')} viewBox="0 0 64 64" aria-hidden="true">
    {mood === 'listening' && <g className="v39-punto-waves" fill="none" stroke="#b8f36b" strokeWidth="3" strokeLinecap="round">
      <path d="M8 22Q2 32 8 42" /><path d="M56 22Q62 32 56 42" />
    </g>}
    {mood === 'correct' && <g className="v39-punto-sparks" fill="#ffe17a">
      <path d="M10 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" /><path d="M54 8l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" />
    </g>}
    <g className="v39-punto-body">
      <circle cx="32" cy="34" r="19" fill="#b8f36b" stroke="#101114" strokeWidth="2.5" />
      <ellipse cx="25" cy="27" rx="6" ry="3.5" fill="#e7ffc9" opacity=".7" />
      {mood === 'wrong'
        ? <><path d="M22 33q3-3 6 0M36 33q3-3 6 0" fill="none" stroke="#101114" strokeWidth="2.6" strokeLinecap="round" /><path d="M27 42q5 3 10 0" fill="none" stroke="#101114" strokeWidth="2.4" strokeLinecap="round" /></>
        : mood === 'correct'
          ? <><path d="M21 33q4-5 8 0M35 33q4-5 8 0" fill="none" stroke="#101114" strokeWidth="2.8" strokeLinecap="round" /><path d="M25 39q7 8 14 0z" fill="#101114" /></>
          : <><circle cx="25" cy="33" r="3" fill="#101114" /><circle cx="39" cy="33" r="3" fill="#101114" />
            {mood === 'listening' ? <circle cx="32" cy="42" r="2.6" fill="#101114" /> : <path d="M27 41q5 4 10 0" fill="none" stroke="#101114" strokeWidth="2.4" strokeLinecap="round" />}</>}
    </g>
  </svg>
}

type CompanionCopy = Readonly<{
  heroName: string; heroTitle: string; heroLine: string
  idle: string; listening: string; correct: readonly string[]; wrong: readonly string[]; shield: string
  passed: string; failed: string; practice: string
}>

const copy: Readonly<Record<V39LanguageKey, CompanionCopy>> = Object.freeze({
  es: {
    heroName: 'Vira', heroTitle: 'la Cartógrafa de las Voces', heroLine: 'Cada palabra que aprendés le devuelve un pedazo del mapa. Punto te acompaña.',
    idle: 'Tranqui, leé la consigna con calma.', listening: 'Shh… escuchá bien.',
    correct: ['¡Eso! Otra parte del mapa.', '¡Bien ahí!', '¡Perfecto, seguimos!'],
    wrong: ['Casi. Mirá la explicación y seguimos.', 'Equivocarse también es aprender.', 'No pasa nada: la próxima sale.'],
    shield: 'Punto te cubrió: no perdiste vida. Probá de nuevo.',
    passed: '¡Lo logramos! El mapa ya tiene un tramo más.', failed: 'Esta vez no, pero Vira anotó lo que aprendiste. ¿Otra vuelta?', practice: '¡Buena práctica! Cada repaso cuenta.',
  },
  en: {
    heroName: 'Vira', heroTitle: 'the Cartographer of Voices', heroLine: 'Every word you learn brings back a piece of the map. Punto is coming along.',
    idle: 'Take your time and read the prompt.', listening: 'Shh… listen closely.',
    correct: ['Yes! Another piece of the map.', 'Nice one!', 'Perfect, let’s keep going!'],
    wrong: ['Almost. Check the explanation and we’ll move on.', 'Mistakes are part of learning.', 'No worries, you’ll get the next one.'],
    shield: 'Punto covered you: no life lost. Try again.',
    passed: 'We made it! The map has a new stretch.', failed: 'Not this time, but Vira noted what you learned. Another go?', practice: 'Good practice! Every review counts.',
  },
  de: {
    heroName: 'Vira', heroTitle: 'die Kartografin der Stimmen', heroLine: 'Jedes Wort, das du lernst, bringt ein Stück der Karte zurück. Punto ist dabei.',
    idle: 'Lies die Aufgabe in Ruhe.', listening: 'Psst… hör genau hin.',
    correct: ['Ja! Ein weiteres Stück der Karte.', 'Super!', 'Perfekt, weiter geht’s!'],
    wrong: ['Fast. Schau dir die Erklärung an, dann geht’s weiter.', 'Fehler gehören zum Lernen.', 'Kein Problem, die nächste klappt.'],
    shield: 'Punto hat dich geschützt: kein Leben verloren. Versuch es noch einmal.',
    passed: 'Geschafft! Die Karte hat ein neues Stück.', failed: 'Diesmal nicht, aber Vira hat notiert, was du gelernt hast. Noch eine Runde?', practice: 'Gute Übung! Jede Wiederholung zählt.',
  },
  it: {
    heroName: 'Vira', heroTitle: 'la Cartografa delle Voci', heroLine: 'Ogni parola che impari le restituisce un pezzo di mappa. Punto ti accompagna.',
    idle: 'Con calma, leggi la consegna.', listening: 'Shh… ascolta bene.',
    correct: ['Sì! Un altro pezzo di mappa.', 'Bravissimo!', 'Perfetto, andiamo avanti!'],
    wrong: ['Quasi. Guarda la spiegazione e andiamo avanti.', 'Anche sbagliare è imparare.', 'Niente paura: la prossima va meglio.'],
    shield: 'Punto ti ha protetto: nessuna vita persa. Riprova.',
    passed: 'Ce l’abbiamo fatta! La mappa ha un tratto in più.', failed: 'Non stavolta, ma Vira ha annotato cosa hai imparato. Un altro giro?', practice: 'Bella pratica! Ogni ripasso conta.',
  },
  pt: {
    heroName: 'Vira', heroTitle: 'a Cartógrafa das Vozes', heroLine: 'Cada palavra que você aprende devolve um pedaço do mapa. Punto vai junto.',
    idle: 'Com calma, leia o enunciado.', listening: 'Shh… escute bem.',
    correct: ['Isso! Mais um pedaço do mapa.', 'Mandou bem!', 'Perfeito, vamos em frente!'],
    wrong: ['Quase. Veja a explicação e seguimos.', 'Errar também é aprender.', 'Tudo bem: a próxima sai.'],
    shield: 'Punto te protegeu: nenhuma vida perdida. Tente de novo.',
    passed: 'Conseguimos! O mapa ganhou mais um trecho.', failed: 'Dessa vez não, mas a Vira anotou o que você aprendeu. Mais uma?', practice: 'Boa prática! Cada revisão conta.',
  },
  fr: {
    heroName: 'Vira', heroTitle: 'la Cartographe des Voix', heroLine: 'Chaque mot que tu apprends lui rend un morceau de la carte. Punto t’accompagne.',
    idle: 'Prends ton temps pour lire la consigne.', listening: 'Chut… écoute bien.',
    correct: ['Oui ! Un morceau de carte en plus.', 'Bien joué !', 'Parfait, on continue !'],
    wrong: ['Presque. Regarde l’explication et on continue.', 'Se tromper, c’est aussi apprendre.', 'Pas grave : la prochaine sera la bonne.'],
    shield: 'Punto t’a protégé : aucune vie perdue. Réessaie.',
    passed: 'On a réussi ! La carte a un tronçon de plus.', failed: 'Pas cette fois, mais Vira a noté ce que tu as appris. On recommence ?', practice: 'Bel entraînement ! Chaque révision compte.',
  },
})

export function companionCopy(languageId: LanguageId): CompanionCopy { return copy[languageKey[languageId]] }

/** Frase de Punto para un estado. `turn` elige una variante distinta en cada pregunta sin azar. */
export function puntoLine(languageId: LanguageId, mood: PuntoMood, turn = 0): string {
  const text = companionCopy(languageId)
  if (mood === 'correct') return text.correct[turn % text.correct.length]!
  if (mood === 'wrong') return text.wrong[turn % text.wrong.length]!
  return mood === 'listening' ? text.listening : text.idle
}

/** Cada mundo practica una situación de comunicación. Se muestra debajo del nombre del mundo en el mapa. */
const worldCopy: Readonly<Record<V39LanguageKey, Readonly<Record<'forest' | 'mountain' | 'city' | 'castle', readonly [string, string]>>>> = Object.freeze({
  es: { forest: ['Bosque de los Saludos', 'Presentarte y primeros intercambios'], mountain: ['Montaña del Eco', 'Escuchar y pronunciar'], city: ['Ciudad de las Charlas', 'Conversaciones de todos los días y registro'], castle: ['Archivo del Castillo', 'Gramática y expresiones más complejas'] },
  en: { forest: ['Forest of Greetings', 'Introductions and first exchanges'], mountain: ['Echo Mountain', 'Listening and pronunciation'], city: ['City of Chats', 'Everyday conversations and register'], castle: ['Castle Archive', 'Grammar and more complex expressions'] },
  de: { forest: ['Wald der Grüße', 'Sich vorstellen und erste Gespräche'], mountain: ['Echoberg', 'Hören und Aussprache'], city: ['Stadt der Gespräche', 'Alltagsgespräche und Register'], castle: ['Archiv der Burg', 'Grammatik und komplexere Ausdrücke'] },
  it: { forest: ['Bosco dei Saluti', 'Presentarsi e primi scambi'], mountain: ['Monte dell’Eco', 'Ascolto e pronuncia'], city: ['Città delle Chiacchiere', 'Conversazioni quotidiane e registro'], castle: ['Archivio del Castello', 'Grammatica ed espressioni più complesse'] },
  pt: { forest: ['Bosque dos Cumprimentos', 'Apresentar-se e primeiras trocas'], mountain: ['Montanha do Eco', 'Escuta e pronúncia'], city: ['Cidade das Conversas', 'Conversas do dia a dia e registro'], castle: ['Arquivo do Castelo', 'Gramática e expressões mais complexas'] },
  fr: { forest: ['Forêt des Salutations', 'Se présenter et premiers échanges'], mountain: ['Mont de l’Écho', 'Écoute et prononciation'], city: ['Ville des Conversations', 'Conversations du quotidien et registre'], castle: ['Archives du Château', 'Grammaire et expressions plus complexes'] },
})

export function worldCopyFor(languageId: LanguageId, worldId: string): readonly [string, string] | undefined {
  return (worldCopy[languageKey[languageId]] as Record<string, readonly [string, string]>)[worldId]
}
