import type { ViewId } from '../features/languages/types'
export const navigation: { id: ViewId; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Inicio', icon: '⌂' }, { id: 'adventure', label: 'Aventura', icon: '✦' }, { id: 'words', label: 'Palabras', icon: '≋' }, { id: 'learning', label: 'Aprendizaje', icon: '▤' }, { id: 'tense-lab', label: 'Tiempos verbales', icon: '↗' }, { id: 'article-lab', label: 'Taller de artículos', icon: 'Aa' }, { id: 'translator', label: 'Traductor', icon: '⇄' }, { id: 'corrector', label: 'Corrector', icon: '✎' }, { id: 'library', label: 'Biblioteca', icon: '▣' },
]
export const viewCopy: Record<ViewId, { title: string; subtitle: string }> = {
  dashboard: { title: 'Tu espacio de idiomas', subtitle: 'Cinco espacios independientes, organizados a tu manera.' },
  adventure: { title: 'Aventura', subtitle: 'Explora el mapa, supera desafíos y avanza a tu ritmo.' },
  words: { title: 'Palabras', subtitle: 'Deslizá palabra por palabra o aprendé por temas: explorá, escuchá, hablá y escribí.' },
  learning: { title: 'Aprendizaje', subtitle: 'Elegí idioma, variante y nivel para seguir tu curso.' },
  'article-lab': { title: 'Taller de artículos', subtitle: 'Cada sustantivo con su artículo: tablas, reglas para adivinarlo y práctica.' },
  'tense-lab': { title: 'Laboratorio de tiempos verbales', subtitle: 'Consultá cómo se conjuga cada verbo y practicalo después en la Aventura.' },
  translator: { title: 'Traductor', subtitle: 'Escribí en cualquier idioma: detecta cuál es y te da alternativas y palabras clave.' },
  corrector: { title: 'Corrector', subtitle: 'Corregí tus textos y entendé por qué cambia cada cosa.' },
  library: { title: 'Biblioteca', subtitle: 'Guarda referencias dentro del espacio de cada idioma.' },
}
