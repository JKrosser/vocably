import { useState } from 'react'
import type { CharacterCosmetics, LanguageId, VocabularyGameProgress } from '../../languages/types.ts'
import { GameCharacter } from './characters.tsx'
import { buyCosmetic, equipCosmetic, isUnlocked, itemById, wardrobe, wardrobeCopy, type WardrobeItem, type WardrobeSet, type WardrobeSlot } from './wardrobe.ts'
import { thumbnailViewBox } from './wardrobePieces.tsx'

type Props = { languageId: LanguageId; progress: VocabularyGameProgress; disabled: boolean; onChange: (progress: VocabularyGameProgress) => void }

const slots: readonly WardrobeSlot[] = ['head', 'outfit', 'accessory']
const worldSets: readonly WardrobeSet[] = ['starter', 'forest', 'mountain', 'city', 'castle']

/**
 * Ropero y tienda: cada pieza muestra miniatura, nombre y cómo se consigue. Tocar una pieza bloqueada la prueba en la
 * vista previa sin equiparla; tocar una desbloqueada la pone. Los conjuntos de cada mundo se prueban o ponen de una vez.
 */
export function WardrobePanel({ languageId, progress, disabled, onChange }: Props) {
  const text = wardrobeCopy(languageId)
  const [trying, setTrying] = useState<Partial<CharacterCosmetics>>({})
  const look: CharacterCosmetics = { ...progress.cosmetics, ...trying }
  const tryingSomething = Object.keys(trying).length > 0
  const label = (item: WardrobeItem) => item.names[languageId]

  function choose(item: WardrobeItem) {
    if (disabled) return
    if (isUnlocked(item, progress)) {
      const rest = { ...trying }; delete rest[item.slot]; setTrying(rest)
      onChange(equipCosmetic(progress, item.id))
    } else setTrying({ ...trying, [item.slot]: item.id })
  }
  function chooseSet(set: WardrobeSet) {
    if (disabled) return
    const items = wardrobe.filter((item) => item.set === set)
    const owned = items.filter((item) => isUnlocked(item, progress))
    let next = progress
    for (const item of owned) next = equipCosmetic(next, item.id)
    if (next !== progress) onChange(next)
    const locked = Object.fromEntries(items.filter((item) => !owned.includes(item)).map((item) => [item.slot, item.id]))
    setTrying(locked)
  }
  function buy(item: WardrobeItem) {
    if (disabled) return
    const next = buyCosmetic(progress, item.id)
    if (next === progress) return
    const rest = { ...trying }; delete rest[item.slot]; setTrying(rest)
    onChange(next)
  }
  function status(item: WardrobeItem) {
    if (progress.cosmetics[item.slot] === item.id) return text.equipped
    if (isUnlocked(item, progress)) return item.price !== undefined ? text.owned : text.equip
    if (item.price !== undefined) return progress.coins >= item.price ? '◈ ' + item.price : text.missing.replace('{coins}', String(item.price - progress.coins))
    return text.unlockAt.replace('{level}', String(item.unlockLevel))
  }
  function card(item: WardrobeItem) {
    const unlocked = isUnlocked(item, progress), worn = progress.cosmetics[item.slot] === item.id, tried = trying[item.slot] === item.id
    return <button type="button" key={item.id} disabled={disabled} aria-pressed={worn}
      className={'v39-wardrobe-item' + (worn ? ' is-worn' : '') + (unlocked ? '' : ' is-locked') + (tried ? ' is-trying' : '')} onClick={() => choose(item)}>
      <GameCharacter cosmetics={{ ...progress.cosmetics, [item.slot]: item.id }} viewBox={thumbnailViewBox[item.slot]} label={label(item)}/>
      <strong>{label(item)}</strong>
      <small>{unlocked ? '' : '🔒 '}{status(item)}</small>
    </button>
  }
  const shopItems = wardrobe.filter((item) => item.set === 'shop')
  const triedItems = Object.values(trying).map((id) => id && itemById(id)).filter((item): item is WardrobeItem => Boolean(item))

  return <div className="v39-wardrobe">
    <div className="v39-wardrobe-preview">
      <GameCharacter cosmetics={look}/>
      <strong>{text.preview}</strong>
      {tryingSomething && <p>{text.trying} {triedItems.map(label).join(', ')}. {[...new Set(triedItems.map(status))].join(' · ')}.</p>}
      {tryingSomething && <button type="button" className="v39-text-button" onClick={() => setTrying({})}>×</button>}
    </div>
    <div className="v39-wardrobe-body">
      <div className="v39-wardrobe-sets" role="group" aria-label={text.sets}>
        <span className="v39-eyebrow">{text.sets}</span>
        <div>{worldSets.map((set) => <button type="button" key={set} disabled={disabled} onClick={() => chooseSet(set)}>{text.setNames[set]}</button>)}</div>
      </div>
      {slots.map((slot) => <section key={slot} className="v39-wardrobe-slot">
        <span className="v39-eyebrow">{slot === 'head' ? text.hat : slot === 'outfit' ? text.outfit : text.accessory}</span>
        <div className="v39-wardrobe-row">{wardrobe.filter((item) => item.slot === slot && item.set !== 'shop').map(card)}</div>
      </section>)}
      <section className="v39-wardrobe-shop">
        <div className="v39-wardrobe-shop-head"><span className="v39-eyebrow">{text.shop}</span><strong>◈ {progress.coins}</strong></div>
        <p>{text.coinsHow}</p>
        <div className="v39-wardrobe-row">{shopItems.map((item) => {
          const owned = isUnlocked(item, progress)
          return <div key={item.id} className="v39-shop-item">
            {card(item)}
            {!owned && <button type="button" className="v39-button primary" disabled={disabled || progress.coins < (item.price ?? Infinity)} onClick={() => buy(item)}>{text.buy.replace('{price}', String(item.price))}</button>}
          </div>
        })}</div>
      </section>
    </div>
  </div>
}
