import { useCallback, useEffect, useRef, useState } from 'react'
import { demoProxyUrl } from '../languages/services/claudeAssist.ts'
import { canRecord, MAX_RECORDING_MS, microphoneError, startRecording, toWav, transcribeWav, type Recording } from './recorder.ts'
import { dictationBlocker, joinSpeech, startDictation, tidyTranscript, type DictationError } from './speech.ts'

/**
 * Con qué se transcribe:
 *  - 'whisper': se graba el audio y lo transcribe Whisper en el mini servidor. Es la mejor calidad.
 *  - 'browser': el reconocimiento de voz de Chrome, en vivo. Se usa si no hay mini servidor o no anda.
 */
export type DictationEngine = 'whisper' | 'browser'

/** Si el servidor contestó que no transcribe, no se le vuelve a preguntar en esta visita. */
let whisperOff = false

function pickEngine(): DictationEngine | null {
  const secure = (globalThis as { isSecureContext?: boolean }).isSecureContext !== false
  if (!whisperOff && demoProxyUrl() && canRecord() && secure) return 'whisper'
  return dictationBlocker() === null ? 'browser' : null
}

/**
 * Estado del dictado para una pantalla. Al terminar entrega el texto completo (con mayúscula inicial y
 * punto final) a `onDone`, una sola vez.
 */
export function useDictation(locale: string, onDone: (text: string) => void) {
  const [listening, setListening] = useState(false)
  const [transcribing, setTranscribing] = useState(false)
  const [heard, setHeard] = useState('')
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<DictationError | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [engine, setEngine] = useState<DictationEngine | null>(pickEngine)
  const [elapsed, setElapsed] = useState(0)
  const [level, setLevel] = useState(0)
  const stopRef = useRef<(() => void) | null>(null)
  const heardRef = useRef('')
  const doneRef = useRef(onDone)
  useEffect(() => { doneRef.current = onDone })

  const deliver = useCallback((text: string) => {
    const tidy = tidyTranscript(text, locale)
    if (tidy) doneRef.current(tidy)
  }, [locale])

  const startBrowser = useCallback(() => {
    setListening(true)
    stopRef.current = startDictation(locale, {
      onInterim: setInterim,
      onFinal: (text) => { heardRef.current = joinSpeech(heardRef.current, text); setHeard(heardRef.current) },
      onError: setError,
      onEnd: () => { stopRef.current = null; setListening(false); setInterim(''); deliver(heardRef.current) },
    })
  }, [locale, deliver])

  const startWhisper = useCallback(async () => {
    let recording: Recording
    stopRef.current = () => undefined // evita dos grabaciones si se toca dos veces
    try { recording = await startRecording() } catch (problem) { stopRef.current = null; setError(microphoneError(problem)); return }
    setListening(true); setElapsed(0)
    const startedAt = Date.now()
    const meter = setInterval(() => {
      setLevel(recording.level())
      const time = Date.now() - startedAt
      setElapsed(Math.floor(time / 1000))
      if (time >= MAX_RECORDING_MS) stop()
    }, 120)
    let stopped = false
    const stop = () => {
      if (stopped) return
      stopped = true
      clearInterval(meter)
      setListening(false); setLevel(0); setTranscribing(true)
      void (async () => {
        try {
          const audio = await recording.stop()
          if (Date.now() - startedAt < 600) { setError('no-speech'); return }
          const wav = await toWav(audio)
          const result = await transcribeWav(demoProxyUrl(), wav, locale)
          if (result.status === 'ready') { deliver(result.text); return }
          if (result.error === 'server-off') {
            whisperOff = true
            const next = pickEngine(); setEngine(next)
            setNotice(next === 'browser'
              ? 'La transcripción de alta calidad todavía no está activa. Por ahora uso el dictado de Chrome: tocá Dictar de nuevo.'
              : 'La transcripción de alta calidad todavía no está activa en el servidor.')
            return
          }
          setError(result.error)
        } catch {
          setError('transcription')
        } finally {
          stopRef.current = null; setTranscribing(false)
        }
      })()
    }
    stopRef.current = stop
  }, [locale, deliver])

  const start = useCallback(() => {
    if (stopRef.current) return
    const current = pickEngine(); setEngine(current)
    if (!current) { setError(dictationBlocker() ?? 'unsupported'); return }
    setError(null); setNotice(null); setHeard(''); setInterim(''); heardRef.current = ''
    // Vibración corta para confirmar en el celu que empezó a escuchar.
    try { navigator.vibrate?.(30) } catch { /* sin vibración */ }
    if (current === 'whisper') void startWhisper()
    else startBrowser()
  }, [startWhisper, startBrowser])

  const stop = useCallback(() => { stopRef.current?.() }, [])

  // Si se cambia de idioma o se sale de la pantalla, se deja de escuchar.
  useEffect(() => () => { stopRef.current?.() }, [locale])

  return {
    available: engine !== null, engine, listening, transcribing, heard, interim, error, notice, elapsed, level,
    start, stop, clearError: () => { setError(null); setNotice(null) },
  }
}
