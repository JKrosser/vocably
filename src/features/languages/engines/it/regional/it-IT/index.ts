import type { RegionalVariantId } from '../../../../types.ts'
import { adjectives, grammar, nouns, syntax } from '../../core/index.ts'
import { validateItalianText } from './validators.ts'

/** The bounded standard-Italian dataset and validator used for the it-IT regional profile. */
export const variantId: RegionalVariantId = 'it-IT'
export const lexicon = Object.freeze({ nouns, adjectives })
export const morphology = Object.freeze({ scope: 'registered nominal forms and present indicative only' })
export { grammar, syntax, validateItalianText }
export const exceptions = Object.freeze(nouns.filter((entry) => entry.formation === 'lexical-exception'))
