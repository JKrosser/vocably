import { getBaseLanguage } from '../onboarding/baseLanguage.ts'

// Botón flotante de Android (android/.../assist/VocablyAssistService.java): aparece arriba del campo donde
// escribís en cualquier app. Se activa a mano en Ajustes → Accesibilidad; desde la app se puede saber si está
// activado y abrir ese ajuste. Fuera del APK (o en un APK viejo) no existe.
export type AssistBridge = { enabled: () => boolean; openSettings: () => void; openAppSettings: () => void }

type Native = { assistEnabled?: () => boolean; openAssistSettings?: () => void; openAppSettings?: () => void; setLanguage?: (tag: string) => void }

/** El puente con la app nativa, o undefined si esta versión no trae el botón flotante. */
export function assistBridge(host: { VocablyMini?: Native } = globalThis as { VocablyMini?: Native }): AssistBridge | undefined {
  const native = host.VocablyMini
  if (!native || typeof native.assistEnabled !== 'function' || typeof native.openAssistSettings !== 'function') return undefined
  return {
    enabled: () => { try { return native.assistEnabled!() === true } catch { return false } },
    openSettings: () => { try { native.openAssistSettings!() } catch { /* sin ajustes */ } },
    openAppSettings: () => { try { native.openAppSettings?.() } catch { /* sin ajustes */ } },
  }
}

/** Le pasa a la app Android el idioma base, para que la ventanita, el botón flotante y los widgets salgan en ese idioma. */
export function sendLanguage(host: { VocablyMini?: Native } = globalThis as { VocablyMini?: Native }, base = getBaseLanguage()): void {
  // Un APK viejo no trae setLanguage: sigue en español.
  if (!base || typeof host.VocablyMini?.setLanguage !== 'function') return
  try { host.VocablyMini.setLanguage(base) } catch { /* queda el idioma anterior */ }
}
