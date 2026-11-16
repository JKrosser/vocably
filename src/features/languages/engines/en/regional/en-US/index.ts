import type { RegionalVariantId } from '../../../../types.ts'
import type { RegionalPair } from '../../core/regionalTypes.ts'

export const variantId: RegionalVariantId = 'en-US'
export const regionalPairs: readonly RegionalPair[] = Object.freeze([
  { preferred: 'color', alternative: 'colour', category: 'spelling' },
  { preferred: 'center', alternative: 'centre', category: 'spelling' },
  { preferred: 'favorite', alternative: 'favourite', category: 'spelling' },
  { preferred: 'traveling', alternative: 'travelling', category: 'spelling' },
  { preferred: 'elevator', alternative: 'lift', category: 'lexical' },
  { preferred: 'gasoline', alternative: 'petrol', category: 'lexical' },
  { preferred: 'truck', alternative: 'lorry', category: 'lexical' },
])
export const presentParticipleOverrides: Readonly<Record<string, string>> = Object.freeze({ travel: 'traveling' })
