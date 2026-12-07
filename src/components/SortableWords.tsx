import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/motion'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import './sortable-words.css'

type Props = { items: readonly string[]; disabled?: boolean; label: string; onChange: (items: string[]) => void }
type Drag = { index: number; startY: number; step: number; items: string[] }

/** Lista de palabras que se ordena arrastrando con el dedo o el mouse; con teclado, flechas arriba y abajo. */
export function SortableWords({ items, disabled = false, label, onChange }: Props) {
  const [dragging, setDragging] = useState<{ index: number; offset: number } | null>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const drag = useRef<Drag | null>(null)
  const stop = useRef<() => void>(() => {})
  const lastOffset = useRef(0)
  useEffect(() => () => stop.current(), [])

  // Las palabras que cambian de lugar se deslizan hasta el nuevo (FLIP con transform); la que va bajo el dedo no.
  const tops = useRef(new Map<string, number>())
  const settle = useRef<string | null>(null)
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const next = new Map<string, number>()
    const reduced = prefersReducedMotion()
    for (const row of Array.from(list.children) as HTMLElement[]) {
      const key = row.dataset.key ?? ''
      const top = row.offsetTop
      next.set(key, top)
      const before = tops.current.get(key)
      const active = row.classList.contains('is-dragging')
      if (reduced || active || typeof row.animate !== 'function') continue
      if (settle.current === key) row.animate([{ transform: `translateY(${settleOffset.current}px) scale(1.03)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.32,.72,0,1)' })
      else if (before !== undefined && before !== top) row.animate([{ transform: `translateY(${before - top}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.77,0,.175,1)' })
    }
    settle.current = null
    tops.current = next
  })
  const settleOffset = useRef(0)

  const start = (event: ReactPointerEvent<HTMLLIElement>, index: number) => {
    if (disabled || event.button > 0 || items.length < 2) return
    event.preventDefault()
    const rows = listRef.current?.children
    const first = rows?.[0]?.getBoundingClientRect(), second = rows?.[1]?.getBoundingClientRect()
    const step = first && second ? second.top - first.top : 52
    drag.current = { index, startY: event.clientY, step, items: [...items] }
    setDragging({ index, offset: 0 })
    const move = (moveEvent: PointerEvent) => {
      const state = drag.current
      if (!state) return
      let offset = moveEvent.clientY - state.startY, changed = false
      const swap = (direction: 1 | -1) => {
        const target = state.index + direction
        ;[state.items[state.index], state.items[target]] = [state.items[target]!, state.items[state.index]!]
        state.index = target; state.startY += direction * state.step; offset -= direction * state.step; changed = true
      }
      while (offset > state.step / 2 && state.index < state.items.length - 1) swap(1)
      while (offset < -state.step / 2 && state.index > 0) swap(-1)
      const limit = state.step * 0.35
      if (state.index === 0) offset = Math.max(offset, -limit)
      if (state.index === state.items.length - 1) offset = Math.min(offset, limit)
      if (changed) onChange([...state.items])
      lastOffset.current = offset
      setDragging({ index: state.index, offset })
    }
    const end = () => {
      const state = drag.current
      const row = state ? listRef.current?.children[state.index] as HTMLElement | undefined : undefined
      settle.current = row?.dataset.key ?? null
      settleOffset.current = lastOffset.current
      stop.current(); stop.current = () => {}; drag.current = null; setDragging(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
    stop.current = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end) }
  }
  const onKey = (event: ReactKeyboardEvent<HTMLLIElement>, index: number) => {
    const direction = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
    const target = index + direction
    if (!direction || disabled || target < 0 || target >= items.length) return
    event.preventDefault()
    const next = [...items]; [next[index], next[target]] = [next[target]!, next[index]!]
    onChange(next)
    requestAnimationFrame(() => (listRef.current?.children[target] as HTMLElement | undefined)?.focus())
  }
  const seen = new Map<string, number>()
  return <ol ref={listRef} className={'sortable-words' + (disabled ? ' is-disabled' : '')} aria-label={label}>
    {items.map((item, index) => {
      const count = seen.get(item) ?? 0; seen.set(item, count + 1)
      const active = dragging?.index === index
      return <li key={`${item}#${count}`} data-key={`${item}#${count}`} tabIndex={disabled ? -1 : 0} className={active ? 'is-dragging' : ''} style={active ? { transform: `translateY(${dragging.offset}px) scale(1.03)` } : undefined}
        aria-label={`${item}, posición ${index + 1} de ${items.length}`} onPointerDown={(event) => start(event, index)} onKeyDown={(event) => onKey(event, index)} onContextMenu={(event) => event.preventDefault()}>
        <span>{item}</span><i aria-hidden="true">⠿</i>
      </li>
    })}
  </ol>
}
