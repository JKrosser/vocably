/**
 * Reportes de error de quienes prueban Vocably.
 * Dentro de Claude se guardan en el artifact (`reportes/<id de la persona>`): cada persona escribe solo el suyo
 * y únicamente el dueño de la app puede leerlos todos. Fuera de Claude se arma un texto para copiar o compartir.
 */
export type Report = Readonly<{ text: string; name: string; view: string; language: string; at: number; device: string }>
export type ReportGroup = Readonly<{ id: string; items: Report[] }>

type DocSnapshot = { exists: boolean; data(): Record<string, unknown> | undefined }
type DocRef = { get(): Promise<DocSnapshot>; set(data: Record<string, unknown>): Promise<void> }
type QuerySnap = { docs: { id?: string; data(): Record<string, unknown> | undefined }[] }
type Db = { doc(path: string): DocRef; collection(path: string): { get(): Promise<QuerySnap> } }
type ClaudeHost = { use?: (name: string) => Promise<unknown> }

const COLLECTION = 'reportes'
const MAX_PER_PERSON = 40
const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T | undefined> => Promise.race([promise, new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), ms))])

async function connect(): Promise<{ db: Db; id: string } | null> {
  const host = () => (globalThis as { claude?: ClaudeHost }).claude
  for (let waited = 0; !host()?.use && waited < 4000; waited += 200) await new Promise((resolve) => setTimeout(resolve, 200))
  const api = host()
  if (!api?.use) return null
  try {
    const [db, user] = await Promise.all([api.use.call(api, 'db'), api.use.call(api, 'user')]) as [Db | null, { id?: () => Promise<string | null> } | null]
    const id = await user?.id?.()
    return db && id ? { db, id } : null
  } catch {
    return null
  }
}

function isReport(value: unknown): value is Report {
  const report = value as Report | undefined
  return Boolean(report && typeof report.text === 'string' && typeof report.at === 'number')
}

export function describeDevice(): string {
  const agent = typeof navigator === 'undefined' ? '' : navigator.userAgent
  const system = /Android [\d.]+/.exec(agent)?.[0] ?? (/iPhone|iPad/.test(agent) ? 'iOS' : /Windows/.test(agent) ? 'Windows' : /Mac OS/.test(agent) ? 'Mac' : 'Otro')
  const size = typeof window === 'undefined' ? '' : ` · ${window.innerWidth}×${window.innerHeight}`
  return system + size
}

/** Texto listo para pegar en un mensaje cuando el reporte no se pudo enviar. */
export function reportAsText(report: Report): string {
  return [`Reporte de Vocably`, report.name ? `De: ${report.name}` : '', `Pantalla: ${report.view} · Idioma: ${report.language}`, `Dispositivo: ${report.device}`, '', report.text].filter((line, index) => line || index === 4).join('\n')
}

/** Envía el reporte. Devuelve 'sent' si quedó guardado en el artifact, 'offline' si hay que mandarlo a mano. */
export async function sendReport(report: Report): Promise<'sent' | 'offline'> {
  try {
    const link = await withTimeout(connect(), 6000)
    if (!link) return 'offline'
    const ref = link.db.doc(`${COLLECTION}/${link.id}`)
    const snapshot = await withTimeout(ref.get(), 6000)
    const previous = snapshot?.exists ? snapshot.data()?.items : undefined
    const items = [...(Array.isArray(previous) ? previous.filter(isReport) : []), report].slice(-MAX_PER_PERSON)
    const saved = await withTimeout(ref.set({ items, updatedAt: report.at }).then(() => true), 8000)
    return saved ? 'sent' : 'offline'
  } catch {
    return 'offline'
  }
}

/** Todos los reportes recibidos. Solo le responde al dueño de la app; al resto le devuelve una lista vacía. */
export async function loadReports(): Promise<Report[]> {
  try {
    const link = await withTimeout(connect(), 6000)
    if (!link) return []
    const snapshot = await withTimeout(link.db.collection(COLLECTION).get(), 8000)
    if (!snapshot) return []
    return snapshot.docs.flatMap((doc) => { const items = doc.data()?.items; return Array.isArray(items) ? items.filter(isReport) : [] }).sort((a, b) => b.at - a.at)
  } catch {
    return []
  }
}
