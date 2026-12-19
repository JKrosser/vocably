import type { CharacterCosmetics, GameCharacterId, LanguageId } from '../../languages/types.ts'

export const characterIds: readonly GameCharacterId[] = ['traveler', 'mage', 'merchant', 'medic']
export const cosmeticLabels: Readonly<Record<GameCharacterId, string>> = Object.freeze({ traveler: 'Explorador', mage: 'Estudiosa', merchant: 'Artista', medic: 'Guardabosques' })

/** Habilidades activas: se elige una y se usa una vez por partida. Los ids se mantienen para no romper el progreso guardado. */
export const characterDetails: Readonly<Record<GameCharacterId, Readonly<Record<LanguageId, Readonly<{ name: string; ability: string; description: string }>>>>> = Object.freeze({
  traveler: {
    'es-AR': { name: 'Brújula', ability: 'Primera letra', description: 'Muestra la primera letra y cuántas letras tiene la respuesta.' },
    en: { name: 'Compass', ability: 'First letter', description: 'Shows the first letter and how many letters the answer has.' },
    de: { name: 'Kompass', ability: 'Erster Buchstabe', description: 'Zeigt den ersten Buchstaben und wie viele Buchstaben die Antwort hat.' },
    it: { name: 'Bussola', ability: 'Prima lettera', description: 'Mostra la prima lettera e quante lettere ha la risposta.' },
    'pt-BR': { name: 'Bússola', ability: 'Primeira letra', description: 'Mostra a primeira letra e quantas letras a resposta tem.' },
    fr: { name: 'Boussole', ability: 'Première lettre', description: 'Montre la première lettre et le nombre de lettres de la réponse.' },
  },
  mage: {
    'es-AR': { name: 'Caracola', ability: 'Eco', description: 'Punto te dice la respuesta en voz alta y despacio, sin mostrarla escrita.' },
    en: { name: 'Seashell', ability: 'Echo', description: 'Punto says the answer aloud, slowly, without showing it in writing.' },
    de: { name: 'Muschel', ability: 'Echo', description: 'Punto spricht die Antwort langsam vor, ohne sie geschrieben zu zeigen.' },
    it: { name: 'Conchiglia', ability: 'Eco', description: 'Punto dice la risposta ad alta voce e piano, senza mostrarla scritta.' },
    'pt-BR': { name: 'Concha', ability: 'Eco', description: 'Punto fala a resposta em voz alta e devagar, sem mostrá-la escrita.' },
    fr: { name: 'Coquillage', ability: 'Écho', description: 'Punto dit la réponse à voix haute, lentement, sans l’afficher.' },
  },
  merchant: {
    'es-AR': { name: 'Libreta', ability: 'Libreta', description: 'Guarda la palabra de la pregunta en la Libreta de Vira para repasarla después desde el mapa.' },
    en: { name: 'Notebook', ability: 'Notebook', description: 'Saves the word in Vira’s Notebook so you can review it later from the map.' },
    de: { name: 'Notizbuch', ability: 'Notizbuch', description: 'Speichert das Wort in Viras Notizbuch, um es später auf der Karte zu wiederholen.' },
    it: { name: 'Taccuino', ability: 'Taccuino', description: 'Salva la parola nel Taccuino di Vira per ripassarla dopo dalla mappa.' },
    'pt-BR': { name: 'Caderneta', ability: 'Caderneta', description: 'Guarda a palavra na Caderneta da Vira para revisar depois pelo mapa.' },
    fr: { name: 'Carnet', ability: 'Carnet', description: 'Garde le mot dans le Carnet de Vira pour le réviser plus tard depuis la carte.' },
  },
  medic: {
    'es-AR': { name: 'Escudo', ability: 'Reintento amable', description: 'Si te equivocás, no perdés vida ni se muestra la respuesta: podés volver a intentar.' },
    en: { name: 'Shield', ability: 'Gentle retry', description: 'If you get it wrong, you keep your life and the answer stays hidden, so you can try again.' },
    de: { name: 'Schild', ability: 'Sanfter Neuversuch', description: 'Bei einem Fehler verlierst du kein Leben und die Antwort bleibt verborgen: du kannst es nochmal versuchen.' },
    it: { name: 'Scudo', ability: 'Nuovo tentativo', description: 'Se sbagli, non perdi vite e la risposta resta nascosta: puoi riprovare.' },
    'pt-BR': { name: 'Escudo', ability: 'Nova chance', description: 'Se errar, você não perde vida e a resposta não aparece: dá para tentar de novo.' },
    fr: { name: 'Bouclier', ability: 'Nouvel essai', description: 'Si tu te trompes, tu ne perds pas de vie et la réponse reste cachée : tu peux réessayer.' },
  },
})

/** Texto que aparece al usar cada habilidad, en el idioma de la partida. */
const skillEffects = {
  'es-AR': { firstLetter: 'Primera letra: «{letter}» · {count} letras.', echo: 'Eco: escuchá la respuesta.', notebook: 'Guardada en la Libreta de Vira. La vas a encontrar en el mapa.', shield: 'Escudo listo: si te equivocás, podés volver a intentar.' },
  en: { firstLetter: 'First letter: “{letter}” · {count} letters.', echo: 'Echo: listen to the answer.', notebook: 'Saved in Vira’s Notebook. You’ll find it on the map.', shield: 'Shield ready: if you get it wrong, you can try again.' },
  de: { firstLetter: 'Erster Buchstabe: „{letter}“ · {count} Buchstaben.', echo: 'Echo: hör dir die Antwort an.', notebook: 'In Viras Notizbuch gespeichert. Du findest es auf der Karte.', shield: 'Schild bereit: bei einem Fehler darfst du es nochmal versuchen.' },
  it: { firstLetter: 'Prima lettera: «{letter}» · {count} lettere.', echo: 'Eco: ascolta la risposta.', notebook: 'Salvata nel Taccuino di Vira. La trovi sulla mappa.', shield: 'Scudo pronto: se sbagli, puoi riprovare.' },
  'pt-BR': { firstLetter: 'Primeira letra: «{letter}» · {count} letras.', echo: 'Eco: escute a resposta.', notebook: 'Guardada na Caderneta da Vira. Ela fica no mapa.', shield: 'Escudo pronto: se errar, dá para tentar de novo.' },
  fr: { firstLetter: 'Première lettre : « {letter} » · {count} lettres.', echo: 'Écho : écoute la réponse.', notebook: 'Gardé dans le Carnet de Vira. Tu le retrouveras sur la carte.', shield: 'Bouclier prêt : si tu te trompes, tu peux réessayer.' },
} as const satisfies Record<LanguageId, Record<string, string>>

export function skillEffectText(languageId: LanguageId, effect: 'first-letter' | 'echo' | 'notebook' | 'shield', expected = ''): string {
  const text = skillEffects[languageId]
  if (effect === 'first-letter') return text.firstLetter.replace('{letter}', [...expected][0] ?? '').replace('{count}', String([...expected].length))
  return effect === 'echo' ? text.echo : effect === 'notebook' ? text.notebook : text.shield
}

/** Libreta de Vira en el mapa. */
export const notebookCopy = {
  'es-AR': { title: 'Libreta de Vira', empty: 'Todavía no guardaste palabras. Usá la habilidad «Libreta» en una pregunta difícil.', count: '{count} palabras para repasar', review: 'Repasar', note: 'Cada palabra que aciertes en el repaso sale de la libreta.' },
  en: { title: 'Vira’s Notebook', empty: 'No saved words yet. Use the “Notebook” ability on a hard question.', count: '{count} words to review', review: 'Review', note: 'Each word you get right in the review leaves the notebook.' },
  de: { title: 'Viras Notizbuch', empty: 'Noch keine Wörter gespeichert. Nutze die Fähigkeit „Notizbuch“ bei einer schweren Frage.', count: '{count} Wörter zum Wiederholen', review: 'Wiederholen', note: 'Jedes Wort, das du beim Wiederholen richtig hast, verlässt das Notizbuch.' },
  it: { title: 'Taccuino di Vira', empty: 'Non hai ancora salvato parole. Usa l’abilità «Taccuino» su una domanda difficile.', count: '{count} parole da ripassare', review: 'Ripassa', note: 'Ogni parola indovinata nel ripasso esce dal taccuino.' },
  'pt-BR': { title: 'Caderneta da Vira', empty: 'Você ainda não guardou palavras. Use a habilidade «Caderneta» numa pergunta difícil.', count: '{count} palavras para revisar', review: 'Revisar', note: 'Cada palavra que você acertar na revisão sai da caderneta.' },
  fr: { title: 'Carnet de Vira', empty: 'Aucun mot gardé pour l’instant. Utilise la capacité « Carnet » sur une question difficile.', count: '{count} mots à réviser', review: 'Réviser', note: 'Chaque mot réussi pendant la révision quitte le carnet.' },
} as const satisfies Record<LanguageId, Record<string, string>>

const palettes: Readonly<Record<GameCharacterId, Readonly<{ accent: string; dark: string; clothes: string }>>> = Object.freeze({
  traveler: { accent: '#e49a36', dark: '#92551f', clothes: '#55504a' },
  mage: { accent: '#a5e85f', dark: '#4f782e', clothes: '#464d55' },
  merchant: { accent: '#55bd83', dark: '#24734d', clothes: '#555047' },
  medic: { accent: '#69c9e8', dark: '#287d99', clothes: '#4c5960' },
})

export function GameCharacter({ id = 'traveler', cosmetics, className = '' }: { id?: GameCharacterId; cosmetics?: CharacterCosmetics; className?: string }) {
  const look = cosmetics ?? { head: id, outfit: id, accessory: id }
  const head = palettes[look.head], outfit = palettes[look.outfit], accessory = palettes[look.accessory]
  return <svg className={className} viewBox="0 0 64 96" role="img" aria-label="Vira">
    <g stroke="#202226" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M17 42Q32 35 47 42L49 77Q32 85 14 77Z" fill={outfit.clothes}/><path d="M19 46L8 72L17 77L27 57M45 46L55 70L47 76L37 57" fill={outfit.clothes}/>
      <circle cx="32" cy="30" r="11" fill="#b99b83"/><path d="M19 29Q19 15 33 16Q46 17 45 30L40 25H23Z" fill="#292b2d"/>
      {look.head === 'mage' ? <><path d="M15 28L32 3L49 28Z" fill="#292d32" stroke={head.accent}/><path d="M15 28H49" stroke={head.accent} strokeWidth="4"/></> : look.head === 'medic' ? <path d="M18 25Q32 13 46 25L43 30H21Z" fill={head.accent}/> : <path d="M17 25Q32 16 47 25L44 30H20Z" fill={head.accent}/>} 
      {look.outfit === 'mage' ? <path d="M24 48L32 63L40 48" fill="none" stroke={outfit.accent} strokeWidth="4"/> : look.outfit === 'medic' ? <><path d="M23 47L32 57L41 47" fill="none" stroke={outfit.accent} strokeWidth="5"/><path d="M27 52V69M37 52V69" stroke="#e5eef0"/></> : <path d="M20 47Q32 56 45 47" fill="none" stroke={outfit.accent} strokeWidth="3"/>}
      {look.accessory === 'mage' ? <><path d="M51 38L58 80" stroke="#b5a58c" strokeWidth="4"/><circle cx="51" cy="34" r="8" fill={accessory.accent} stroke="#e5ffc2"/></> : look.accessory === 'merchant' ? <><path d="M12 52Q3 49 4 61L7 82Q17 88 22 79L20 59Z" fill="#6a563d" stroke={accessory.dark}/><path d="M45 54L56 50L60 56L50 61Z" fill={accessory.accent}/></> : look.accessory === 'medic' ? <><rect x="5" y="59" width="12" height="17" rx="3" fill={accessory.accent} stroke="#d9f8ff"/><path d="M11 62V72M7 67H15" stroke="#f3fdff" strokeWidth="2.5"/></> : <><path d="M45 52L57 62" stroke="#c6b18a" strokeWidth="3"/><rect x="49" y="56" width="11" height="15" rx="2" fill={accessory.accent}/></>}
      <path d="M23 78L21 91H29L32 79L36 91H44L41 78Z" fill="#303238"/><path d="M18 91H30M35 91H47" stroke="#17191d" strokeWidth="5"/>
    </g>
  </svg>
}
