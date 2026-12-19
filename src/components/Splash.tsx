import { useCallback, useEffect, useRef, useState } from 'react'
import { VocablyLogo } from './VocablyLogo'

const STAY = 420 // la marca corta queda un instante antes de dar paso a la app
const LEAVE = 280 // igual que la transición de .vb-splash en theme.css

/** Pantalla de apertura: el logo en grande hace su animación completa y después deja ver la app. Un toque la saltea. */
export function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)
  const timers = useRef<number[]>([])
  const leave = useCallback(() => {
    setLeaving(true)
    timers.current.push(window.setTimeout(onDone, LEAVE))
  }, [onDone])
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), [])
  return <div className={'vb-splash' + (leaving ? ' is-leaving' : '')} role="img" aria-label="Vocably" onPointerDown={leave}>
    <VocablyLogo center onDone={() => timers.current.push(window.setTimeout(leave, STAY))} />
  </div>
}
