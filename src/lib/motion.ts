import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'

/** La persona pidió menos movimiento en su sistema. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Comportamiento para scrollTo / scrollIntoView: suave, salvo que se haya pedido reducir el movimiento. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}

/** Devuelve true recién cuando `active` lleva `delay` ms encendido: una respuesta rápida nunca muestra «Cargando…». */
export function useDelayedFlag(active: boolean, delay = 300): boolean {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setShown(true), delay)
    return () => { window.clearTimeout(timer); setShown(false) }
  }, [active, delay])
  return active && shown
}

/** Modal: Esc lo cierra, el foco entra al abrir y vuelve a donde estaba al cerrar. */
export function useModalFocus(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const frame = requestAnimationFrame(() => {
      const target = ref.current?.querySelector<HTMLElement>('textarea, input:not([type=hidden]), select, button:not(.modal-close)') ?? ref.current
      target?.focus({ preventScroll: true })
    })
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); close.current() } }
    document.addEventListener('keydown', onKey)
    return () => { cancelAnimationFrame(frame); document.removeEventListener('keydown', onKey); previous?.focus?.({ preventScroll: true }) }
  }, [open, ref])
}

/** Marca el elemento con data-offscreen cuando no se ve, para pausar sus animaciones en bucle desde el CSS. */
export function usePauseOffscreen(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => { if (entry) element.toggleAttribute('data-offscreen', !entry.isIntersecting) })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
}
