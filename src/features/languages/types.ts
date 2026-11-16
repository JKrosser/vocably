export type ViewId = 'dashboard' | 'learning' | 'translator' | 'corrector' | 'library'
export type LanguageId = 'es-AR' | 'en' | 'de' | 'it' | 'pt-BR'
export type RegionalVariantId = 'es-AR' | 'en-US' | 'en-GB' | 'de-DE' | 'it-IT' | 'pt-BR'

export type LearningActivity = { id: string; title: string; content: string }
export type LearningModule = { id: string; languageId: LanguageId; title: string; createdAt: string }
export type LibraryResource = { id: string; languageId: LanguageId; title: string; url: string; createdAt: string }
export type LanguageWorkspace = { id: LanguageId; variantId: RegionalVariantId; alias?: string; previousLocale?: string; modules: LearningModule[]; resources: LibraryResource[] }
export type AppData = { activeLanguageId: LanguageId; workspaces: LanguageWorkspace[] }
