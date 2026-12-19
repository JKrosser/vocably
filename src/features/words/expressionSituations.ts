import type { LanguageId } from '../languages/types.ts'

/**
 * Situación de cada expresión, para filtrar «¿cuándo la uso?».
 * Los números son la posición de la expresión en expressions.ts (desde 1).
 * Lo que no figura acá: flirt → amor, refrán → refranes, el resto → día a día.
 */
export type ExpressionSituation = 'dia' | 'charla' | 'emociones' | 'salidas' | 'viajes' | 'trabajo' | 'amor' | 'refranes'

export const expressionSituations: readonly ExpressionSituation[] = ['dia', 'charla', 'emociones', 'salidas', 'viajes', 'trabajo', 'amor', 'refranes']

export const situationLabel: Record<ExpressionSituation, string> = {
  dia: '☀️ Día a día',
  charla: '👋 Saludos y charla',
  emociones: '😮 Emociones',
  salidas: '🍻 Comida y salidas',
  viajes: '🧳 Viajes y compras',
  trabajo: '💼 Trabajo y plata',
  amor: '💘 Amor y flirt',
  refranes: '📜 Refranes',
}

type Overrides = Partial<Record<ExpressionSituation, readonly number[]>>

export const situationOverrides: Partial<Record<LanguageId, Overrides>> = {
  'es-AR': {
    charla: [1, 2, 3, 4, 5, 6, 8, 9, 10, 13, 14, 20, 21, 22, 32, 39, 57, 76, 77, 79, 81, 83, 84, 85, 106, 107],
    emociones: [7, 11, 12, 15, 26, 33, 35, 38, 70, 71, 72, 73, 74, 75, 78, 88, 89, 90, 112],
    salidas: [24, 25, 36, 52, 53, 54, 55, 56, 92, 94, 95, 108, 109],
    viajes: [23, 91, 93, 96, 97, 110],
    trabajo: [17, 18, 19, 27, 58, 62, 65, 67, 68, 103, 104, 105],
    amor: [28, 48, 49, 51],
  },
  en: {
    charla: [3, 4, 9, 15, 21, 22, 23, 34, 35, 36, 37, 38, 39, 40, 41, 44, 45, 47, 54, 56, 63, 66, 103],
    emociones: [10, 19, 42, 43, 55, 57, 59, 60, 62, 64, 71, 76],
    salidas: [8, 49, 50, 51, 73, 84, 87],
    viajes: [52, 53, 70, 75],
    trabajo: [5, 7, 14, 16, 20, 74, 81, 82],
    amor: [12, 31, 32, 102],
  },
  de: {
    charla: [1, 2, 3, 4, 7, 15, 16, 17, 22, 23, 24, 25, 30, 35, 36, 39, 40, 43, 48, 50, 51, 52, 59, 60, 85, 86, 87, 88, 89, 90, 92, 96, 97, 98, 99, 102, 103, 104, 134],
    emociones: [5, 6, 9, 19, 26, 37, 41, 42, 53, 54, 55, 57, 61, 82, 91, 93, 94, 100, 109, 118, 119, 121, 122],
    salidas: [14, 32, 33, 44, 49, 106, 124, 125, 126],
    viajes: [29, 113, 120],
    trabajo: [13, 27, 38, 45, 107],
    amor: [78, 79, 80],
  },
  it: {
    charla: [3, 4, 5, 8, 9, 15, 16, 25, 26, 27, 30, 35, 36, 39, 40, 43, 44, 54, 55, 57, 64, 88, 92, 93, 94, 96, 97, 98, 99],
    emociones: [2, 6, 7, 17, 18, 24, 33, 41, 42, 45, 46, 47, 63, 83, 87, 90, 95, 100, 101, 102, 103, 104, 112, 115, 117],
    salidas: [14, 23, 31, 51, 65, 122, 125, 126, 127],
    viajes: [38, 109, 124],
    trabajo: [10, 11, 12, 22, 28, 58, 59, 85, 123],
    amor: [34, 52, 82],
  },
  'pt-BR': {
    charla: [1, 2, 3, 4, 5, 7, 18, 19, 21, 22, 25, 32, 33, 34, 35, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 58, 59, 69, 70, 75, 88, 90, 92, 93, 94, 97, 98, 120, 121, 122, 124, 126, 127],
    emociones: [6, 10, 12, 17, 23, 24, 56, 63, 89, 91, 95, 101, 123, 125],
    salidas: [20, 31, 71, 72, 100, 103, 104, 129],
    viajes: [128],
    trabajo: [15, 27, 28, 66, 105],
    amor: [43, 118],
  },
  fr: {
    charla: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 25, 26, 27, 53, 57, 88, 89, 90, 91, 92, 93, 94, 96, 97, 98, 99, 100, 102, 104, 105, 106, 107, 108, 115, 130],
    emociones: [13, 16, 17, 18, 19, 20, 21, 22, 23, 24, 35, 37, 38, 39, 80, 81, 82, 87, 95, 109, 110, 111, 114, 116, 117, 118, 119, 126, 127, 128],
    salidas: [28, 78, 79, 101, 103, 113],
    viajes: [31, 32],
    trabajo: [29, 30, 33, 34, 63, 75, 83, 84],
    amor: [45],
  },
}

/** Situación de la expresión número `position` (desde 1) de un idioma. */
export function situationOf(languageId: LanguageId, position: number, kind: string): ExpressionSituation {
  const overrides = situationOverrides[languageId] ?? {}
  for (const situation of expressionSituations) if (overrides[situation]?.includes(position)) return situation
  if (kind === 'flirt') return 'amor'
  if (kind === 'refrán') return 'refranes'
  return 'dia'
}
