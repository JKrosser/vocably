import { useCallback, useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/**
 * Marca de Vocably: la «v» es una boca. Al aparecer (y al tocarla o pasar el mouse) «habla»:
 * se cierra y se abre dos veces y en la segunda le sale de adentro el punto, que salta por
 * encima de la palabra y cae en su lugar de siempre, al final.
 */

// Geometría de la boca en el viewBox 0 0 60 56: dos brazos que se unen abajo, en el vértice.
const VERTEX = { x: 30, y: 47 }
const MOUTH = { x: 30, y: 30 } // de acá sale el punto: el centro de la boca abierta
const VIEW = { w: 60, h: 56 }

/** Los brazos giran sobre el vértice: positivo cierra la boca. */
const armFrames = (sign: 1 | -1) => [
  { transform: 'rotate(0deg)', offset: 0, easing: 'cubic-bezier(.5,0,.75,0)' },
  { transform: `rotate(${sign * 22}deg)`, offset: .14, easing: 'cubic-bezier(.25,1,.5,1)' },
  { transform: `rotate(${sign * -4}deg)`, offset: .26, easing: 'cubic-bezier(.5,0,.75,0)' },
  { transform: `rotate(${sign * 22}deg)`, offset: .38, easing: 'cubic-bezier(.25,1,.5,1)' },
  { transform: `rotate(${sign * -10}deg)`, offset: .52, easing: 'cubic-bezier(.34,1.56,.64,1)' },
  { transform: 'rotate(0deg)', offset: .8 },
  { transform: 'rotate(0deg)', offset: 1 },
]

type Props = { className?: string }

export function VocablyLogo({ className = '' }: Props) {
  const root = useRef<HTMLSpanElement>(null)
  const running = useRef<Animation[]>([])

  const talk = useCallback((delay = 0) => {
    const el = root.current
    if (!el || prefersReducedMotion() || typeof el.animate !== 'function') return
    const svg = el.querySelector('svg')!, left = el.querySelector<SVGElement>('.vl-arm-l')!, right = el.querySelector<SVGElement>('.vl-arm-r')!
    const dot = el.querySelector<HTMLElement>('.vl-dot')!
    if (running.current.some((a) => a.playState === 'running')) return
    running.current.forEach((a) => a.cancel())

    // Distancia desde el lugar final del punto hasta el centro de la boca, medida en pantalla.
    const box = svg.getBoundingClientRect(), end = dot.getBoundingClientRect()
    const sx = box.left + (MOUTH.x / VIEW.w) * box.width - (end.left + end.width / 2)
    const sy = box.top + (MOUTH.y / VIEW.h) * box.height - (end.top + end.height / 2)
    const hop = Math.max(box.height * 1.9, 18) // altura del salto por encima de la palabra

    const total = 1500
    const mouth = { duration: total, delay, fill: 'backwards' as const }
    // El punto aparece cuando la boca se abre por segunda vez (≈ 40%) y vuela en arco hasta su lugar.
    const out = .4, land = .78
    const frames: Keyframe[] = [
      { transform: `translate(${sx}px,${sy}px) scale(0)`, offset: 0 },
      { transform: `translate(${sx}px,${sy}px) scale(0)`, offset: out },
    ]
    const steps = 10
    for (let i = 1; i <= steps; i++) {
      const t = i / steps
      const ease = 1 - Math.pow(1 - t, 1.6) // avanza rápido al salir y frena al llegar
      const x = sx * (1 - ease)
      const y = sy * (1 - t) - hop * 4 * t * (1 - t)
      const s = Math.min(1, .35 + t * 1.6)
      frames.push({ transform: `translate(${x}px,${y}px) scale(${s})`, offset: out + (land - out) * t })
    }
    frames.push(
      { transform: 'translate(0,0) scale(1.3,.7)', offset: land + .05 },
      { transform: 'translate(0,-2px) scale(.92,1.08)', offset: land + .12 },
      { transform: 'translate(0,0) scale(1)', offset: 1 },
    )
    running.current = [
      left.animate(armFrames(1), mouth),
      right.animate(armFrames(-1), mouth),
      dot.animate(frames, { duration: total, delay, fill: 'backwards', easing: 'linear' }),
    ]
  }, [])

  useEffect(() => {
    talk(350)
    const animations = running
    return () => animations.current.forEach((a) => a.cancel())
  }, [talk])

  return <span ref={root} className={'vl-logo ' + className} aria-hidden="true" onPointerEnter={(e) => { if (e.pointerType === 'mouse') talk() }} onPointerDown={() => talk()}>
    <svg className="vl-v" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round">
        <path className="vl-arm vl-arm-l" d={`M9 9 L${VERTEX.x} ${VERTEX.y}`} style={{ transformOrigin: `${VERTEX.x}px ${VERTEX.y}px` }} />
        <path className="vl-arm vl-arm-r" d={`M51 9 L${VERTEX.x} ${VERTEX.y}`} style={{ transformOrigin: `${VERTEX.x}px ${VERTEX.y}px` }} />
      </g>
    </svg>
    <span className="vl-word">ocably</span>
    <i className="vl-dot" />
  </span>
}
