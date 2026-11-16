import type { RegionalVariantId } from '../../../../types.ts'
/** Regional es-AR extension with a deliberately bounded attested-form inventory. */
export const variantId: RegionalVariantId = 'es-AR'
export { regionalFormNotes, voseoLexicon } from './data.ts'
export { validateRegionalForms as regionalValidators } from './validators.ts'
