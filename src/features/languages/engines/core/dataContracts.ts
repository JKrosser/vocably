/** Structural schemas only. Language content must be sourced and reviewed before adding records. */
export type LexiconRecord = Readonly<{ id: string; lemma: string; metadata: Readonly<Record<string, unknown>> }>
export type MorphologyRecord = Readonly<{ id: string; metadata: Readonly<Record<string, unknown>> }>
export type SyntaxRecord = Readonly<{ id: string; metadata: Readonly<Record<string, unknown>> }>
export type GrammarRecord = Readonly<{ id: string; metadata: Readonly<Record<string, unknown>> }>
export type ExceptionRecord = Readonly<{ id: string; metadata: Readonly<Record<string, unknown>> }>
export type ValidatorDefinition = Readonly<{ id: string; metadata: Readonly<Record<string, unknown>> }>
