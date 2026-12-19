import type { CharacterCosmetics, GameCharacterId, LanguageId, VocabularyGameProgress } from '../../languages/types.ts'

/**
 * Ropero de Vira: un conjunto inicial, un conjunto por mundo (se gana al vencer a su jefe) y una tienda chica
 * de accesorios con precio fijo en monedas del juego. No hay dinero real ni premios al azar.
 */
export type WardrobeSlot = 'head' | 'outfit' | 'accessory'
export type WardrobeSet = 'starter' | 'forest' | 'mountain' | 'city' | 'castle' | 'shop'
type Names = Readonly<Record<LanguageId, string>>
/** Lo que da cada pieza: el accesorio, la habilidad activa; sombreros y ropa de mundo o tienda, un perk pasivo. */
export type WardrobePerk = 'extra-coins' | 'extra-life'
export type WardrobeItem = Readonly<{ id: string; slot: WardrobeSlot; set: WardrobeSet; names: Names; price?: number; unlockLevel?: number; skill?: GameCharacterId; perk?: WardrobePerk }>

const n = (es: string, en: string, de: string, it: string, pt: string, fr: string): Names => ({ 'es-AR': es, en, de, it, 'pt-BR': pt, fr })

export const WORLD_UNLOCK_LEVEL: Readonly<Record<'forest' | 'mountain' | 'city' | 'castle', number>> = { forest: 12, mountain: 24, city: 36, castle: 48 }

export const wardrobe: readonly WardrobeItem[] = Object.freeze([
  { id: 'cap', slot: 'head', set: 'starter', names: n('Gorra de exploradora', 'Explorer’s cap', 'Entdeckerkappe', 'Berretto da esploratrice', 'Boné de exploradora', 'Casquette d’exploratrice') },
  { id: 'jacket', slot: 'outfit', set: 'starter', names: n('Chaqueta de viaje', 'Travel jacket', 'Reisejacke', 'Giacca da viaggio', 'Jaqueta de viagem', 'Veste de voyage') },
  { id: 'satchel', slot: 'accessory', skill: 'traveler', set: 'starter', names: n('Bolso de mapas', 'Map satchel', 'Kartentasche', 'Borsa delle mappe', 'Bolsa de mapas', 'Sacoche à cartes') },
  { id: 'leaf-hat', slot: 'head', perk: 'extra-coins', set: 'forest', unlockLevel: 12, names: n('Sombrero de hojas', 'Leaf hat', 'Blätterhut', 'Cappello di foglie', 'Chapéu de folhas', 'Chapeau de feuilles') },
  { id: 'leaf-cloak', slot: 'outfit', perk: 'extra-life', set: 'forest', unlockLevel: 12, names: n('Capa del bosque', 'Forest cloak', 'Waldumhang', 'Mantello del bosco', 'Capa da floresta', 'Cape de la forêt') },
  { id: 'firefly-lantern', slot: 'accessory', skill: 'medic', set: 'forest', unlockLevel: 12, names: n('Farol de luciérnagas', 'Firefly lantern', 'Glühwürmchenlaterne', 'Lanterna di lucciole', 'Lanterna de vaga-lumes', 'Lanterne à lucioles') },
  { id: 'beanie', slot: 'head', perk: 'extra-coins', set: 'mountain', unlockLevel: 24, names: n('Gorro de lana', 'Wool beanie', 'Wollmütze', 'Berretto di lana', 'Gorro de lã', 'Bonnet en laine') },
  { id: 'puffer', slot: 'outfit', perk: 'extra-life', set: 'mountain', unlockLevel: 24, names: n('Campera inflable', 'Puffer jacket', 'Daunenjacke', 'Piumino', 'Jaqueta acolchoada', 'Doudoune') },
  { id: 'walking-stick', slot: 'accessory', skill: 'mage', set: 'mountain', unlockLevel: 24, names: n('Bastón de montaña', 'Walking stick', 'Wanderstock', 'Bastone da montagna', 'Bastão de montanha', 'Bâton de marche') },
  { id: 'beret', slot: 'head', perk: 'extra-coins', set: 'city', unlockLevel: 36, names: n('Boina', 'Beret', 'Baskenmütze', 'Basco', 'Boina', 'Béret') },
  { id: 'city-coat', slot: 'outfit', perk: 'extra-life', set: 'city', unlockLevel: 36, names: n('Saco de ciudad', 'City coat', 'Stadtmantel', 'Cappotto di città', 'Casaco urbano', 'Manteau de ville') },
  { id: 'umbrella', slot: 'accessory', skill: 'medic', set: 'city', unlockLevel: 36, names: n('Paraguas', 'Umbrella', 'Regenschirm', 'Ombrello', 'Guarda-chuva', 'Parapluie') },
  { id: 'archivist-hood', slot: 'head', perk: 'extra-coins', set: 'castle', unlockLevel: 48, names: n('Capucha de archivista', 'Archivist’s hood', 'Archivarskapuze', 'Cappuccio d’archivista', 'Capuz de arquivista', 'Capuche d’archiviste') },
  { id: 'scribe-robe', slot: 'outfit', perk: 'extra-life', set: 'castle', unlockLevel: 48, names: n('Túnica de escriba', 'Scribe’s robe', 'Schreibergewand', 'Tunica da scriba', 'Túnica de escriba', 'Robe de scribe') },
  { id: 'quill', slot: 'accessory', skill: 'merchant', set: 'castle', unlockLevel: 48, names: n('Pluma y tintero', 'Quill and inkwell', 'Feder und Tintenfass', 'Piuma e calamaio', 'Pena e tinteiro', 'Plume et encrier') },
  { id: 'scroll-map', slot: 'accessory', skill: 'merchant', set: 'shop', price: 60, names: n('Mapa enrollado', 'Rolled map', 'Kartenrolle', 'Mappa arrotolata', 'Mapa enrolado', 'Carte roulée') },
  { id: 'golden-compass', slot: 'accessory', skill: 'medic', set: 'shop', price: 100, names: n('Brújula dorada', 'Golden compass', 'Goldener Kompass', 'Bussola dorata', 'Bússola dourada', 'Boussole dorée') },
  { id: 'spyglass', slot: 'accessory', skill: 'mage', set: 'shop', price: 150, names: n('Catalejo', 'Spyglass', 'Fernrohr', 'Cannocchiale', 'Luneta', 'Longue-vue') },
  { id: 'pennant', slot: 'accessory', skill: 'traveler', set: 'shop', price: 200, names: n('Banderín de Vocably', 'Vocably pennant', 'Vocably-Wimpel', 'Gagliardetto Vocably', 'Flâmula Vocably', 'Fanion Vocably') },
  { id: 'top-hat', slot: 'head', perk: 'extra-coins', set: 'shop', price: 250, names: n('Galera de gala', 'Top hat', 'Zylinder', 'Cilindro', 'Cartola', 'Haut-de-forme') },
])

export const STARTER_LOOK: CharacterCosmetics = { head: 'cap', outfit: 'jacket', accessory: 'satchel' }
export const itemById = (id: string) => wardrobe.find((item) => item.id === id)

export function isUnlocked(item: WardrobeItem, progress: Pick<VocabularyGameProgress, 'completedLevels' | 'ownedCosmetics'>): boolean {
  if (item.set === 'starter') return true
  if (item.price !== undefined) return progress.ownedCosmetics.includes(item.id)
  return progress.completedLevels.includes(item.unlockLevel ?? Infinity)
}

/** Compra un objeto de la tienda y lo equipa. Sin monedas suficientes, o si ya es tuyo, no cambia nada. */
/** La habilidad activa sale del accesorio puesto. */
export function skillOf(look: CharacterCosmetics): GameCharacterId { return itemById(look.accessory)?.skill ?? 'traveler' }
/** Perks pasivos del conjunto: como máximo dos (sombrero: +5 monedas por nivel nuevo; ropa: una vida extra). */
export function perksOf(look: CharacterCosmetics): ReadonlySet<WardrobePerk> {
  return new Set([itemById(look.head)?.perk, itemById(look.outfit)?.perk].filter((perk): perk is WardrobePerk => Boolean(perk)))
}
export const EXTRA_COINS = 5
const wear = (progress: VocabularyGameProgress, cosmetics: CharacterCosmetics): VocabularyGameProgress => ({ ...progress, cosmetics, selectedCharacterId: skillOf(cosmetics) })

export function buyCosmetic(progress: VocabularyGameProgress, id: string): VocabularyGameProgress {
  const item = itemById(id)
  if (!item || item.price === undefined || progress.ownedCosmetics.includes(id) || progress.coins < item.price) return progress
  return wear({ ...progress, coins: progress.coins - item.price, ownedCosmetics: [...progress.ownedCosmetics, id] }, { ...progress.cosmetics, [item.slot]: id })
}

/** Solo se equipa lo desbloqueado. */
export function equipCosmetic(progress: VocabularyGameProgress, id: string): VocabularyGameProgress {
  const item = itemById(id)
  if (!item || !isUnlocked(item, progress)) return progress
  return wear(progress, { ...progress.cosmetics, [item.slot]: id })
}

/** Corrige un conjunto guardado: piezas viejas (traveler, mage…) o desconocidas vuelven al conjunto inicial. */
export function normalizeLook(value: unknown): CharacterCosmetics {
  const look = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const pick = (slot: WardrobeSlot) => {
    const item = typeof look[slot] === 'string' ? itemById(look[slot] as string) : undefined
    return item?.slot === slot ? item.id : STARTER_LOOK[slot]
  }
  return { head: pick('head'), outfit: pick('outfit'), accessory: pick('accessory') }
}

type WardrobeCopy = Readonly<{
  title: string; preview: string; hat: string; outfit: string; accessory: string; sets: string; shop: string
  coinsHow: string; unlockAt: string; buy: string; owned: string; equipped: string; equip: string; missing: string; trying: string
  open: string; close: string; gives: string; skillNow: string; perks: Readonly<Record<WardrobePerk, string>>
  setNames: Readonly<Record<WardrobeSet, string>>
}>
const copy: Readonly<Record<LanguageId, WardrobeCopy>> = {
  'es-AR': {
    title: 'El ropero de Vira', preview: 'Así se ve tu conjunto', hat: 'Sombrero', outfit: 'Ropa', accessory: 'Accesorio', sets: 'Conjuntos', shop: 'Tienda de Vira',
    coinsHow: 'Ganás 20 monedas la primera vez que superás cada nivel (25 con un sombrero que lo indique). Se usan solo en esta tienda: no se compran con dinero real y los precios son fijos.',
    unlockAt: 'Se gana al vencer al jefe del nivel {level}', buy: 'Comprar · ◈ {price}', owned: 'Tuyo', equipped: 'Puesto', equip: 'Ponerse', missing: 'Te faltan ◈ {coins}', trying: 'Probándote: todavía no lo tenés.',
    open: 'Ropero y tienda', close: 'Cerrar', gives: 'Da', skillNow: 'Habilidad activa', perks: { 'extra-coins': '+5 monedas por nivel nuevo', 'extra-life': 'Empezás con una vida extra' },
    setNames: { starter: 'Inicial', forest: 'Bosque', mountain: 'Montaña', city: 'Ciudad', castle: 'Castillo', shop: 'Tienda' },
  },
  en: {
    title: 'Vira’s wardrobe', preview: 'This is your outfit', hat: 'Hat', outfit: 'Clothes', accessory: 'Accessory', sets: 'Sets', shop: 'Vira’s shop',
    coinsHow: 'You earn 20 coins the first time you clear each level (25 with a hat that says so). They’re only for this shop: no real money, and prices are fixed.',
    unlockAt: 'Earned by beating the level {level} boss', buy: 'Buy · ◈ {price}', owned: 'Yours', equipped: 'Wearing', equip: 'Wear', missing: 'You need ◈ {coins} more', trying: 'Trying it on: you don’t own it yet.',
    open: 'Wardrobe & shop', close: 'Close', gives: 'Gives', skillNow: 'Active ability', perks: { 'extra-coins': '+5 coins per new level', 'extra-life': 'Start with an extra life' },
    setNames: { starter: 'Starter', forest: 'Forest', mountain: 'Mountain', city: 'City', castle: 'Castle', shop: 'Shop' },
  },
  de: {
    title: 'Viras Kleiderschrank', preview: 'So sieht dein Outfit aus', hat: 'Hut', outfit: 'Kleidung', accessory: 'Accessoire', sets: 'Outfits', shop: 'Viras Laden',
    coinsHow: 'Du bekommst 20 Münzen, wenn du ein Level zum ersten Mal schaffst (25 mit einem passenden Hut). Sie gelten nur in diesem Laden: kein echtes Geld, feste Preise.',
    unlockAt: 'Freigeschaltet durch den Boss in Level {level}', buy: 'Kaufen · ◈ {price}', owned: 'Deins', equipped: 'Angezogen', equip: 'Anziehen', missing: 'Dir fehlen ◈ {coins}', trying: 'Anprobe: du hast es noch nicht.',
    open: 'Kleiderschrank & Laden', close: 'Schließen', gives: 'Gibt', skillNow: 'Aktive Fähigkeit', perks: { 'extra-coins': '+5 Münzen pro neuem Level', 'extra-life': 'Du startest mit einem Extraleben' },
    setNames: { starter: 'Start', forest: 'Wald', mountain: 'Berg', city: 'Stadt', castle: 'Burg', shop: 'Laden' },
  },
  it: {
    title: 'L’armadio di Vira', preview: 'Ecco il tuo look', hat: 'Cappello', outfit: 'Vestiti', accessory: 'Accessorio', sets: 'Completi', shop: 'Negozio di Vira',
    coinsHow: 'Guadagni 20 monete la prima volta che superi ogni livello (25 con un cappello che lo indica). Valgono solo in questo negozio: niente soldi veri e prezzi fissi.',
    unlockAt: 'Si ottiene battendo il boss del livello {level}', buy: 'Compra · ◈ {price}', owned: 'Tuo', equipped: 'Indossato', equip: 'Indossa', missing: 'Ti mancano ◈ {coins}', trying: 'Lo stai provando: non è ancora tuo.',
    open: 'Armadio e negozio', close: 'Chiudi', gives: 'Dà', skillNow: 'Abilità attiva', perks: { 'extra-coins': '+5 monete per livello nuovo', 'extra-life': 'Parti con una vita in più' },
    setNames: { starter: 'Iniziale', forest: 'Bosco', mountain: 'Montagna', city: 'Città', castle: 'Castello', shop: 'Negozio' },
  },
  'pt-BR': {
    title: 'O guarda-roupa da Vira', preview: 'Assim fica o seu visual', hat: 'Chapéu', outfit: 'Roupa', accessory: 'Acessório', sets: 'Conjuntos', shop: 'Loja da Vira',
    coinsHow: 'Você ganha 20 moedas na primeira vez que passa cada nível (25 com um chapéu que indique isso). Elas valem só nesta loja: sem dinheiro real e com preços fixos.',
    unlockAt: 'Ganha ao vencer o chefe do nível {level}', buy: 'Comprar · ◈ {price}', owned: 'Seu', equipped: 'Vestindo', equip: 'Vestir', missing: 'Faltam ◈ {coins}', trying: 'Provando: você ainda não tem.',
    open: 'Guarda-roupa e loja', close: 'Fechar', gives: 'Dá', skillNow: 'Habilidade ativa', perks: { 'extra-coins': '+5 moedas por nível novo', 'extra-life': 'Começa com uma vida extra' },
    setNames: { starter: 'Inicial', forest: 'Floresta', mountain: 'Montanha', city: 'Cidade', castle: 'Castelo', shop: 'Loja' },
  },
  fr: {
    title: 'La garde-robe de Vira', preview: 'Voici ta tenue', hat: 'Chapeau', outfit: 'Vêtements', accessory: 'Accessoire', sets: 'Tenues', shop: 'Boutique de Vira',
    coinsHow: 'Tu gagnes 20 pièces la première fois que tu réussis chaque niveau (25 avec un chapeau qui l’indique). Elles ne servent que dans cette boutique : pas d’argent réel, prix fixes.',
    unlockAt: 'S’obtient en battant le boss du niveau {level}', buy: 'Acheter · ◈ {price}', owned: 'À toi', equipped: 'Porté', equip: 'Porter', missing: 'Il te manque ◈ {coins}', trying: 'Essayage : tu ne l’as pas encore.',
    open: 'Garde-robe et boutique', close: 'Fermer', gives: 'Donne', skillNow: 'Capacité active', perks: { 'extra-coins': '+5 pièces par nouveau niveau', 'extra-life': 'Tu commences avec une vie en plus' },
    setNames: { starter: 'Départ', forest: 'Forêt', mountain: 'Montagne', city: 'Ville', castle: 'Château', shop: 'Boutique' },
  },
}
export function wardrobeCopy(languageId: LanguageId): WardrobeCopy { return copy[languageId] }
