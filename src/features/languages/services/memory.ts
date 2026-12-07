import type { LanguageId } from '../types.ts'
import type { MultiTranslation } from './multiTranslation.ts'

/**
 * Memoria personal de traducciones.
 * Cada traducción se guarda en este dispositivo (acceso instantáneo y sin conexión) y, cuando Vocably corre
 * dentro de Claude, también en el almacenamiento del artifact, en el espacio privado de cada persona
 * (`data/users/<id>/memoria/traducciones/<clave>`), que sobrevive a recargas, republicaciones y cambios de dispositivo.
 */
export type MemoryEntry = Readonly<{ key: string; source: string; sourceLanguageId: LanguageId; at: number; translations: MultiTranslation }>

type DocSnapshot = { exists: boolean; data(): Record<string, unknown> | undefined }
type DocRef = { get(): Promise<DocSnapshot>; set(data: Record<string, unknown>): Promise<void>; collection(path: string): CollectionRef }
type QuerySnap = { docs: { data(): Record<string, unknown> | undefined }[] }
type CollectionRef = { doc(id: string): DocRef; orderBy(field: string, dir?: 'asc' | 'desc'): { limit(n: number): { get(): Promise<QuerySnap> } } }
type Db = { doc(path: string): DocRef }
type ClaudeHost = { use?: (name: string) => Promise<unknown> }

const LOCAL_KEY = 'vocably.memory.translations.v1'
const LOCAL_LIMIT = 300

/** Clave estable para una frase: sin mayúsculas, tildes, signos ni espacios repetidos. */
export function normalizePhrase(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/gu, ' ').trim()
}
export function phraseKey(text: string, sourceLanguageId: LanguageId): string {
  const input = sourceLanguageId + '|' + normalizePhrase(text)
  let a = 0x811c9dc5, b = 0x1b873593
  for (let index = 0; index < input.length; index += 1) {
    const code = input.charCodeAt(index)
    a = Math.imul(a ^ code, 0x01000193) >>> 0
    b = Math.imul(b ^ code, 0x85ebca6b) >>> 0
  }
  return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0')
}

function readLocal(): MemoryEntry[] {
  try { const value = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]'); return Array.isArray(value) ? value as MemoryEntry[] : [] } catch { return [] }
}
function writeLocal(entries: MemoryEntry[]) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(entries.slice(0, LOCAL_LIMIT))) } catch { /* sin almacenamiento local: queda la copia del artifact */ }
}

let remotePromise: Promise<CollectionRef | null> | undefined
/** Colección remota de esta persona, o null fuera de Claude. Un intento fallido no se guarda. */
function remote(): Promise<CollectionRef | null> {
  remotePromise ??= (async () => {
    const host = () => (globalThis as { claude?: ClaudeHost }).claude
    // El visor de Claude se presenta, a lo sumo, 10 s después de cargar la página: pasado ese plazo no se espera más.
    const patience = Math.max(0, 10000 - (globalThis.performance?.now() ?? 0))
    for (let waited = 0; !host()?.use && waited < patience; waited += 200) await new Promise((resolve) => setTimeout(resolve, 200))
    const api = host()
    if (!api?.use) return null
    try {
      const [db, user] = await Promise.all([api.use.call(api, 'db'), api.use.call(api, 'user')]) as [Db | null, { id?: () => Promise<string | null> } | null]
      const id = await user?.id?.()
      if (!db || !id) return null
      return db.doc(`data/users/${id}/memoria`).collection('traducciones')
    } catch {
      return null
    }
  })()
  const pending = remotePromise
  void pending.then((value) => { if (!value && remotePromise === pending) remotePromise = undefined })
  return pending
}
const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T | undefined> => Promise.race([promise, new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), ms))])

function isEntry(value: unknown): value is MemoryEntry {
  const entry = value as MemoryEntry | undefined
  return Boolean(entry && typeof entry.key === 'string' && typeof entry.source === 'string' && entry.translations && typeof entry.translations === 'object')
}

/** Busca una frase ya traducida: primero en este dispositivo, después en el artifact. */
export async function recallTranslation(text: string, sourceLanguageId: LanguageId): Promise<MemoryEntry | undefined> {
  const key = phraseKey(text, sourceLanguageId)
  const local = readLocal().find((entry) => entry.key === key)
  if (local) return local
  try {
    const collection = await withTimeout(remote(), 4000)
    if (!collection) return undefined
    const snapshot = await withTimeout(collection.doc(key).get(), 4000)
    const data = snapshot?.exists ? snapshot.data() : undefined
    if (!isEntry(data)) return undefined
    writeLocal([data, ...readLocal().filter((entry) => entry.key !== key)])
    return data
  } catch {
    return undefined
  }
}

/** Guarda una traducción completa. Devuelve dónde quedó guardada. */
export async function rememberTranslation(entry: MemoryEntry): Promise<'artifact' | 'device'> {
  writeLocal([entry, ...readLocal().filter((item) => item.key !== entry.key)])
  try {
    const collection = await withTimeout(remote(), 4000)
    if (!collection) return 'device'
    await collection.doc(entry.key).set(JSON.parse(JSON.stringify(entry)) as Record<string, unknown>)
    return 'artifact'
  } catch {
    return 'device'
  }
}

/** Últimas traducciones guardadas en este dispositivo. */
export function recentMemory(limit = 8): MemoryEntry[] { return readLocal().slice(0, limit) }
export function memorySize(): number { return readLocal().length }

/** Trae al dispositivo lo guardado en el artifact (por ejemplo, al abrir Vocably en otro celular). */
export async function syncMemoryFromArtifact(): Promise<number> {
  try {
    const collection = await withTimeout(remote(), 6000)
    if (!collection) return 0
    const snapshot = await withTimeout(collection.orderBy('at', 'desc').limit(LOCAL_LIMIT).get(), 8000)
    if (!snapshot) return 0
    const local = readLocal(), known = new Set(local.map((entry) => entry.key))
    const fresh = snapshot.docs.map((doc) => doc.data()).filter(isEntry).filter((entry) => !known.has(entry.key))
    if (fresh.length) writeLocal([...local, ...fresh].sort((a, b) => b.at - a.at))
    return fresh.length
  } catch {
    return 0
  }
}
