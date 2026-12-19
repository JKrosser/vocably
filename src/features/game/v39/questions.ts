import type { LanguageId, RegionalVariantId, VocabularyGameMode } from '../../languages/types.ts'
import { languageKey, vocabularyV39, type V39LanguageKey, type V39Lexeme, basicLexemes, isBasicId } from './content.ts'
import { conjugatePresent, irregularVerbs, personLabels, regularVerbs } from '../../languages/conjugation.ts'
import { expandAlternatives } from '../../languages/italianTenses.ts'
import { tenseSystem } from '../../languages/tenses.ts'
import { splitArticle } from '../../languages/articles.ts'
import { conversationForLevel, conversationTurn, parseConversationId } from './conversations.ts'

export type QuestionOption = Readonly<{ id: string; text: string }>
export type MemoryPair = Readonly<{ id: string; word: string; synonym: string }>
export type V39Question = Readonly<{
  id: string
  itemId: string
  mode: VocabularyGameMode
  prompt: string
  hint: string
  expected: string
  options: readonly QuestionOption[]
  fragments: readonly string[]
  pairs: readonly MemoryPair[]
  correctFeedback: string
  /** Solo en conjugación: todas las formas del verbo, para no aceptar la de otra persona como error de tipeo. */
  paradigm: readonly string[]
  /** Otras respuestas igual de válidas (p. ej. «sono andata» además de «sono andato»). */
  alternatives: readonly string[]
  /** Persona pedida en conjugación (índice de personLabels); -1 en el resto. */
  person: number
  explanation: string
  /** Artículo que tiene que llevar la respuesta escrita («der», «l'»…); vacío si no lleva. */
  article: string
  /** Solo en conversación: quién habla y lo que ya se dijo (guardián y respuestas de Vira). */
  speaker?: string
  transcript?: readonly Readonly<{ npc: string; you: string }>[]
}>

const copy: Readonly<Record<V39LanguageKey, Readonly<Record<string, string>>>> = Object.freeze({
  es: {
    definition: '¿Qué palabra corresponde a esta definición?', meaning: '¿Qué significa esta palabra?', synonym: 'Elegí una palabra de significado parecido.',
    antonym: 'Elegí una palabra de significado opuesto.', complete: 'Escribí la palabra que corresponde a la definición.',
    scramble: 'Tocá las letras para formar la palabra.', memory: 'Encontrá cuatro parejas: cada palabra con su sinónimo.',
    intruder: 'Elegí el antónimo de la palabra objetivo.', order: 'Reconstruí la frase prestando atención a los conectores.',
    grammar: 'Revisá concordancia, tiempos verbales y pronombres relativos.', listening: 'Escuchá la pronunciación y escribí la palabra.',
    memoryPrompt: 'Encontrá las cuatro parejas: palabra y sinónimo.', retry: 'No coincide. Probá otra vez.', memoryBasic: 'Encontrá cuatro parejas: cada palabra con su traducción.', memoryPromptBasic: 'Encontrá las cuatro parejas: palabra y traducción.',
    definitionType: 'INMERSIÓN', meaningType: 'SIGNIFICADO', synonymType: 'SINÓNIMO', antonymType: 'ANTÓNIMO',
    completeType: 'COMPLETÁ LA PALABRA', scrambleType: 'ORDENÁ LAS LETRAS', memoryType: 'MEMORIA DE PALABRAS',
    intruderType: 'ENCONTRÁ EL INTRUSO', orderType: 'ORDENÁ LA FRASE', grammarType: 'GRAMÁTICA Y USO', listeningType: 'ESCUCHÁ Y ESCRIBÍ',
    conjugation: 'Escribí el verbo en presente para esa persona.', conjugationType: 'CONJUGÁ EL VERBO', conversation: 'Elegí la respuesta que sigue mejor la conversación.', conversationType: 'CONVERSACIÓN',
  },
  en: {
    definition: 'Which word matches this definition?', meaning: 'What does this word mean?', synonym: 'Choose a word with a similar meaning.',
    antonym: 'Choose a word with the opposite meaning.', complete: 'Type the word that matches the definition.',
    scramble: 'Tap the letters to build the word.', memory: 'Find four pairs: each word and its synonym.',
    intruder: 'Choose the antonym of the target word.', order: 'Rebuild the sentence, paying attention to its connectors.',
    grammar: 'Check agreement, verb forms, and relative pronouns.', listening: 'Listen to the pronunciation and type the word.',
    memoryPrompt: 'Find the four pairs: each word and its synonym.', retry: 'That pair does not match. Try again.', memoryBasic: 'Find four pairs: each word and its translation.', memoryPromptBasic: 'Find the four pairs: word and translation.',
    definitionType: 'IMMERSION', meaningType: 'MEANING', synonymType: 'SYNONYM', antonymType: 'ANTONYM',
    completeType: 'COMPLETE THE WORD', scrambleType: 'UNSCRAMBLE', memoryType: 'WORD MEMORY',
    intruderType: 'FIND THE INTRUDER', orderType: 'ORDER THE SENTENCE', grammarType: 'GRAMMAR AND USE', listeningType: 'LISTEN AND WRITE',
    conjugation: 'Write the present-tense form for that person.', conjugationType: 'CONJUGATE THE VERB', conversation: 'Choose the reply that best continues the conversation.', conversationType: 'CONVERSATION',
  },
  de: {
    definition: 'Welches Wort passt zu dieser Definition?', meaning: 'Was bedeutet dieses Wort?', synonym: 'Wähle ein Wort mit ähnlicher Bedeutung.',
    antonym: 'Wähle ein Wort mit der gegenteiligen Bedeutung.', complete: 'Schreibe das Wort zur Definition.',
    scramble: 'Tippe die Buchstaben in der richtigen Reihenfolge an.', memory: 'Finde vier Paare: jedes Wort mit seinem Synonym.',
    intruder: 'Wähle das Gegenteil des Zielworts.', order: 'Setze den Satz zusammen und achte auf die Verbindungen.',
    grammar: 'Achte auf Übereinstimmung, Verbformen und Relativpronomen.', listening: 'Höre die Aussprache und schreibe das Wort.',
    memoryPrompt: 'Finde vier Paare: Wort und Synonym.', retry: 'Das Paar passt nicht. Versuch es noch einmal.', memoryBasic: 'Finde vier Paare: jedes Wort mit seiner Übersetzung.', memoryPromptBasic: 'Finde vier Paare: Wort und Übersetzung.',
    definitionType: 'IMMERSION', meaningType: 'BEDEUTUNG', synonymType: 'SYNONYM', antonymType: 'ANTONYM',
    completeType: 'WORT ERGÄNZEN', scrambleType: 'BUCHSTABEN ORDNEN', memoryType: 'WORTPAARE',
    intruderType: 'FINDEN DEN FREMDEINTRAG', orderType: 'SATZ ORDNEN', grammarType: 'GRAMMATIK UND GEBRAUCH', listeningType: 'HÖREN UND SCHREIBEN',
    conjugation: 'Schreibe die Präsensform für diese Person.', conjugationType: 'VERB KONJUGIEREN', conversation: 'Wähle die Antwort, die das Gespräch am besten fortsetzt.', conversationType: 'GESPRÄCH',
  },
  it: {
    definition: 'Quale parola corrisponde a questa definizione?', meaning: 'Che cosa significa questa parola?', synonym: 'Scegli una parola con un significato simile.',
    antonym: 'Scegli una parola con significato opposto.', complete: 'Scrivi la parola che corrisponde alla definizione.',
    scramble: 'Tocca le lettere nell’ordine corretto.', memory: 'Trova quattro coppie: ogni parola con il suo sinonimo.',
    intruder: 'Scegli il contrario della parola indicata.', order: 'Ricostruisci la frase prestando attenzione ai connettivi.',
    grammar: 'Controlla concordanze, forme verbali e pronomi relativi.', listening: 'Ascolta la pronuncia e scrivi la parola.',
    memoryPrompt: 'Trova quattro coppie: parola e sinonimo.', retry: 'La coppia non corrisponde. Riprova.', memoryBasic: 'Trova quattro coppie: ogni parola con la sua traduzione.', memoryPromptBasic: 'Trova quattro coppie: parola e traduzione.',
    definitionType: 'IMMERSIONE', meaningType: 'SIGNIFICATO', synonymType: 'SINONIMO', antonymType: 'CONTRARIO',
    completeType: 'COMPLETA LA PAROLA', scrambleType: 'RIORDINA LE LETTERE', memoryType: 'MEMORIA DI PAROLE',
    intruderType: 'TROVA L’INTRUSO', orderType: 'ORDINA LA FRASE', grammarType: 'GRAMMATICA E USO', listeningType: 'ASCOLTA E SCRIVI',
    conjugation: 'Scrivi il verbo nel tempo indicato per quella persona.', conjugationType: 'CONIUGA IL VERBO', conversation: 'Scegli la risposta che continua meglio la conversazione.', conversationType: 'CONVERSAZIONE',
  },
  pt: {
    definition: 'Qual palavra corresponde a esta definição?', meaning: 'O que esta palavra significa?', synonym: 'Escolha uma palavra com significado parecido.',
    antonym: 'Escolha uma palavra com significado oposto.', complete: 'Escreva a palavra que corresponde à definição.',
    scramble: 'Toque nas letras para formar a palavra.', memory: 'Encontre quatro pares: cada palavra e seu sinônimo.',
    intruder: 'Escolha o antônimo da palavra indicada.', order: 'Reconstrua a frase observando os conectivos.',
    grammar: 'Observe a concordância, os verbos e os pronomes relativos.', listening: 'Ouça a pronúncia e escreva a palavra.',
    memoryPrompt: 'Encontre os quatro pares: palavra e sinônimo.', retry: 'Esse par não corresponde. Tente de novo.', memoryBasic: 'Encontre quatro pares: cada palavra e sua tradução.', memoryPromptBasic: 'Encontre os quatro pares: palavra e tradução.',
    definitionType: 'IMERSÃO', meaningType: 'SIGNIFICADO', synonymType: 'SINÔNIMO', antonymType: 'ANTÔNIMO',
    completeType: 'COMPLETE A PALAVRA', scrambleType: 'ORDENE AS LETRAS', memoryType: 'MEMÓRIA DE PALAVRAS',
    intruderType: 'ENCONTRE O INTRUSO', orderType: 'ORDENE A FRASE', grammarType: 'GRAMÁTICA E USO', listeningType: 'OUÇA E ESCREVA',
    conjugation: 'Escreva o verbo no presente para essa pessoa.', conjugationType: 'CONJUGUE O VERBO', conversation: 'Escolha a resposta que melhor continua a conversa.', conversationType: 'CONVERSA',
  },
  fr: {
    definition: 'Quel mot correspond à cette définition ?', meaning: 'Que veut dire ce mot ?', synonym: 'Choisis un mot de sens proche.',
    antonym: 'Choisis un mot de sens contraire.', complete: 'Écris le mot qui correspond à la définition.',
    scramble: 'Touche les lettres dans le bon ordre.', memory: 'Trouve quatre paires : chaque mot avec son synonyme.',
    intruder: 'Choisis le contraire du mot indiqué.', order: 'Remets la phrase dans l’ordre en faisant attention aux liaisons logiques.',
    grammar: 'Vérifie les accords, les formes verbales et les pronoms relatifs.', listening: 'Écoute la prononciation et écris le mot.',
    memoryPrompt: 'Trouve quatre paires : mot et synonyme.', retry: 'Cette paire ne correspond pas. Réessaie.', memoryBasic: 'Trouve quatre paires : chaque mot avec sa traduction.', memoryPromptBasic: 'Trouve quatre paires : mot et traduction.',
    definitionType: 'IMMERSION', meaningType: 'SENS', synonymType: 'SYNONYME', antonymType: 'CONTRAIRE',
    completeType: 'COMPLÈTE LE MOT', scrambleType: 'REMETS LES LETTRES', memoryType: 'MÉMOIRE DES MOTS',
    intruderType: 'TROUVE L’INTRUS', orderType: 'REMETS LA PHRASE', grammarType: 'GRAMMAIRE ET USAGE', listeningType: 'ÉCOUTE ET ÉCRIS',
    conjugation: 'Écris le verbe au temps indiqué pour cette personne.', conjugationType: 'CONJUGUE LE VERBE', conversation: 'Choisis la réponse qui poursuit le mieux la conversation.', conversationType: 'CONVERSATION',
  },
})

/** Parte la frase de ejemplo de la palabra en tres a cinco fragmentos para ordenar. */
function orderFragments(example: string): readonly string[] {
  const words = example.trim().split(/\s+/)
  if (words.length <= 4) return words
  const parts = Math.min(5, Math.ceil(words.length / 2)), size = Math.ceil(words.length / parts)
  const fragments: string[] = []
  for (let i = 0; i < words.length; i += size) fragments.push(words.slice(i, i + size).join(' '))
  return fragments
}

/** Frases cotidianas para «Gramática y uso»: la primera es la correcta; las otras tres tienen un error típico. */
const grammarSets: Readonly<Record<V39LanguageKey, readonly (readonly string[])[]>> = Object.freeze({
  es: [
    ['Ayer fuimos al cine con mis primos.', 'Ayer vamos al cine con mis primos.', 'Ayer fuimos al cine con mis primo.', 'Ayer fuimos en el cine con mis primos.'],
    ['A mi hermana le gustan las películas de terror.', 'A mi hermana le gusta las películas de terror.', 'Mi hermana le gustan las películas de terror.', 'A mi hermana les gustan las películas de terror.'],
    ['Si tengo tiempo, te llamo esta noche.', 'Si tendré tiempo, te llamo esta noche.', 'Si tengo tiempo, te llamé esta noche.', 'Si tengo tiempo, llamo te esta noche.'],
    ['Las llaves están arriba de la mesa.', 'Las llaves está arriba de la mesa.', 'Las llaves son arriba de la mesa.', 'Los llaves están arriba de la mesa.'],
    ['Hace dos años que vivo en este barrio.', 'Hace dos años que viví en este barrio.', 'Hacen dos años que vivo en este barrio.', 'Hace dos años que vivo a este barrio.'],
    ['Quiero que vengas a cenar el sábado.', 'Quiero que venís a cenar el sábado.', 'Quiero que vengas a cenar en el sábado.', 'Quiero vengas a cenar el sábado.'],
    ['El tren que tomamos llegó con una hora de atraso.', 'El tren que tomamos llegaron con una hora de atraso.', 'El tren quien tomamos llegó con una hora de atraso.', 'El tren que tomamos llegó con un hora de atraso.'],
    ['No encontré a nadie en la oficina.', 'No encontré nadie en la oficina.', 'No encontré a alguien en la oficina.', 'No encontré a nadie a la oficina.'],
  ],
  en: [
    ['We went to the cinema with my cousins yesterday.', 'We go to the cinema with my cousins yesterday.', 'We went to the cinema with my cousin’s yesterday.', 'We went at the cinema with my cousins yesterday.'],
    ['My sister doesn’t like horror films.', 'My sister don’t like horror films.', 'My sister doesn’t likes horror films.', 'My sister not like horror films.'],
    ['If I have time, I’ll call you tonight.', 'If I will have time, I’ll call you tonight.', 'If I have time, I called you tonight.', 'If I have time, I’ll call to you tonight.'],
    ['The keys are on the kitchen table.', 'The keys is on the kitchen table.', 'The keys are in the kitchen table.', 'The keys are on kitchen the table.'],
    ['I have lived in this neighbourhood for two years.', 'I live in this neighbourhood since two years.', 'I have lived in this neighbourhood since two years.', 'I have living in this neighbourhood for two years.'],
    ['She wants me to come for dinner on Saturday.', 'She wants that I come for dinner on Saturday.', 'She wants me to come for dinner in Saturday.', 'She want me to come for dinner on Saturday.'],
    ['The train we took arrived an hour late.', 'The train we took arrive an hour late.', 'The train who we took arrived an hour late.', 'The train we took arrived a hour late.'],
    ['There wasn’t anybody in the office.', 'There wasn’t nobody in the office.', 'There weren’t anybody in the office.', 'It wasn’t anybody in the office.'],
  ],
  de: [
    ['Gestern sind wir mit meinen Cousins ins Kino gegangen.', 'Gestern haben wir mit meinen Cousins ins Kino gegangen.', 'Gestern wir sind mit meinen Cousins ins Kino gegangen.', 'Gestern sind wir mit meine Cousins ins Kino gegangen.'],
    ['Meiner Schwester gefallen Horrorfilme nicht.', 'Meine Schwester gefallen Horrorfilme nicht.', 'Meiner Schwester gefällt Horrorfilme nicht.', 'Meiner Schwester gefallen nicht Horrorfilme.'],
    ['Wenn ich Zeit habe, rufe ich dich heute Abend an.', 'Wenn ich habe Zeit, rufe ich dich heute Abend an.', 'Wenn ich Zeit habe, ich rufe dich heute Abend an.', 'Wenn ich Zeit habe, rufe ich dir heute Abend an.'],
    ['Die Schlüssel liegen auf dem Küchentisch.', 'Die Schlüssel liegt auf dem Küchentisch.', 'Die Schlüssel liegen auf den Küchentisch.', 'Der Schlüssel liegen auf dem Küchentisch.'],
    ['Ich wohne seit zwei Jahren in diesem Viertel.', 'Ich wohne seit zwei Jahre in diesem Viertel.', 'Ich wohne für zwei Jahren in diesem Viertel.', 'Ich seit zwei Jahren wohne in diesem Viertel.'],
    ['Ich möchte, dass du am Samstag zum Essen kommst.', 'Ich möchte, dass du kommst am Samstag zum Essen.', 'Ich möchte, dass du im Samstag zum Essen kommst.', 'Ich möchte, dass du am Samstag zum Essen kommen.'],
    ['Der Zug, den wir genommen haben, kam eine Stunde zu spät.', 'Der Zug, der wir genommen haben, kam eine Stunde zu spät.', 'Der Zug, den wir haben genommen, kam eine Stunde zu spät.', 'Der Zug, den wir genommen haben, kam einen Stunde zu spät.'],
    ['Im Büro habe ich niemanden gesehen.', 'Im Büro ich habe niemanden gesehen.', 'Im Büro habe ich niemand nicht gesehen.', 'In Büro habe ich niemanden gesehen.'],
  ],
  it: [
    ['Ieri siamo andati al cinema con i miei cugini.', 'Ieri abbiamo andato al cinema con i miei cugini.', 'Ieri siamo andati al cinema con miei cugini.', 'Ieri siamo andato al cinema con i miei cugini.'],
    ['A mia sorella non piacciono i film dell’orrore.', 'A mia sorella non piace i film dell’orrore.', 'Mia sorella non piacciono i film dell’orrore.', 'Alla mia sorella non piacciono i film dell’orrore.'],
    ['Se ho tempo, ti chiamo stasera.', 'Se avrei tempo, ti chiamo stasera.', 'Se ho tempo, chiamo ti stasera.', 'Se ho tempo, ti ho chiamato stasera.'],
    ['Le chiavi sono sul tavolo della cucina.', 'Le chiavi è sul tavolo della cucina.', 'Le chiavi sono sulla tavolo della cucina.', 'Le chiavi sono sul tavolo del cucina.'],
    ['Vivo in questo quartiere da due anni.', 'Vivo in questo quartiere per due anni fa.', 'Vivo in questo quartiere da due anno.', 'Ho vissuto in questo quartiere da due anni fa.'],
    ['Voglio che tu venga a cena sabato.', 'Voglio che tu vieni a cena sabato.', 'Voglio che tu venga a cena in sabato.', 'Voglio tu venga a cena sabato.'],
    ['Il treno che abbiamo preso è arrivato con un’ora di ritardo.', 'Il treno che abbiamo preso ha arrivato con un’ora di ritardo.', 'Il treno chi abbiamo preso è arrivato con un’ora di ritardo.', 'Il treno che abbiamo preso è arrivato con un ora di ritardo.'],
    ['In ufficio non ho visto nessuno.', 'In ufficio ho visto nessuno.', 'In ufficio non ho visto qualcuno.', 'In ufficio non ho veduto nessuni.'],
  ],
  pt: [
    ['Ontem a gente foi ao cinema com meus primos.', 'Ontem a gente fomos ao cinema com meus primos.', 'Ontem a gente vai ao cinema com meus primos.', 'Ontem a gente foi no cinema com meu primos.'],
    ['Minha irmã não gosta de filmes de terror.', 'Minha irmã não gosta filmes de terror.', 'Minha irmã não gostam de filmes de terror.', 'A minha irmã não gosta de filme de terrores.'],
    ['Se eu tiver tempo, te ligo hoje à noite.', 'Se eu ter tempo, te ligo hoje à noite.', 'Se eu tenho tempo, te liguei hoje à noite.', 'Se eu tiver tempo, te ligo hoje a noite de.'],
    ['As chaves estão em cima da mesa da cozinha.', 'As chaves está em cima da mesa da cozinha.', 'As chaves são em cima da mesa da cozinha.', 'Os chaves estão em cima da mesa da cozinha.'],
    ['Moro neste bairro há dois anos.', 'Moro neste bairro faz dois ano.', 'Moro neste bairro desde dois anos.', 'Morei neste bairro há dois anos atrás ainda.'],
    ['Quero que você venha jantar no sábado.', 'Quero que você vem jantar no sábado.', 'Quero que você venha jantar em sábado.', 'Quero você venha jantar no sábado.'],
    ['O trem que pegamos chegou com uma hora de atraso.', 'O trem que pegamos chegaram com uma hora de atraso.', 'O trem quem pegamos chegou com uma hora de atraso.', 'O trem que pegamos chegou com um hora de atraso.'],
    ['Não encontrei ninguém no escritório.', 'Não encontrei alguém nenhum no escritório.', 'Não encontrei ninguém em o escritório.', 'Não encontramos eu ninguém no escritório.'],
  ],
  fr: [
    ['Hier, nous sommes allés au cinéma avec mes cousins.', 'Hier, nous avons allé au cinéma avec mes cousins.', 'Hier, nous sommes allés à le cinéma avec mes cousins.', 'Hier, nous sommes allé au cinéma avec mes cousins.'],
    ['Ma sœur n’aime pas les films d’horreur.', 'Ma sœur ne aime pas les films d’horreur.', 'Ma sœur n’aime les films d’horreur.', 'Ma sœur n’aime pas des films d’horreur.'],
    ['Si j’ai le temps, je t’appelle ce soir.', 'Si j’aurai le temps, je t’appelle ce soir.', 'Si je ai le temps, je t’appelle ce soir.', 'Si j’ai le temps, je appelle toi ce soir.'],
    ['Les clés sont sur la table de la cuisine.', 'Les clés est sur la table de la cuisine.', 'Les clés sont sur le table de la cuisine.', 'Les clés sont sur la table de le cuisine.'],
    ['J’habite dans ce quartier depuis deux ans.', 'J’habite dans ce quartier pour deux ans.', 'J’habite dans ce quartier depuis deux an.', 'Je habite dans ce quartier depuis deux ans.'],
    ['Je veux que tu viennes dîner samedi.', 'Je veux que tu viens dîner samedi.', 'Je veux tu viennes dîner samedi.', 'Je veux que tu viennes dîner le samedi dernier.'],
    ['Le train que nous avons pris est arrivé avec une heure de retard.', 'Le train qui nous avons pris est arrivé avec une heure de retard.', 'Le train que nous avons pris a arrivé avec une heure de retard.', 'Le train que nous avons pris est arrivé avec un heure de retard.'],
    ['Je n’ai vu personne au bureau.', 'Je n’ai pas vu personne au bureau.', 'Je ai vu personne au bureau.', 'Je n’ai vu personne à le bureau.'],
  ],
})
/**
 * Un turno de un jefe-conversación: el guardián dice algo y hay que elegir la respuesta adecuada entre tres.
 * Arriba se ve lo que ya se dijo, con las respuestas correctas de Vira.
 */
export function buildConversationQuestion(itemId: string, languageId: LanguageId, random: () => number = Math.random): V39Question | undefined {
  const at = parseConversationId(itemId), key = languageKey[languageId]
  const conversation = at && conversationForLevel(at.level), turn = at && conversationTurn(at.level, at.turn, key)
  if (!at || !conversation || !turn) return undefined
  const transcript = Array.from({ length: at.turn }, (_, index) => conversationTurn(at.level, index, key)).flatMap((previous) => previous ? [{ npc: previous.npc, you: previous.correct }] : [])
  return {
    id: 'conversation-' + itemId, itemId, mode: 'conversation', prompt: turn.npc, hint: copy[key].conversation + ' ' + conversation.setting[key],
    expected: turn.correct, options: shuffled([turn.correct, ...turn.wrong], random).map((text, index) => ({ id: 'reply-' + index, text })),
    fragments: [], pairs: [], correctFeedback: turn.correct, paradigm: [], alternatives: [], person: -1, explanation: turn.correct, article: '',
    speaker: conversation.emoji + ' ' + conversation.npc, transcript,
  }
}

/** Elige siempre la misma frase para la misma palabra, repartiendo las ocho entre todo el vocabulario. */
function grammarFor(key: V39LanguageKey, id: string): readonly string[] {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  const sets = grammarSets[key]
  return sets[hash % sets.length]
}

function shuffled<T>(values: readonly T[], random: () => number): T[] {
  const copy = [...values]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
const options = (correct: string, values: readonly string[], random: () => number, maximum = 4): QuestionOption[] =>
  shuffled([correct, ...shuffled(uniqueDistractors(correct, values), random).slice(0, maximum - 1)], random).map((text, index) => ({ id: 'option-' + index, text }))

/** «Encontrá el intruso»: el contrario (correcta), el sinónimo como trampa y dos palabras más. Nunca la de la consigna. */
function intruderOptions(entry: Readonly<{ word: string; synonym: string; antonym: string }>, words: readonly string[], random: () => number): QuestionOption[] {
  const key = (value: string) => value.trim().normalize('NFC').toLocaleLowerCase()
  const taken = new Set([key(entry.word), key(entry.antonym), key(entry.synonym)])
  const fillers = shuffled(words.filter((word) => !taken.has(key(word))), random).slice(0, 2)
  return options(entry.antonym, [...(key(entry.synonym) === key(entry.word) ? [] : [entry.synonym]), ...fillers, ...shuffled(words.filter((word) => !taken.has(key(word))), random)], random, 4)
}

/** Distractores sin repetidos (sin distinguir mayúsculas) y distintos de la respuesta correcta. */
function uniqueDistractors(correct: string, values: readonly string[]): string[] {
  const key = (value: string) => value.trim().normalize('NFC').toLocaleLowerCase()
  const seen = new Set([key(correct)]), result: string[] = []
  for (const value of values) {
    if (!value || seen.has(key(value))) continue
    seen.add(key(value)); result.push(value)
  }
  return result
}

/**
 * Opciones equivocadas de «Significado»: definiciones de palabras de la misma clase (verbo con verbo, adjetivo con
 * adjetivo), primero las del mismo tema o de dificultad parecida, y nunca la de un sinónimo, que también sería correcta.
 */
function meaningDistractors(item: V39Lexeme, pool: readonly V39Lexeme[], key: V39LanguageKey, random: () => number): string[] {
  const norm = (value: string) => value.trim().normalize('NFC').toLocaleLowerCase()
  const entry = item[key], word = norm(entry.word), synonym = norm(entry.synonym), definition = norm(entry.definition)
  const candidates = pool.filter((other) => {
    const value = other[key]
    if (other.id === item.id || !value.definition || norm(value.definition) === definition) return false
    const otherWord = norm(value.word), otherSynonym = norm(value.synonym)
    // Si una es sinónimo de la otra, su definición también vale: quedaría más de una respuesta correcta.
    return otherWord !== word && otherWord !== synonym && (!otherSynonym || (otherSynonym !== word && otherSynonym !== synonym))
  })
  const closeness = (other: V39Lexeme) => (other.pos === item.pos ? 0 : 100)
    + (item.topic ? (other.topic === item.topic ? 0 : 10) : Math.abs(other.difficulty - item.difficulty))
  // Se devuelven solo las tres más cercanas: `options` mezcla lo que recibe y no respetaría el orden.
  return uniqueDistractors(entry.definition, shuffled(candidates, random).sort((a, b) => closeness(a) - closeness(b)).map((other) => other[key].definition)).slice(0, 3)
}

function buildPairs(current: V39Lexeme, languageId: LanguageId, random: () => number): MemoryPair[] {
  const key = languageKey[languageId]
  const source = isBasicId(current.id) ? basicLexemes() : vocabularyV39
  const candidates = shuffled([current, ...source.filter((item) => item.id !== current.id)], random)
  const used = new Set<string>(), pairs: MemoryPair[] = []
  for (const item of candidates) {
    const word = item[key].word, synonym = item[key].synonym
    const a = word.normalize('NFC').toLocaleLowerCase(), b = synonym.normalize('NFC').toLocaleLowerCase()
    if (!a || !b || a === b || used.has(a) || used.has(b)) continue
    used.add(a); used.add(b); pairs.push({ id: item.id, word, synonym })
    if (pairs.length === 4) break
  }
  return pairs
}

/** Se suma a la consigna cuando la respuesta escrita tiene que llevar artículo. */
const articleHint: Readonly<Record<V39LanguageKey, string>> = Object.freeze({ es: '(con artículo)', en: '', de: '(mit Artikel)', it: '(con l’articolo)', pt: '(com artigo)', fr: '(avec l’article)' })

export function buildV39Question(item: V39Lexeme, mode: VocabularyGameMode, languageId: LanguageId, random: () => number = Math.random): V39Question {
  const key = languageKey[languageId], entry = item[key], text = copy[key]
  // Las opciones equivocadas salen del mismo tipo de vocabulario que la palabra: básico con básico.
  const pool = isBasicId(item.id) ? basicLexemes() : vocabularyV39
  const all = pool.map((word) => word[key])
  const grammar = grammarFor(key, item.id)
  const sentence = orderFragments(entry.example)
  const distractorDefinitions = meaningDistractors(item, pool, key, random)
  const synonymWords = all.filter((value) => value.word !== entry.word).map((value) => value.synonym)
  const antonymWords = all.filter((value) => value.word !== entry.word).map((value) => value.antonym)
  const base = {
    id: mode + '-' + item.id, itemId: item.id, mode, prompt: '', hint: text[mode], expected: '', options: [] as QuestionOption[],
    fragments: [] as string[], pairs: [] as MemoryPair[], correctFeedback: entry.word, paradigm: [] as string[], alternatives: [] as string[], person: -1,
    explanation: entry.definition, article: '',
  }
  // Vocabulario básico: la palabra lleva artículo en los idiomas que lo marcan, y la respuesta escrita también.
  const { article, noun } = isBasicId(item.id) ? splitArticle(languageId, entry.word) : { article: '', noun: entry.word }
  const withArticle = article ? ' ' + articleHint[key] : ''
  switch (mode) {
    case 'immersion':
      return { ...base, prompt: entry.definition, hint: text.definition + withArticle, expected: entry.word, article }
    case 'meaning':
      return { ...base, prompt: entry.word, hint: text.meaning, expected: entry.definition, options: options(entry.definition, distractorDefinitions, random) }
    case 'synonym':
      return { ...base, prompt: entry.word, hint: text.synonym, expected: entry.synonym, options: options(entry.synonym, synonymWords, random) }
    case 'antonym':
      return { ...base, prompt: entry.word, hint: text.antonym, expected: entry.antonym, options: options(entry.antonym, antonymWords, random) }
    case 'complete':
      return { ...base, prompt: entry.definition, hint: text.complete + withArticle, expected: entry.word, article }
    case 'scramble':
      // El artículo va como una ficha entera («der », «l'») y las letras del sustantivo, sueltas.
      return { ...base, prompt: entry.definition, hint: text.scramble, expected: entry.word, fragments: shuffled([...(article ? [article.endsWith("'") ? article : article + ' '] : []), ...noun], random) }
    case 'memory': {
      // El cartel muestra las parejas del tablero, no la definición de una palabra que no está en juego.
      const pairs = buildPairs(item, languageId, random)
      // En el vocabulario básico la pareja es palabra + traducción, no sinónimo.
      const basic = isBasicId(item.id)
      return { ...base, prompt: basic ? text.memoryPromptBasic : text.memoryPrompt, hint: basic ? text.memoryBasic : text.memory, expected: 'memory-complete', pairs, correctFeedback: '', explanation: pairs.map((pair) => pair.word + ' = ' + pair.synonym).join(' · ') }
    }
    case 'intruder':
      return { ...base, prompt: entry.word, hint: text.intruder, expected: entry.antonym, options: intruderOptions(entry, all.map((value) => value.word), random) }
    case 'order':
      return { ...base, prompt: shuffled(sentence, random).join('  /  '), hint: text.order, expected: sentence.join(' '), fragments: sentence }
    case 'grammar':
      return { ...base, prompt: ({ es: 'Elegí la oración que mantiene la concordancia y la relación lógica entre sus partes.', en: 'Choose the sentence with correct agreement and logical clause structure.', de: 'Wähle den Satz mit korrekter Übereinstimmung und stimmigem Satzbau.', it: 'Scegli la frase con concordanze e collegamenti logici corretti.', pt: 'Escolha a frase com concordância e articulação lógica adequadas.', fr: 'Choisis la phrase avec les bons accords et une structure logique.' } as const)[key], hint: text.grammar, expected: grammar[0], options: shuffled(grammar, random).map((value, index) => ({ id: 'grammar-' + index, text: value })) }
    case 'conversation':
    case 'listening':
      return { ...base, prompt: entry.word, hint: text.listening + withArticle, expected: entry.word, article }
    case 'conjugation': {
      // Niveles iniciales: solo verbos regulares; desde dificultad 3 entran también los irregulares.
      const pool = item.difficulty <= 2 ? regularVerbs(languageId) : [...regularVerbs(languageId), ...irregularVerbs(languageId), ...irregularVerbs(languageId)]
      const lemma = pool[Math.floor(random() * pool.length)] ?? pool[0]!
      // En italiano y alemán entran todos los tiempos, según la dificultad; en el resto, el presente.
      const system = tenseSystem(languageId)
      const tenses = system?.forDifficulty(item.difficulty) ?? []
      const tense = tenses.length ? tenses[Math.floor(random() * tenses.length)]! : undefined
      const forms = (tense && system ? system.conjugate(lemma, tense) : conjugatePresent(languageId, lemma)) ?? []
      const labels = personLabels[languageId]
      const person = Math.floor(random() * forms.length)
      const [expected = '', ...alternatives] = expandAlternatives(forms[person] ?? '')
      const label = system?.tenses.find((entry) => entry.id === tense)?.label ?? ''
      const tenseLabel = tense ? ' · ' + (languageId === 'it' ? label.toLocaleLowerCase('it') : label) : ''
      return {
        ...base, prompt: lemma + ' · ' + labels[person] + tenseLabel, hint: text.conjugation, expected, alternatives, paradigm: forms, person,
        correctFeedback: forms[person] ?? '', explanation: forms.map((form, index) => labels[index] + ' ' + form).join(' · '),
      }
    }
  }
}

export function questionModeLabel(mode: VocabularyGameMode, languageId: LanguageId): string {
  const key = languageKey[languageId], name = mode === 'immersion' ? 'definitionType' : mode === 'meaning' ? 'meaningType' : mode === 'synonym' ? 'synonymType'
    : mode === 'antonym' ? 'antonymType' : mode === 'complete' ? 'completeType' : mode === 'scramble' ? 'scrambleType'
      : mode === 'memory' ? 'memoryType' : mode === 'intruder' ? 'intruderType' : mode === 'order' ? 'orderType'
        : mode === 'grammar' ? 'grammarType' : mode === 'conjugation' ? 'conjugationType' : mode === 'conversation' ? 'conversationType' : 'listeningType'
  return copy[key][name]
}

/** Texto del cartel cuando una pareja del memotest no coincide. */
export function memoryRetryCopy(languageId: LanguageId): string { return copy[languageKey[languageId]].retry }

export function promptForMode(mode: VocabularyGameMode, languageId: LanguageId): string {
  return copy[languageKey[languageId]][mode] ?? ''
}

export function labelForVariant(variantId: RegionalVariantId): string {
  return variantId === 'en-GB' ? 'English (United Kingdom)' : variantId === 'en-US' ? 'English (United States)' : variantId
}

export function sourceLanguageLabel(languageId: LanguageId): string { return copy[languageKey[languageId]].meaningType }

export function answerIsKnownWord(languageId: LanguageId, answer: string): boolean {
  const key = languageKey[languageId], normalized = answer.trim().normalize('NFC').toLocaleLowerCase()
  return vocabularyV39.some((item) => item[key].word.normalize('NFC').toLocaleLowerCase() === normalized)
}

/** Si la respuesta es una palabra del vocabulario en otro idioma, devuelve cuál. */
export function languageOfAnswer(answer: string, except: LanguageId): LanguageId | undefined {
  return (Object.keys(languageKey) as LanguageId[]).find((id) => id !== except && answerIsKnownWord(id, answer))
}

export function localizeTranslation(item: V39Lexeme, targetLanguageId: LanguageId): string {
  return item[languageKey[targetLanguageId]].word
}
