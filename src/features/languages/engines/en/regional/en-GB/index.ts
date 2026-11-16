import type { RegionalVariantId } from '../../../../types.ts'
import type { RegionalPair } from '../../core/regionalTypes.ts'

export const variantId: RegionalVariantId = 'en-GB'
export const regionalPairs: readonly RegionalPair[] = Object.freeze([
  { preferred: 'colour', alternative: 'color', category: 'spelling' },
  { preferred: 'centre', alternative: 'center', category: 'spelling' },
  { preferred: 'favourite', alternative: 'favorite', category: 'spelling' },
  { preferred: 'travelling', alternative: 'traveling', category: 'spelling' },
  { preferred: 'lift', alternative: 'elevator', category: 'lexical' },
  { preferred: 'petrol', alternative: 'gasoline', category: 'lexical' },
  { preferred: 'lorry', alternative: 'truck', category: 'lexical' },
])
export const presentParticipleOverrides: Readonly<Record<string, string>> = Object.freeze({ travel: 'travelling' })
