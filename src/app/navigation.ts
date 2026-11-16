import type { ViewId } from '../features/languages/types'
export const navigation: { id: ViewId; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Inicio', icon: '⌂' }, { id: 'adventure', label: 'Aventura', icon: '✦' }, { id: 'learning', label: 'Aprendizaje', icon: '▤' }, { id: 'translator', label: 'Traductor', icon: '⇄' }, { id: 'corrector', label: 'Corrector', icon: '✎' }, { id: 'library', label: 'Biblioteca', icon: '▣' },
]
export const viewCopy: Record<ViewId, { title: string; subtitle: string }> = {
  dashboard: { title: 'Tu espacio de idiomas', subtitle: 'Cinco espacios independientes, organizados a tu manera.' },
  adventure: { title: 'Aventura', subtitle: 'Explora el mapa, supera desafíos y avanza a tu ritmo.' },
  learning: { title: 'Aprendizaje', subtitle: 'Elige idioma, variante y nivel para continuar tu curso.' },
  translator: { title: 'Traductor', subtitle: 'Prepara el espacio para conectar un motor de traducción.' },
  corrector: { title: 'Corrector', subtitle: 'Prepara el espacio para conectar un motor de corrección.' },
  library: { title: 'Biblioteca', subtitle: 'Guarda referencias dentro del espacio de cada idioma.' },
}
