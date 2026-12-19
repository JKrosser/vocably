import type { CharacterCosmetics, GameCharacterId, LanguageId } from '../../languages/types.ts'

export const characterIds: readonly GameCharacterId[] = ['traveler', 'mage', 'merchant', 'medic']
export const cosmeticLabels: Readonly<Record<GameCharacterId, string>> = Object.freeze({ traveler: 'Explorador', mage: 'Estudiosa', merchant: 'Artista', medic: 'Guardabosques' })

export const characterDetails: Readonly<Record<GameCharacterId, Readonly<Record<LanguageId, Readonly<{ name: string; ability: string; description: string }>>>>> = Object.freeze({
  traveler: {
    'es-AR': { name: 'El viajero', ability: 'Orientación', description: 'Revela la primera letra y la longitud de la respuesta una vez por partida.' },
    en: { name: 'The Traveler', ability: 'Guidance', description: 'Reveals the first letter and length of an answer once per run.' },
    de: { name: 'Der Reisende', ability: 'Orientierung', description: 'Zeigt einmal pro Runde den ersten Buchstaben und die Wortlänge.' },
    it: { name: 'Il viaggiatore', ability: 'Orientamento', description: 'Mostra la prima lettera e la lunghezza della risposta una volta per partita.' },
    'pt-BR': { name: 'O viajante', ability: 'Orientação', description: 'Revela a primeira letra e o tamanho da resposta uma vez por partida.' },
    fr: { name: 'Le voyageur', ability: 'Orientation', description: 'Révèle la première lettre et la longueur de la réponse une fois par partie.' },
  },
  mage: {
    'es-AR': { name: 'El mago', ability: 'Clarividencia', description: 'Revela una letra del centro de la respuesta una vez por partida.' },
    en: { name: 'The Mage', ability: 'Clairvoyance', description: 'Reveals one middle letter of the answer once per run.' },
    de: { name: 'Der Magier', ability: 'Hellsehen', description: 'Zeigt einmal pro Runde einen mittleren Buchstaben der Antwort.' },
    it: { name: 'Il mago', ability: 'Chiaroveggenza', description: 'Mostra una lettera centrale della risposta una volta per partita.' },
    'pt-BR': { name: 'O mago', ability: 'Clarividência', description: 'Revela uma letra do meio da resposta uma vez por partida.' },
    fr: { name: 'Le mage', ability: 'Clairvoyance', description: 'Révèle une lettre du milieu de la réponse une fois par partie.' },
  },
  merchant: {
    'es-AR': { name: 'El comerciante', ability: 'Buen negocio', description: 'Obtiene 5 monedas al usar su habilidad, una vez por nivel de aventura.' },
    en: { name: 'The Merchant', ability: 'Good Deal', description: 'Earns 5 coins when using the skill, once per adventure level.' },
    de: { name: 'Der Händler', ability: 'Gutes Geschäft', description: 'Erhält beim Einsatz 5 Münzen, einmal pro Abenteuerlevel.' },
    it: { name: 'Il mercante', ability: 'Buon affare', description: 'Ottiene 5 monete usando l’abilità, una volta per livello avventura.' },
    'pt-BR': { name: 'O comerciante', ability: 'Bom negócio', description: 'Ganha 5 moedas ao usar a habilidade, uma vez por nível da aventura.' },
    fr: { name: 'Le marchand', ability: 'Bonne affaire', description: 'Gagne 5 pièces en utilisant sa capacité, une fois par niveau d’aventure.' },
  },
  medic: {
    'es-AR': { name: 'El médico viajero', ability: 'Primeros auxilios', description: 'El botiquín protege de la próxima pérdida de vida.' },
    en: { name: 'The Traveling Medic', ability: 'First Aid', description: 'The first-aid kit prevents the next life from being lost.' },
    de: { name: 'Der reisende Arzt', ability: 'Erste Hilfe', description: 'Der Erste-Hilfe-Kasten verhindert den nächsten Lebensverlust.' },
    it: { name: 'Il medico viaggiatore', ability: 'Primo soccorso', description: 'La valigetta evita la prossima perdita di una vita.' },
    'pt-BR': { name: 'O médico viajante', ability: 'Primeiros socorros', description: 'O kit evita a próxima perda de uma vida.' },
    fr: { name: 'Le médecin voyageur', ability: 'Premiers secours', description: 'La trousse évite la prochaine perte de vie.' },
  },
})

const palettes: Readonly<Record<GameCharacterId, Readonly<{ accent: string; dark: string; clothes: string }>>> = Object.freeze({
  traveler: { accent: '#e49a36', dark: '#92551f', clothes: '#55504a' },
  mage: { accent: '#a5e85f', dark: '#4f782e', clothes: '#464d55' },
  merchant: { accent: '#55bd83', dark: '#24734d', clothes: '#555047' },
  medic: { accent: '#69c9e8', dark: '#287d99', clothes: '#4c5960' },
})

export function GameCharacter({ id = 'traveler', cosmetics, className = '' }: { id?: GameCharacterId; cosmetics?: CharacterCosmetics; className?: string }) {
  const look = cosmetics ?? { head: id, outfit: id, accessory: id }
  const head = palettes[look.head], outfit = palettes[look.outfit], accessory = palettes[look.accessory]
  return <svg className={className} viewBox="0 0 64 96" role="img" aria-label="Protagonista personalizable">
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
