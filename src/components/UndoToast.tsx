import { useEffect, useRef, useState } from 'react'
import './undo-toast.css'

type Pending = { message: string; undo: () => void; id: number }

/**
 * Aviso con «Deshacer». `offer` muestra el aviso unos segundos; si se toca Deshacer, corre la función que restaura.
 * Se usa en vez de pedir confirmación: la acción ocurre al instante y se puede volver atrás.
 */
export function useUndoToast(duration = 6000) {
  const [pending, setPending] = useState<Pending | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const dismiss = () => { window.clearTimeout(timer.current); setPending(null) }
  const offer = (message: string, undo: () => void) => {
    window.clearTimeout(timer.current)
    setPending({ message, undo, id: Date.now() })
    timer.current = window.setTimeout(() => setPending(null), duration)
  }
  const toast = pending ? <div className="undo-toast" role="status" key={pending.id}>
    <span>{pending.message}</span>
    <button type="button" onClick={() => { pending.undo(); dismiss() }}>Deshacer</button>
  </div> : null
  return { offer, toast }
}
