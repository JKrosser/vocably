import { useCallback, useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/**
 * Marca de Vocably: la «v» es una boca.
 *
 * Guion (una sola vez al aparecer, y de nuevo al tocarla):
 *  1. La v arranca girada como una boca de perfil («<») y habla: en cada apertura salen dos letras desde
 *     la unión de los dos trazos, diminutas, y crecen a medida que la boca les deja lugar.
 *  2. La v gira a su posición normal y queda escrita «vocably».
 *  3. Segundo movimiento: la boca se cierra, se abre y suelta el punto, que sube desde la unión y cae al final.
 *  4. Las letras del medio se deslizan detrás de la v y queda la marca corta: «v.».
 */

// ---------- Tiempos (ms) ----------
const T = {
  start: 320, // espera inicial: deja terminar la entrada de la pantalla antes de medir
  /** Aperturas de la boca en «<»: [empieza a abrir, abierta, empieza a cerrar, cerrada]. La última no cierra: gira. */
  windows: [[60, 180, 400, 500], [520, 630, 790, 880], [900, 1010, 1330, 1480]] as const,
  /** Salida de cada letra, de la más lejana a la más cercana, para que ninguna tenga que pasar por encima de otra. */
  release: { y: 110, l: 190, b: 560, a: 640, c: 940, o: 1020 } as Record<string, number>,
  letter: 600,
  turn: [1380, 1820] as const,
  dotMouth: [1900, 2000, 2140, 2400] as const, // cierra, cerrada, abierta, en reposo
  dotRelease: 2030,
  dotFlight: 640,
  dotSettle: 140,
  hold: 550, // la palabra completa queda un momento a la vista
}
const TOTAL = T.dotRelease + T.dotFlight + T.dotSettle
const EASE_OUT = 'cubic-bezier(.32,.72,0,1)'
const EASE_IN_OUT = 'cubic-bezier(.77,0,.175,1)'

// ---------- Geometría de la boca (viewBox 0 0 60 56) ----------
const VIEW = { w: 60, h: 56 }
const VERTEX = { x: 30, y: 47 } // la unión de los dos trazos
const CENTER = { x: 30, y: 28 } // sobre este punto gira la v
const STROKE = 15
const TAN = 21 / 38 // pendiente de cada trazo respecto del eje de la boca
const COS = 38 / Math.hypot(21, 38)
const CLOSED = 22 // grados que gira cada trazo para cerrar la boca
const WIDE = -5 // un poco más abierta que en reposo, al hablar

const WORD = ['o', 'c', 'a', 'b', 'l', 'y']
/** Cuánto se aleja cada letra del eje de la boca (en em): las altas y la «y» necesitan más lugar. */
const EXTENT: Record<string, number> = { o: .3, c: .3, a: .3, b: .48, l: .48, y: .48 }

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
const easeInOutSine = (t: number) => .5 - .5 * Math.cos(Math.PI * t)
const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

/** Trazos de la boca: `sign` invierte el giro para el trazo derecho. */
function armFrames(sign: 1 | -1): Keyframe[] {
  const at = (ms: number, deg: number, easing = EASE_OUT): Keyframe => ({ transform: `rotate(${sign * deg}deg)`, offset: ms / TOTAL, easing })
  const frames: Keyframe[] = [at(0, CLOSED)]
  T.windows.forEach(([open, opened, close, closed], index) => {
    const last = index === T.windows.length - 1
    frames.push(at(open, CLOSED), at(opened, WIDE), at(close, WIDE, EASE_IN_OUT), at(closed, last ? 0 : CLOSED))
  })
  const [shut, isShut, open, rest] = T.dotMouth
  frames.push(at(shut, 0), at(isShut, CLOSED), at(open, WIDE - 2, EASE_IN_OUT), at(rest, 0), at(TOTAL, 0))
  return frames
}

/** `autoplay`: corre el guion al aparecer; si no, muestra la marca corta y solo se anima al tocarla. `onDone`: avisa cuando terminó. */
type Props = { className?: string; autoplay?: boolean; onDone?: () => void }
const COLLAPSE = 480 // igual que --vl-collapse en theme.css

export function VocablyLogo({ className = '', autoplay = true, onDone }: Props) {
  const done = useRef(onDone)
  useEffect(() => { done.current = onDone })
  const root = useRef<HTMLSpanElement>(null)
  const running = useRef<Animation[]>([])
  const timers = useRef<number[]>([])

  const stop = useCallback(() => {
    running.current.forEach((animation) => animation.cancel())
    running.current = []
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
  }, [])

  const play = useCallback((animated = true) => {
    const el = root.current
    if (!el) return
    stop()
    const svg = el.querySelector('svg')!, turn = el.querySelector<SVGElement>('.vl-turn')!
    const left = el.querySelector<SVGElement>('.vl-arm-l')!, right = el.querySelector<SVGElement>('.vl-arm-r')!
    const word = el.querySelector<HTMLElement>('.vl-word')!, dot = el.querySelector<HTMLElement>('.vl-dot')!
    const letters = [...el.querySelectorAll<HTMLElement>('.vl-l')]

    if (!animated || prefersReducedMotion() || typeof el.animate !== 'function') {
      // Directo a la marca corta: la acomoda el propio layout, sin medir ni deslizar nada.
      el.dataset.instant = ''
      el.dataset.state = 'mark'
      timers.current.push(window.setTimeout(() => { delete el.dataset.instant }, 60))
      if (animated) done.current?.()
      return
    }

    // La palabra vuelve a ocupar su lugar (invisible todavía). Si eso corre la v, llega deslizándose y no de un salto.
    const before = svg.getBoundingClientRect().left
    el.dataset.state = 'pre'
    const jump = before - svg.getBoundingClientRect().left
    const animations: Animation[] = []
    if (Math.abs(jump) > .5) animations.push(el.animate([{ transform: `translateX(${jump}px)` }, { transform: 'translateX(0)' }], { duration: 300, easing: EASE_OUT }))
    // Se mide con todo en su lugar final (el estado «pre» solo oculta, no mueve).
    const em = parseFloat(getComputedStyle(el).fontSize) || 16
    const box = svg.getBoundingClientRect(), wordBox = word.getBoundingClientRect(), dotBox = dot.getBoundingClientRect()
    const u = box.width / VIEW.w // un punto del viewBox, en px
    const sx = (x: number) => box.left + x * u, sy = (y: number) => box.top + (y * box.height) / VIEW.h

    // Por dónde se esconden las letras al final: bajo el trazo derecho de la v.
    const armX = (y: number) => 51 - ((y - 9) * 21) / 38 // el eje del trazo derecho, prolongado
    const clipAt = (y: number) => `${(sx(armX(y)) - wordBox.left) / em}em ${(sy(y) - wordBox.top) / em}em`
    const floor = 54 // por debajo de la v no hay trazo que tape: ahí el corte es el borde derecho de la v
    const rowAt = (y: number) => `${(sy(y) - wordBox.top) / em}em`
    el.style.setProperty('--vl-clip', `polygon(${clipAt(-40)}, 200em ${rowAt(-40)}, 200em ${rowAt(110)}, ${(sx(62) - wordBox.left) / em}em ${rowAt(110)}, ${(sx(62) - wordBox.left) / em}em ${rowAt(floor)}, ${clipAt(floor)})`)

    const whole = { duration: TOTAL, fill: 'backwards' as const }
    animations.push(
      left.animate(armFrames(1), whole),
      right.animate(armFrames(-1), whole),
      turn.animate([
        { transform: 'rotate(90deg)', offset: 0 },
        { transform: 'rotate(90deg)', offset: T.turn[0] / TOTAL, easing: EASE_IN_OUT },
        { transform: 'rotate(0deg)', offset: T.turn[1] / TOTAL },
        { transform: 'rotate(0deg)', offset: 1 },
      ], whole),
    )

    // ---- Letras: salen por el eje de la boca en «<», desde la unión, y crecen según el lugar que tienen ----
    const mouthX = sx(CENTER.x - (VERTEX.y - CENTER.y)) // la unión, con la v girada
    const axisY = sy(CENTER.y)
    const freeX = sx(CENTER.x + (CENTER.y - 9) + STROKE / 2) + u // pasado este punto ya están fuera de la boca
    const half = (STROKE / 2 / COS) * u
    letters.forEach((letter) => {
      const rect = letter.getBoundingClientRect()
      const endX = rect.left + rect.width / 2, travel = endX - mouthX
      const need = (EXTENT[letter.textContent ?? ''] ?? .4) * em
      letter.style.transformOrigin = `50% ${axisY - rect.top}px`
      const frames: Keyframe[] = []
      const steps = 18
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, x = mouthX + travel * easeOutCubic(t)
        // Dentro de la boca: tan alta como el hueco que hay donde está su borde izquierdo. Afuera: crece libre.
        const inside = (TAN * (x - mouthX) - half) / (need + (TAN * rect.width) / 2)
        const outside = (2 * (x - freeX)) / rect.width
        const scale = clamp01(Math.max(inside * .9, Math.min(1, outside)))
        frames.push({ transform: `translateX(${x - endX}px) scale(${scale})`, opacity: 1, offset: t })
      }
      animations.push(letter.animate(frames, { duration: T.letter, delay: T.release[letter.textContent ?? ''] ?? 0, fill: 'backwards', easing: 'linear' }))
    })

    // ---- Punto: sube desde la unión (la v ya derecha), sale por arriba y cae en arco a su lugar ----
    const end = { x: dotBox.left + dotBox.width / 2, y: dotBox.top + dotBox.height / 2 }
    const from = { x: sx(VERTEX.x) - end.x, y: sy(VERTEX.y) - end.y }
    const c1 = { x: from.x, y: from.y - 1.7 * em }, c2 = { x: .16 * em, y: -1.75 * em }
    const radius = dotBox.width / 2
    const dotFrames: Keyframe[] = []
    let grown = 0, exit: { t: number; scale: number } | null = null
    const flight = T.dotFlight / (T.dotFlight + T.dotSettle)
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, k = easeInOutSine(t), m = 1 - k
      const x = m ** 3 * from.x + 3 * m * m * k * c1.x + 3 * m * k * k * c2.x
      const y = m ** 3 * from.y + 3 * m * m * k * c1.y + 3 * m * k * k * c2.y
      const rise = from.y - y, drift = Math.abs(x - from.x)
      // Dentro de la boca entra justo entre los dos trazos; al asomar por arriba sigue creciendo de a poco hasta su tamaño.
      grown = Math.max(grown, clamp01((((TAN * rise - drift) * COS - (STROKE / 2) * u) / radius) * .9))
      if (exit === null && rise > (VERTEX.y - 9 + STROKE / 2) * u + radius * grown) exit = { t, scale: grown }
      if (exit) grown = Math.max(grown, exit.scale + (1 - exit.scale) * easeInOutSine(clamp01((t - exit.t) / .5)))
      dotFrames.push({ transform: `translate(${x}px,${y}px) scale(${i === 24 ? 1 : grown})`, opacity: 1, offset: t * flight })
    }
    dotFrames.push(
      { transform: 'translate(0,0) scale(1.1,.9)', opacity: 1, offset: flight + (1 - flight) * .45 },
      { transform: 'translate(0,0) scale(1)', opacity: 1, offset: 1 },
    )
    animations.push(dot.animate(dotFrames, { duration: T.dotFlight + T.dotSettle, delay: T.dotRelease, fill: 'backwards', easing: 'linear' }))

    running.current = animations
    el.dataset.state = 'play'
    // Con la palabra completa a la vista un momento, pasa a la marca corta (transición de CSS).
    timers.current.push(window.setTimeout(() => {
      // La palabra deja de ocupar lugar y el layout pone el punto junto a la v. El recorrido se anima desde donde
      // estaba cada cosa hasta donde quedó, así el final nunca depende de una medida vieja.
      const vFrom = svg.getBoundingClientRect().left, dotFrom = dot.getBoundingClientRect().left
      el.dataset.state = 'mark'
      const move = vFrom - svg.getBoundingClientRect().left, dotMove = dotFrom - dot.getBoundingClientRect().left - move
      const glide = { duration: COLLAPSE, easing: EASE_IN_OUT }
      if (Math.abs(move) > .5) running.current.push(el.animate([{ transform: `translateX(${move}px)` }, { transform: 'translateX(0)' }], glide))
      running.current.push(dot.animate([{ transform: `translateX(${dotMove}px)` }, { transform: 'translateX(0)' }], glide))
    }, TOTAL + T.hold))
    timers.current.push(window.setTimeout(() => done.current?.(), TOTAL + T.hold + COLLAPSE))
  }, [stop])

  useEffect(() => {
    // Si la app se abre en segundo plano (o detrás de la pantalla de carga del sistema), espera a estar a la vista.
    let timer: number | undefined
    const begin = () => {
      if (document.hidden) return
      document.removeEventListener('visibilitychange', begin)
      timer = window.setTimeout(() => play(autoplay), T.start)
    }
    document.addEventListener('visibilitychange', begin)
    begin()
    return () => { document.removeEventListener('visibilitychange', begin); window.clearTimeout(timer); stop() }
  }, [play, stop, autoplay])

  return <span ref={root} className={'vl-logo ' + className} data-state="pre" aria-hidden="true" onPointerDown={() => { if (root.current?.dataset.state === 'mark') play() }}>
    <svg className="vl-v" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} focusable="false">
      <g className="vl-turn" style={{ transformOrigin: `${CENTER.x}px ${CENTER.y}px` }} fill="none" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round">
        <path className="vl-arm vl-arm-l" d={`M9 9 L${VERTEX.x} ${VERTEX.y}`} style={{ transformOrigin: `${VERTEX.x}px ${VERTEX.y}px` }} />
        <path className="vl-arm vl-arm-r" d={`M51 9 L${VERTEX.x} ${VERTEX.y}`} style={{ transformOrigin: `${VERTEX.x}px ${VERTEX.y}px` }} />
      </g>
    </svg>
    <span className="vl-word"><span className="vl-slide">{WORD.map((letter) => <span key={letter} className="vl-l">{letter}</span>)}</span></span>
    <i className="vl-dot" />
  </span>
}
