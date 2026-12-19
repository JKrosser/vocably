import type { ReactElement } from 'react'
import type { WardrobeSlot } from './wardrobe.ts'

/* Dibujos: todos sobre la misma figura de 64 × 96, con trazo oscuro común. */
const TORSO = 'M17 42Q32 35 47 42L49 77Q32 85 14 77Z'
const ARMS = 'M19 46L8 72L17 77L27 57M45 46L55 70L47 76L37 57'

const outfits: Readonly<Record<string, () => ReactElement>> = {
  jacket: () => <><path d={TORSO} fill="#55504a"/><path d={ARMS} fill="#55504a"/><path d="M20 47Q32 56 45 47" fill="none" stroke="#e49a36" strokeWidth="3"/></>,
  'leaf-cloak': () => <><path d="M16 40L9 85Q32 91 55 85L48 40Z" fill="#2f5230"/><path d={TORSO} fill="#3f6b3a"/><path d={ARMS} fill="#3f6b3a"/><path d="M24 44L32 52L40 44" fill="none" stroke="#a5e85f" strokeWidth="2.5"/><circle cx="32" cy="52" r="3" fill="#a5e85f"/></>,
  puffer: () => <><path d={TORSO} fill="#c4573a"/><path d={ARMS} fill="#c4573a"/><path d="M17 53Q32 57 47 53M16 62Q32 66 48 62M15 71Q32 75 49 71" fill="none" stroke="#8e3a26" strokeWidth="2"/><path d="M32 42V80" stroke="#f1d7cd" strokeWidth="1.5"/></>,
  'city-coat': () => <><path d={TORSO} fill="#3c5a8a"/><path d={ARMS} fill="#3c5a8a"/><path d="M24 44L32 58L40 44" fill="#e9eef5"/><path d="M32 58V80" stroke="#1f2f4a" strokeWidth="1.5"/><circle cx="29" cy="64" r="1.4" fill="#e9eef5"/><circle cx="29" cy="71" r="1.4" fill="#e9eef5"/></>,
  'scribe-robe': () => <><path d="M17 42Q32 35 47 42L53 88Q32 93 11 88Z" fill="#5b3f7a"/><path d={ARMS} fill="#5b3f7a"/><path d="M15 64H49" stroke="#e8c25a" strokeWidth="3"/><path d="M24 44L32 52L40 44" fill="none" stroke="#e8c25a" strokeWidth="2"/></>,
}
const heads: Readonly<Record<string, () => ReactElement>> = {
  cap: () => <><path d="M17 25Q32 16 47 25L44 30H20Z" fill="#e49a36"/><path d="M41 28L53 30" stroke="#92551f" strokeWidth="3"/></>,
  'leaf-hat': () => <><path d="M13 28Q32 6 51 28Z" fill="#4f8a3c"/><path d="M32 12V27M24 20L32 25M40 20L32 25" fill="none" stroke="#2f5230" strokeWidth="1.5"/><path d="M32 10Q36 1 43 4Q38 11 32 10Z" fill="#a5e85f"/></>,
  beanie: () => <><path d="M19 27Q19 12 32 12Q45 12 45 27Z" fill="#e0e4ea"/><path d="M18 25H46" stroke="#c4573a" strokeWidth="4"/><circle cx="32" cy="10" r="4" fill="#c4573a"/></>,
  beret: () => <><ellipse cx="30" cy="20" rx="15" ry="6" fill="#2b2f3a"/><circle cx="31" cy="14" r="1.6" fill="#2b2f3a"/></>,
  'archivist-hood': () => <><path d="M17 33Q14 11 32 11Q50 11 47 33L44 24Q32 18 20 24Z" fill="#5b3f7a"/><path d="M20 24Q32 18 44 24" fill="none" stroke="#e8c25a" strokeWidth="2"/></>,
  'top-hat': () => <><rect x="22" y="4" width="20" height="19" rx="1" fill="#1d1f24"/><rect x="22" y="17" width="20" height="3" fill="#b8f36b" stroke="none"/><path d="M15 23H49" stroke="#1d1f24" strokeWidth="4"/></>,
}
const accessories: Readonly<Record<string, () => ReactElement>> = {
  satchel: () => <><path d="M45 52L57 62" stroke="#c6b18a" strokeWidth="3"/><rect x="49" y="56" width="11" height="15" rx="2" fill="#e49a36"/></>,
  'firefly-lantern': () => <><path d="M53 70V75" stroke="#202226" strokeWidth="2"/><rect x="48" y="75" width="10" height="13" rx="2" fill="#2f3a2c"/><circle cx="53" cy="81" r="3.2" fill="#ffe17a" stroke="none"/></>,
  'walking-stick': () => <><path d="M53 44L57 92" stroke="#8a6a44" strokeWidth="4"/><circle cx="53" cy="43" r="3" fill="#a5e85f"/></>,
  umbrella: () => <><path d="M55 48L56 90" stroke="#202226" strokeWidth="2"/><path d="M51 50L59 50L56 76Z" fill="#c4573a"/><path d="M56 90Q56 94 52 93" fill="none" stroke="#202226" strokeWidth="2"/></>,
  quill: () => <><path d="M50 74Q63 54 61 40Q53 54 50 74Z" fill="#f1ead8"/><rect x="3" y="70" width="11" height="10" rx="2" fill="#2b2f3a"/><path d="M6 70V67H11V70" fill="#2b2f3a"/></>,
  'scroll-map': () => <><rect x="2" y="64" width="18" height="9" rx="4.5" fill="#e9d9a8"/><path d="M7 66V71M12 66V71" stroke="#b39a5f" strokeWidth="1.2"/></>,
  'golden-compass': () => <><circle cx="54" cy="72" r="6.5" fill="#e8c25a"/><circle cx="54" cy="72" r="4" fill="#fff6d6" strokeWidth="1"/><path d="M54 69L55.5 72L54 75L52.5 72Z" fill="#c4573a" stroke="none"/></>,
  spyglass: () => <><path d="M44 66L60 56" stroke="#8a6a44" strokeWidth="5"/><path d="M57 54L62 61" stroke="#e8c25a" strokeWidth="3"/></>,
  pennant: () => <><path d="M55 38V84" stroke="#d7dbe0" strokeWidth="2"/><path d="M55 40L63 45L55 50Z" fill="#b8f36b"/></>,
}

export function OutfitPiece({ id }: { id: string }) { return (outfits[id] ?? outfits.jacket)() }
export function HeadPiece({ id }: { id: string }) { return (heads[id] ?? heads.cap)() }
export function AccessoryPiece({ id }: { id: string }) { return (accessories[id] ?? accessories.satchel)() }

/** Recorte de la figura para la miniatura de cada parte. */
export const thumbnailViewBox: Readonly<Record<WardrobeSlot, string>> = { head: '8 0 48 40', outfit: '4 34 56 60', accessory: '0 30 64 66' }

