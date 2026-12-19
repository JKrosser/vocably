/**
 * Build de vista previa (VITE_PREVIEW=1, ver `npm run build:preview`): todos los niveles abiertos y monedas de sobra,
 * para probar cambios sin pasar los niveles iniciales. Nunca se activa en la demo pública ni en el APK.
 */
export const PREVIEW_MODE = (import.meta.env?.VITE_PREVIEW ?? '') === '1'
export const PREVIEW_COINS = 99_999
