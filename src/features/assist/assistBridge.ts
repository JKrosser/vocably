// Botón flotante de Android (android/.../assist/VocablyAssistService.java): aparece arriba del campo donde
// escribís en cualquier app. Se activa a mano en Ajustes → Accesibilidad; desde la app se puede saber si está
// activado y abrir ese ajuste. Fuera del APK (o en un APK viejo) no existe.
export type AssistBridge = { enabled: () => boolean; openSettings: () => void; openAppSettings: () => void }

type Native = { assistEnabled?: () => boolean; openAssistSettings?: () => void; openAppSettings?: () => void }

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
