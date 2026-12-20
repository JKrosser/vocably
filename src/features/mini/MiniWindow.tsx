import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { LanguageId } from '../languages/types.ts'
import { loadAppData } from '../languages/storage.ts'
import { getBaseLanguage, studyLanguageFor } from '../onboarding/baseLanguage.ts'
import { registers, translateMulti, type MultiTranslation } from '../languages/services/multiTranslation.ts'
import { phraseKey, recallTranslation, rememberTranslation } from '../languages/services/memory.ts'
import { deepReview } from '../languages/services/italianReview.ts'
import { useDictation } from '../dictation/useDictation.ts'
import { describeDictationError } from '../dictation/speech.ts'
import { closeMini, miniTag, sendToWidget, silenceWatcher, type MiniRequest, type MiniTone } from './miniLink.ts'
import './mini.css'

const voice: Record<LanguageId, string> = { 'es-AR': 'es-AR', it: 'it-IT', en: 'en-GB', de: 'de-DE', 'pt-BR': 'pt-BR', fr: 'fr-FR' }
const names: Record<LanguageId, string> = { 'es-AR': 'español', it: 'italiano', en: 'inglés', de: 'alemán', 'pt-BR': 'portugués', fr: 'francés' }
const toneNames: Record<MiniTone, string> = { slang: 'Slang', chat: 'Chat', neutral: 'Neutral', formal: 'Formal' }
const reviewable = ['it', 'de', 'pt-BR', 'fr', 'en'] as const
type Reviewable = (typeof reviewable)[number]
/** Cuánto queda a la vista el resultado antes de que la ventanita se cierre sola. */
const CLOSE_AFTER_MS = 2400

type Phase = 'starting' | 'working' | 'done' | 'failed'

/** Las cuatro versiones de un idioma; si falta alguna se usa la más parecida que haya. */
function fourRegisters(translations: MultiTranslation, id: LanguageId): Record<MiniTone, string> | null {
  const found = translations[id]
  const any = registers.map((register) => found?.[register]?.text?.trim()).find(Boolean)
  if (!any) return null
  return Object.fromEntries(registers.map((register) => [register, found?.[register]?.text?.trim() || any])) as Record<MiniTone, string>
}

/**
 * Ventanita del widget de Android: escucha, traduce o corrige, le pasa el resultado al widget y se cierra.
 * Usa los mismos servicios que el traductor y el corrector de la app, así el resultado es el mismo.
 */
export function MiniWindow({ request }: { request: MiniRequest }) {
  const isTranslate = request.kind === 'traducir'
  const base = useMemo<LanguageId>(() => getBaseLanguage() ?? 'es-AR', [])
  const language = useMemo<LanguageId>(() => {
    const study = studyLanguageFor(loadAppData().activeLanguageId, base)
    const fits = (id: LanguageId | undefined): id is LanguageId => Boolean(id) && (isTranslate ? id !== base : reviewable.includes(id as Reviewable))
    return [request.language, study, ...reviewable].find(fits) ?? 'en'
  }, [request.language, base, isTranslate])
  /** Se dicta en tu idioma para traducir, y en el idioma que estudiás para corregir. */
  const spoken = isTranslate ? base : language

  const [phase, setPhase] = useState<Phase>('starting')
  const [heard, setHeard] = useState(request.text ?? '')
  const [output, setOutput] = useState('')
  const [message, setMessage] = useState('')
  const closeTimer = useRef<number | undefined>(undefined)

  const finish = useCallback((text: string) => {
    setOutput(text); setPhase('done')
    closeTimer.current = window.setTimeout(closeMini, CLOSE_AFTER_MS)
  }, [])
  const fail = useCallback((text: string) => { setMessage(text); setPhase('failed') }, [])

  const run = useCallback(async (text: string, dictated: boolean) => {
    setHeard(text); setOutput(''); setPhase('working')
    if (isTranslate) {
      // La memoria de este dispositivo contesta al instante; no se espera a la del artifact (acá no hay).
      const remembered = await Promise.race([recallTranslation(text, base), new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 300))])
      const known: MultiTranslation = { ...(remembered?.translations ?? {}) }
      let all = fourRegisters(known, language)
      if (!all || registers.some((register) => !known[language]?.[register]?.text)) {
        const result = await translateMulti({ text, source: base, targets: [language] }, { onPartial: (partial) => setOutput(partial[language]?.[request.tone]?.text ?? '') })
        if (result.status !== 'ready') { fail(result.message); return }
        const merged: MultiTranslation = { ...known, ...result.translations }
        all = fourRegisters(merged, language)
        if (!all) { fail('La respuesta de Claude no se pudo interpretar. Probá de nuevo.'); return }
        // Queda en la memoria del traductor, igual que si se hubiera traducido en la app.
        void rememberTranslation({ key: phraseKey(text, base), source: text, sourceLanguageId: base, at: Date.now(), translations: merged }).catch(() => undefined)
      }
      sendToWidget({ kind: 'traducir', source: text, sourceLang: miniTag[base], lang: miniTag[language], registers: all })
      finish(all[request.tone])
      return
    }
    const review = await deepReview(text, language as Reviewable, { dictated })
    if (review.status !== 'ready') { fail(review.message); return }
    const changes = review.changes.filter((change) => change.kind !== 'heard').length
    sendToWidget({ kind: 'corregir', lang: miniTag[language], original: text, corrected: review.corrected, changes })
    finish(review.corrected)
  }, [isTranslate, base, language, request.tone, finish, fail])

  const dictation = useDictation(voice[spoken], (text) => { void run(text, true) })

  // Al abrir: con texto se trabaja directo; sin texto se empieza a escuchar.
  const started = useRef(false)
  useEffect(() => {
    if (started.current) return
    started.current = true
    if (request.text) void run(request.text, false)
    else dictation.start()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  // Como el dictado de Google: cuando dejás de hablar, corta solo.
  const levelRef = useRef(0)
  useEffect(() => { levelRef.current = dictation.level })
  const { listening, stop } = dictation
  useEffect(() => {
    if (!listening) return
    const shouldStop = silenceWatcher()
    const timer = window.setInterval(() => { if (shouldStop(levelRef.current, Date.now())) stop() }, 150)
    return () => window.clearInterval(timer)
  }, [listening, stop])

  const dictationProblem = dictation.error
    ? dictation.error === 'not-allowed'
      ? 'Vocably no tiene permiso para usar el micrófono. Activalo en Ajustes → Apps → Vocably → Permisos → Micrófono.'
      : describeDictationError(dictation.error, names[spoken])
    : dictation.notice
  const problem = phase === 'failed' ? message : phase === 'starting' && !dictation.listening && !dictation.transcribing ? dictationProblem : null
  const retry = () => { dictation.clearError(); setMessage(''); if (heard && phase === 'failed') void run(heard, !request.text); else { setPhase('starting'); dictation.start() } }

  const title = isTranslate ? `Traducir · ${miniTag[language].toUpperCase()} · ${toneNames[request.tone]}` : `Corregir · ${names[language]}`
  const bars = [0.45, 0.8, 1, 0.7, 0.4]

  return <main className="mini" aria-live="polite">
    <p className="mini-title">{title}</p>
    {problem ? <>
      <p className="mini-problem" role="alert">{problem}</p>
      <div className="mini-actions">
        <button type="button" className="mini-button is-primary" onClick={retry}>Probar de nuevo</button>
        <button type="button" className="mini-button" onClick={closeMini}>Cerrar</button>
      </div>
    </> : dictation.listening ? <>
      <div className="mini-bars" aria-hidden="true">{bars.map((height, index) => <span key={index} style={{ transform: `scaleY(${Math.max(0.18, height * Math.min(1, 0.25 + dictation.level * 1.5))})` }} />)}</div>
      <p className="mini-status">Escuchando en {names[spoken]}…</p>
      <div className="mini-actions">
        <button type="button" className="mini-button is-primary" onClick={dictation.stop}>Listo</button>
        <button type="button" className="mini-button" onClick={closeMini}>Cancelar</button>
      </div>
    </> : phase === 'starting' ? <>
      <p className="mini-status">{dictation.transcribing ? 'Transcribiendo…' : 'Preparando el micrófono…'}</p>
      <div className="mini-actions"><button type="button" className="mini-button" onClick={closeMini}>Cancelar</button></div>
    </> : <>
      <p className="mini-heard" lang={voice[spoken]}>«{heard}»</p>
      {output
        ? <p className="mini-output" lang={voice[language]}>{output}</p>
        : <p className="mini-status">{isTranslate ? 'Traduciendo…' : 'Corrigiendo…'}</p>}
      <div className="mini-actions"><button type="button" className="mini-button" onClick={closeMini}>{phase === 'done' ? 'Listo' : 'Cancelar'}</button></div>
    </>}
  </main>
}
