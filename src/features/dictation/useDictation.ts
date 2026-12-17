import { useCallback, useEffect, useRef, useState } from 'react'
import { dictationBlocker, joinSpeech, startDictation, tidyTranscript, type DictationError } from './speech.ts'

/**
 * Estado del dictado para una pantalla. Mientras escucha muestra lo que va entendiendo; al terminar entrega
 * el texto completo (con mayúscula inicial y punto final) a `onDone`, una sola vez.
 */
export function useDictation(locale: string, onDone: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState('')
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<DictationError | null>(null)
  const stopRef = useRef<(() => void) | null>(null)
  const heardRef = useRef('')
  const doneRef = useRef(onDone)
  useEffect(() => { doneRef.current = onDone })

  const start = useCallback(() => {
    if (stopRef.current) return
    const blocker = dictationBlocker()
    if (blocker) { setError(blocker); return }
    setError(null); setHeard(''); setInterim(''); heardRef.current = ''
    setListening(true)
    // Vibración corta para confirmar en el celu que empezó a escuchar.
    try { navigator.vibrate?.(30) } catch { /* sin vibración */ }
    stopRef.current = startDictation(locale, {
      onInterim: setInterim,
      onFinal: (text) => { heardRef.current = joinSpeech(heardRef.current, text); setHeard(heardRef.current) },
      onError: setError,
      onEnd: () => {
        stopRef.current = null
        setListening(false); setInterim('')
        const text = tidyTranscript(heardRef.current, locale)
        if (text) doneRef.current(text)
      },
    })
  }, [locale])

  const stop = useCallback(() => { stopRef.current?.() }, [])

  // Si se cambia de idioma o se sale de la pantalla, se deja de escuchar.
  useEffect(() => () => { stopRef.current?.() }, [locale])

  return { listening, heard, interim, error, start, stop, clearError: () => setError(null) }
}
