/**
 * Confirmación de salida. El progreso de lecciones y partidas se guarda siempre,
 * así que salir nunca pierde nada. Los diálogos nativos (window.confirm) quedan
 * bloqueados cuando la app corre embebida, y eso dejaba al usuario sin poder salir;
 * por eso la salida se permite directamente.
 */
export function confirmLeave(_message: string): boolean {
  return true
}
