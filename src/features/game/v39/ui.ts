import type { LanguageId } from '../../languages/types.ts'
import { languageKey } from './content.ts'

const labels = {
  es: {
    adventure: 'Aventura', selectLanguage: 'Elegí idioma', selectVariant: 'Variante regional', board: 'Tu recorrido', world: 'Mundo',
    level: 'Nivel', completed: 'superado', locked: 'Bloqueado', available: 'Disponible', boss: 'JEFE', freePractice: 'Práctica libre',
    chooseMode: 'Elegí una modalidad', startPractice: 'Empezar práctica', characters: 'Elegí tu personaje', selected: 'Elegido',
    startLevel: 'Jugar nivel', abandon: 'Abandonar', lockedByRun: 'Tenés una partida en curso: retomala o abandonala (arriba de todo) para elegir otra modalidad o habilidad.', resume: 'Retomar partida', retry: 'Reintentar nivel', returnMap: 'Volver al mapa', check: 'Comprobar',
    next: 'Siguiente', continue: 'Continuar', answer: 'Tu respuesta', tapLetters: 'Tocá las letras en orden', clear: 'Borrar todo', undoOne: '⌫ Borrar la última',
    useSkill: 'Usar habilidad', skillUsed: 'Habilidad usada', listen: 'Escuchar pronunciación', translation: 'Consultar traducción',
    translateTo: 'Traducir al', translationPending: 'No hay una traducción registrada para esta forma.',
    correct: '¡Correcto!', incorrect: 'Respuesta incorrecta.', notEvaluable: 'Esta respuesta no se pudo evaluar con el vocabulario registrado.',
    pass: '¡Nivel superado!', fail: 'Todavía no', required: 'Necesitás alcanzar el objetivo de aciertos y conservar una vida.',
    accuracy: 'Precisión', lives: 'Vidas', rewards: 'Recompensas', experience: 'Experiencia', coins: 'Monedas', stars: 'Estrellas',
    noGamesYet: 'Sin partidas aún',
    streak: 'Racha', knownWords: 'Palabras conocidas', practiceStats: 'Rendimiento', sound: 'Efectos', music: 'Música',
    academic: 'Desafío académico · es-AR A1', academicText: 'La lección y el juego guardan progreso por separado.',
    noVoice: 'Este navegador no tiene síntesis de voz disponible.', bossIntro: '¡Un guardián bloquea el camino!',
    saved: 'Guardado en este dispositivo', saveError: 'No se pudo guardar; la actividad quedó en pantalla.',
    explanation: 'Explicación', noCoverage: 'Sin cobertura para esta respuesta.', move: 'Avanzando', mapHint: 'Elegí un casillero disponible. El próximo nivel se abre al superar el anterior.',
    firstWinOnly: 'Las recompensas de nivel se reciben una sola vez.', source: 'Contenido léxico heredado de Vocabulary Personal v3.9.',
  },
  en: {
    adventure: 'Adventure', selectLanguage: 'Choose a language', selectVariant: 'Regional variant', board: 'Your journey', world: 'World',
    level: 'Level', completed: 'completed', locked: 'Locked', available: 'Available', boss: 'BOSS', freePractice: 'Free practice',
    chooseMode: 'Choose a game mode', startPractice: 'Start practice', characters: 'Choose your character', selected: 'Selected',
    startLevel: 'Play level', abandon: 'Quit game', lockedByRun: 'A game is in progress: resume or quit it (at the top) to pick another mode or ability.', resume: 'Resume game', retry: 'Retry level', returnMap: 'Back to map', check: 'Check',
    next: 'Next', continue: 'Continue', answer: 'Your answer', tapLetters: 'Tap the letters in order', clear: 'Clear all', undoOne: '⌫ Remove last',
    useSkill: 'Use ability', skillUsed: 'Ability used', listen: 'Listen to pronunciation', translation: 'Look up translation',
    translateTo: 'Translate to', translationPending: 'No translation is recorded for this form.',
    correct: 'Correct!', incorrect: 'Incorrect answer.', notEvaluable: 'This response could not be evaluated against the registered vocabulary.',
    pass: 'Level complete!', fail: 'Not yet', required: 'Reach the correct-answer target and keep at least one life.',
    accuracy: 'Accuracy', lives: 'Lives', rewards: 'Rewards', experience: 'Experience', coins: 'Coins', stars: 'Stars',
    noGamesYet: 'No games yet',
    streak: 'Streak', knownWords: 'Known words', practiceStats: 'Performance', sound: 'Effects', music: 'Music',
    academic: 'Academic challenge · es-AR A1', academicText: 'Academic and game progress are stored separately.',
    noVoice: 'Speech synthesis is unavailable in this browser.', bossIntro: 'A guardian blocks the path!',
    saved: 'Saved on this device', saveError: 'Could not save; the activity remains on screen.',
    explanation: 'Explanation', noCoverage: 'No coverage for this response.', move: 'Moving forward', mapHint: 'Choose an available tile. The next level unlocks after you pass the previous one.',
    firstWinOnly: 'Level rewards can only be earned once.', source: 'Vocabulary content carried over from Vocabulary Personal v3.9.',
  },
  de: {
    adventure: 'Abenteuer', selectLanguage: 'Sprache wählen', selectVariant: 'Regionale Variante', board: 'Dein Weg', world: 'Welt',
    level: 'Level', completed: 'abgeschlossen', locked: 'Gesperrt', available: 'Verfügbar', boss: 'BOSS', freePractice: 'Freies Üben',
    chooseMode: 'Spielmodus wählen', startPractice: 'Übung starten', characters: 'Wähle deine Figur', selected: 'Ausgewählt',
    startLevel: 'Level spielen', abandon: 'Spiel abbrechen', lockedByRun: 'Ein Spiel läuft noch: Setze es fort oder brich es ab (ganz oben), um einen anderen Modus oder eine andere Fähigkeit zu wählen.', resume: 'Spiel fortsetzen', retry: 'Level erneut versuchen', returnMap: 'Zur Karte', check: 'Prüfen',
    next: 'Weiter', continue: 'Fortfahren', answer: 'Deine Antwort', tapLetters: 'Tippe die Buchstaben der Reihe nach an', clear: 'Alles löschen', undoOne: '⌫ Letztes löschen',
    useSkill: 'Fähigkeit einsetzen', skillUsed: 'Fähigkeit benutzt', listen: 'Aussprache anhören', translation: 'Übersetzung nachschlagen',
    translateTo: 'Übersetzen nach', translationPending: 'Für diese Form ist keine Übersetzung gespeichert.',
    correct: 'Richtig!', incorrect: 'Falsche Antwort.', notEvaluable: 'Diese Antwort konnte mit dem registrierten Wortschatz nicht bewertet werden.',
    pass: 'Level geschafft!', fail: 'Noch nicht', required: 'Erreiche die nötige Zahl richtiger Antworten und behalte mindestens ein Leben.',
    accuracy: 'Genauigkeit', lives: 'Leben', rewards: 'Belohnungen', experience: 'Erfahrung', coins: 'Münzen', stars: 'Sterne',
    noGamesYet: 'Noch keine Spiele',
    streak: 'Serie', knownWords: 'Bekannte Wörter', practiceStats: 'Leistung', sound: 'Effekte', music: 'Musik',
    academic: 'Akademische Herausforderung · es-AR A1', academicText: 'Akademischer Fortschritt und Spielstand werden getrennt gespeichert.',
    noVoice: 'Sprachausgabe ist in diesem Browser nicht verfügbar.', bossIntro: 'Ein Wächter versperrt den Weg!',
    saved: 'Auf diesem Gerät gespeichert', saveError: 'Speichern fehlgeschlagen; die Aktivität bleibt auf dem Bildschirm.',
    explanation: 'Erklärung', noCoverage: 'Keine Abdeckung für diese Antwort.', move: 'Weiter geht’s', mapHint: 'Wähle ein verfügbares Feld. Nach dem Bestehen wird das nächste Level freigeschaltet.',
    firstWinOnly: 'Levelbelohnungen gibt es nur einmal.', source: 'Wortschatz aus Vocabulary Personal v3.9 übernommen.',
  },
  it: {
    adventure: 'Avventura', selectLanguage: 'Scegli la lingua', selectVariant: 'Variante regionale', board: 'Il tuo percorso', world: 'Mondo',
    level: 'Livello', completed: 'completato', locked: 'Bloccato', available: 'Disponibile', boss: 'BOSS', freePractice: 'Allenamento libero',
    chooseMode: 'Scegli una modalità', startPractice: 'Inizia l’allenamento', characters: 'Scegli il personaggio', selected: 'Scelto',
    startLevel: 'Gioca il livello', abandon: 'Abbandona', lockedByRun: 'Hai una partita in corso: riprendila o abbandonala (in alto) per scegliere un’altra modalità o abilità.', resume: 'Riprendi la partita', retry: 'Riprova il livello', returnMap: 'Torna alla mappa', check: 'Controlla',
    next: 'Avanti', continue: 'Continua', answer: 'La tua risposta', tapLetters: 'Tocca le lettere nell’ordine giusto', clear: 'Cancella tutto', undoOne: '⌫ Cancella l’ultima',
    useSkill: 'Usa l’abilità', skillUsed: 'Abilità usata', listen: 'Ascolta la pronuncia', translation: 'Consulta la traduzione',
    translateTo: 'Traduci in', translationPending: 'Non è registrata una traduzione per questa forma.',
    correct: 'Corretto!', incorrect: 'Risposta errata.', notEvaluable: 'La risposta non è valutabile con il vocabolario registrato.',
    pass: 'Livello superato!', fail: 'Non ancora', required: 'Raggiungi il numero di risposte corrette e conserva almeno una vita.',
    accuracy: 'Precisione', lives: 'Vite', rewards: 'Ricompense', experience: 'Esperienza', coins: 'Monete', stars: 'Stelle',
    noGamesYet: 'Ancora nessuna partita',
    streak: 'Serie', knownWords: 'Parole conosciute', practiceStats: 'Risultati', sound: 'Effetti', music: 'Musica',
    academic: 'Sfida accademica · es-AR A1', academicText: 'Il progresso accademico e quello di gioco si salvano separatamente.',
    noVoice: 'La sintesi vocale non è disponibile in questo browser.', bossIntro: 'Un guardiano blocca il cammino!',
    saved: 'Salvato su questo dispositivo', saveError: 'Salvataggio non riuscito; l’attività resta sullo schermo.',
    explanation: 'Spiegazione', noCoverage: 'Nessuna copertura per questa risposta.', move: 'Avanti', mapHint: 'Scegli una casella disponibile. Il livello successivo si sblocca superando il precedente.',
    firstWinOnly: 'Le ricompense del livello si ricevono una sola volta.', source: 'Vocabolario ripreso da Vocabulary Personal v3.9.',
  },
  pt: {
    adventure: 'Aventura', selectLanguage: 'Escolha o idioma', selectVariant: 'Variante regional', board: 'Seu percurso', world: 'Mundo',
    level: 'Nível', completed: 'concluído', locked: 'Bloqueado', available: 'Disponível', boss: 'CHEFE', freePractice: 'Prática livre',
    chooseMode: 'Escolha uma modalidade', startPractice: 'Começar prática', characters: 'Escolha seu personagem', selected: 'Escolhido',
    startLevel: 'Jogar nível', abandon: 'Abandonar', lockedByRun: 'Tem uma partida em andamento: retome ou abandone (lá em cima) pra escolher outro modo ou habilidade.', resume: 'Retomar partida', retry: 'Tentar o nível novamente', returnMap: 'Voltar ao mapa', check: 'Conferir',
    next: 'Próximo', continue: 'Continuar', answer: 'Sua resposta', tapLetters: 'Toque nas letras em ordem', clear: 'Apagar tudo', undoOne: '⌫ Apagar a última',
    useSkill: 'Usar habilidade', skillUsed: 'Habilidade usada', listen: 'Ouvir pronúncia', translation: 'Consultar tradução',
    translateTo: 'Traduzir para', translationPending: 'Não há tradução registrada para esta forma.',
    correct: 'Correto!', incorrect: 'Resposta incorreta.', notEvaluable: 'Esta resposta não pôde ser avaliada com o vocabulário registrado.',
    pass: 'Nível concluído!', fail: 'Ainda não', required: 'Atinga a meta de acertos e mantenha pelo menos uma vida.',
    accuracy: 'Precisão', lives: 'Vidas', rewards: 'Recompensas', experience: 'Experiência', coins: 'Moedas', stars: 'Estrelas',
    noGamesYet: 'Nenhuma partida ainda',
    streak: 'Sequência', knownWords: 'Palavras conhecidas', practiceStats: 'Desempenho', sound: 'Efeitos', music: 'Música',
    academic: 'Desafio acadêmico · es-AR A1', academicText: 'O progresso acadêmico e o jogo são salvos separadamente.',
    noVoice: 'A síntese de voz não está disponível neste navegador.', bossIntro: 'Um guardião bloqueia o caminho!',
    saved: 'Salvo neste dispositivo', saveError: 'Não foi possível salvar; a atividade continua na tela.',
    explanation: 'Explicação', noCoverage: 'Sem cobertura para esta resposta.', move: 'Avançando', mapHint: 'Escolha uma casa disponível. O próximo nível é liberado ao superar o anterior.',
    firstWinOnly: 'As recompensas de cada nível só podem ser recebidas uma vez.', source: 'Vocabulário herdado de Vocabulary Personal v3.9.',
  },
  fr: {
    adventure: 'Aventure', selectLanguage: 'Choisis une langue', selectVariant: 'Variante régionale', board: 'Ton parcours', world: 'Monde',
    level: 'Niveau', completed: 'réussi', locked: 'Verrouillé', available: 'Disponible', boss: 'BOSS', freePractice: 'Entraînement libre',
    chooseMode: 'Choisis un mode de jeu', startPractice: 'Commencer l’entraînement', characters: 'Choisis ton personnage', selected: 'Choisi',
    startLevel: 'Jouer le niveau', abandon: 'Abandonner', lockedByRun: 'Une partie est en cours : reprends-la ou abandonne-la (tout en haut) pour choisir un autre mode ou une autre capacité.', resume: 'Reprendre la partie', retry: 'Refaire le niveau', returnMap: 'Retour à la carte', check: 'Vérifier',
    next: 'Suivant', continue: 'Continuer', answer: 'Ta réponse', tapLetters: 'Touche les lettres dans l’ordre', clear: 'Tout effacer', undoOne: '⌫ Effacer la dernière',
    useSkill: 'Utiliser la capacité', skillUsed: 'Capacité utilisée', listen: 'Écouter la prononciation', translation: 'Voir la traduction',
    translateTo: 'Traduire en', translationPending: 'Aucune traduction n’est enregistrée pour cette forme.',
    correct: 'Bravo !', incorrect: 'Mauvaise réponse.', notEvaluable: 'Cette réponse n’a pas pu être évaluée avec le vocabulaire enregistré.',
    pass: 'Niveau réussi !', fail: 'Pas encore', required: 'Il faut atteindre l’objectif de bonnes réponses et garder au moins une vie.',
    accuracy: 'Précision', lives: 'Vies', rewards: 'Récompenses', experience: 'Expérience', coins: 'Pièces', stars: 'Étoiles',
    noGamesYet: 'Aucune partie pour l’instant',
    streak: 'Série', knownWords: 'Mots connus', practiceStats: 'Résultats', sound: 'Effets', music: 'Musique',
    academic: 'Défi académique · es-AR A1', academicText: 'La leçon et le jeu enregistrent leur progression séparément.',
    noVoice: 'La synthèse vocale n’est pas disponible dans ce navigateur.', bossIntro: 'Un gardien bloque le chemin !',
    saved: 'Enregistré sur cet appareil', saveError: 'Impossible d’enregistrer ; l’activité reste à l’écran.',
    explanation: 'Explication', noCoverage: 'Pas de couverture pour cette réponse.', move: 'En route', mapHint: 'Choisis une case disponible. Le niveau suivant s’ouvre quand tu réussis le précédent.',
    firstWinOnly: 'Les récompenses d’un niveau ne se gagnent qu’une fois.', source: 'Vocabulaire repris de Vocabulary Personal v3.9.',
  },
} as const

export type GameUiKey = keyof typeof labels.es
export function gameUi(languageId: LanguageId): Readonly<Record<GameUiKey, string>> { return labels[languageKey[languageId]] }

const languageNames: Readonly<Record<keyof typeof labels, Readonly<Record<keyof typeof labels, string>>>> = {
  es: { es: 'español', en: 'inglés', de: 'alemán', it: 'italiano', pt: 'portugués', fr: 'francés' },
  en: { es: 'Spanish', en: 'English', de: 'German', it: 'Italian', pt: 'Portuguese', fr: 'French' },
  de: { es: 'Spanisch', en: 'Englisch', de: 'Deutsch', it: 'Italienisch', pt: 'Portugiesisch', fr: 'Französisch' },
  it: { es: 'spagnolo', en: 'inglese', de: 'tedesco', it: 'italiano', pt: 'portoghese', fr: 'francese' },
  pt: { es: 'espanhol', en: 'inglês', de: 'alemão', it: 'italiano', pt: 'português', fr: 'francês' },
  fr: { es: 'espagnol', en: 'anglais', de: 'allemand', it: 'italien', pt: 'portugais', fr: 'français' },
}
const wrongLanguage: Readonly<Record<keyof typeof labels, string>> = {
  es: '«{word}» es {other}. Acá se pide la palabra en {target}.',
  en: '“{word}” is {other}. The answer has to be in {target}.',
  de: '„{word}“ ist {other}. Gesucht ist das Wort auf {target}.',
  it: '«{word}» è {other}. Qui serve la parola in {target}.',
  pt: '«{word}» é {other}. Aqui a resposta é em {target}.',
  fr: '« {word} » est un mot en {other}. Ici, on attend le mot en {target}.',
}
const unknownWord: Readonly<Record<keyof typeof labels, string>> = {
  es: '«{word}» no está entre las palabras de este juego en {target}. Revisá cómo está escrita o probá con otra.',
  en: '“{word}” is not among this game’s words in {target}. Check the spelling or try another one.',
  de: '„{word}“ gehört nicht zu den Wörtern dieses Spiels auf {target}. Prüfe die Schreibweise oder versuch ein anderes.',
  it: '«{word}» non è tra le parole di questo gioco in {target}. Controlla come è scritta o provane un’altra.',
  pt: '«{word}» não está entre as palavras deste jogo em {target}. Confira a grafia ou tente outra.',
  fr: '« {word} » ne fait pas partie des mots de ce jeu en {target}. Vérifie l’orthographe ou essaie un autre mot.',
}

/**
 * Por qué no se pudo evaluar una palabra escrita: está en otro idioma, o no figura en el vocabulario del juego.
 * `other` es el idioma al que pertenece la palabra, si se reconoció.
 */
export function explainUnknownAnswer(languageId: LanguageId, word: string, other?: LanguageId): string {
  const key = languageKey[languageId], names = languageNames[key]
  const template = other ? wrongLanguage[key] : unknownWord[key]
  return template.replace('{word}', word.trim()).replace('{other}', other ? names[languageKey[other]] : '').replace('{target}', names[key])
}

const dontKnow: Readonly<Record<keyof typeof labels, string>> = { es: 'No la sé · ver la respuesta', en: 'I don’t know · show the answer', de: 'Weiß ich nicht · Lösung zeigen', it: 'Non lo so · mostra la risposta', pt: 'Não sei · ver a resposta', fr: 'Je ne sais pas · voir la réponse' }
/** Texto del botón para rendirse en una pregunta de escribir. */
export function dontKnowLabel(languageId: LanguageId): string { return dontKnow[languageKey[languageId]] }
