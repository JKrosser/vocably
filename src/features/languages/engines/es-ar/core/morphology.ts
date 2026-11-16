import { esArLexicon } from './lexicon.ts'

const entryByForm = new Map(esArLexicon.map((entry) => [entry.form, entry]))
export function findKnownForm(token: string) { return entryByForm.get(token.toLocaleLowerCase('es-AR')) }
