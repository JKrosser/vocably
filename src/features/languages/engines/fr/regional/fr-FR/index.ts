import type { RegionalVariantId } from '../../../../types.ts'
import { adjectives, grammar, nouns, syntax, validateFrenchText } from '../../core/index.ts'

/** Francés estándar de Francia: el inventario y los validadores del núcleo, sin regionalismos. */
export const variantId: RegionalVariantId = 'fr-FR'
export const lexicon = Object.freeze({ nouns, adjectives })
export const morphology = Object.freeze({ scope: 'registered nominal forms and present indicative of the listed verbs' })
export { grammar, syntax, validateFrenchText }
export const exceptions = Object.freeze(nouns.filter((entry) => entry.formation === 'lexical-exception'))
