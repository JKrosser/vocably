import { useLayoutEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../../lib/motion'

type Glyph = { id: number; char: string }
type Box = { left: number; top: number }

const MOVE = { duration: 520, easing: 'cubic-bezier(.77,0,.175,1)' } as const
const FADE = 260

/**
 * Texto que se transforma en otro: las letras que las dos frases comparten se deslizan a su nuevo lugar,
 * las que sobran se desvanecen y las nuevas aparecen. Las palabras no se cortan al pasar de renglón.
 * Para lectores de pantalla el texto completo va en `aria-label` del elemento que lo contiene.
 */
export function MorphText({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null)
  const ghosts = useRef<HTMLSpanElement>(null)
  // Lo último que se dibujó, para saber de dónde sale cada letra. Solo se lee y escribe en el efecto.
  const previous = useRef<{ glyphs: Glyph[]; boxes: Map<number, Box> }>({ glyphs: [], boxes: new Map() })
  const [assigned, setAssigned] = useState<{ text: string; glyphs: Glyph[]; nextId: number }>({ text: '', glyphs: [], nextId: 1 })

  // A cada letra del texto nuevo se le busca, en orden, una letra igual todavía libre del texto anterior.
  // Es el patrón de React para derivar estado de una prop: se ajusta durante el render y se vuelve a dibujar.
  let current = assigned
  if (assigned.text !== text) {
    const free = [...assigned.glyphs]
    let nextId = assigned.nextId
    const glyphs = [...text].map((char) => {
      if (char.trim() === '') return { id: 0, char }
      const match = free.findIndex((glyph) => glyph.id !== 0 && glyph.char.toLocaleLowerCase() === char.toLocaleLowerCase())
      if (match >= 0) { const [found] = free.splice(match, 1); return { id: found!.id, char } }
      return { id: nextId++, char }
    })
    current = { text, glyphs, nextId }
    setAssigned(current)
  }
  const glyphs = current.glyphs

  useLayoutEffect(() => {
    const container = root.current
    if (!container) return
    const origin = container.getBoundingClientRect()
    const boxes = new Map<number, Box>()
    const elements = new Map<number, HTMLElement>()
    for (const element of container.querySelectorAll<HTMLElement>('[data-glyph]')) {
      const rect = element.getBoundingClientRect()
      const id = Number(element.dataset.glyph)
      boxes.set(id, { left: rect.left - origin.left, top: rect.top - origin.top })
      elements.set(id, element)
    }
    const before = previous.current
    const animate = before.glyphs.length > 0 && !prefersReducedMotion() && typeof container.animate === 'function'
    if (animate) {
      for (const [id, element] of elements) {
        const from = before.boxes.get(id), to = boxes.get(id)!
        if (from) element.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }], MOVE)
        else element.animate([{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(6px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: FADE, delay: 180, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'backwards' })
      }
      // Las letras que ya no están se quedan un momento en su lugar, como copias, y se desvanecen.
      const layer = ghosts.current
      if (layer) for (const glyph of before.glyphs) {
        if (glyph.id === 0 || elements.has(glyph.id)) continue
        const from = before.boxes.get(glyph.id)
        if (!from) continue
        const ghost = document.createElement('span')
        ghost.textContent = glyph.char
        ghost.style.cssText = `position:absolute;left:${from.left}px;top:${from.top}px;pointer-events:none`
        layer.append(ghost)
        ghost.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(4px)', transform: 'translateY(-6px)' }], { duration: FADE, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' }).finished.then(() => ghost.remove(), () => ghost.remove())
      }
    }
    previous.current = { glyphs, boxes }
  }, [glyphs])

  // Se agrupa por palabras para que el salto de renglón caiga entre palabras y no entre letras.
  const words: Glyph[][] = [[]]
  for (const glyph of glyphs) { if (glyph.id === 0) words.push([]); else words.at(-1)!.push(glyph) }
  return <span ref={root} className="morph-text" aria-hidden="true">
    {words.filter((word) => word.length).map((word, index) => <span key={index} className="morph-word">{word.map((glyph) => <span key={glyph.id} data-glyph={glyph.id}>{glyph.char}</span>)}{' '}</span>)}
    <span ref={ghosts} className="morph-ghosts" />
  </span>
}
