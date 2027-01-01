import { describeDictationError } from './speech.ts'
import type { useDictation } from './useDictation.ts'
import './dictation.css'

type Props = {
  dictation: ReturnType<typeof useDictation>
  /** Nombre del idioma en que se escucha, en minúscula: «italiano». */
  languageName: string
  locale: string
  /** Aviso cuando el texto recién dictado ya está en el cuadro, o null para no mostrar nada. */
  heardNote?: string | null
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

/** Botón «Dictar», cuadro de «Grabando…» o «Escuchando…», errores y el aviso de revisar la transcripción. */
export function DictationControls({ dictation, languageName, locale, heardNote }: Props) {
  const { listening, transcribing, engine } = dictation
  if (!dictation.available && !dictation.error) return null
  const idle = !listening && !transcribing
  return <>
    {idle && dictation.available && <button type="button" className="cx-mic" onClick={dictation.start}>
      <span className="cx-mic-icon" aria-hidden="true">🎤</span> {`Dictar en ${languageName}`}
    </button>}
    {listening && <div className="cx-listening" role="status">
      <div className="cx-listening-head"><span className="cx-rec" aria-hidden="true" /> {engine === 'whisper' ? `Grabando en ${languageName}` : `Escuchando en ${languageName}…`}
        {engine === 'whisper' && <span className="cx-clock">{clock(dictation.elapsed)}</span>}</div>
      {engine === 'whisper'
        ? <>
          <div className="cx-level" aria-hidden="true"><span style={{ transform: `scaleX(${Math.max(0.03, dictation.level)})` }} /></div>
          <p className="cx-live"><span className="cx-interim">Hablá tranquilo, con pausas si querés. Cuando termines, tocá Listo.</span></p>
        </>
        : <p className="cx-live" lang={locale}>{dictation.heard}{dictation.interim && <span className="cx-interim"> {dictation.interim}</span>}{!dictation.heard && !dictation.interim && <span className="cx-interim">Hablá tranquilo. Podés hacer pausas.</span>}</p>}
      <button type="button" className="cx-stop" onClick={dictation.stop}>■ Listo</button>
    </div>}
    {transcribing && <div className="cx-listening is-working" role="status">
      <div className="cx-listening-head"><span className="cx-spinner" aria-hidden="true" /> Transcribiendo…</div>
    </div>}
    {(dictation.error || dictation.notice) && idle && <div className="cx-dictation-error" role="alert">
      <p>{dictation.notice ?? describeDictationError(dictation.error!, languageName)}</p>
      <div className="tr-actions">
        {dictation.available && dictation.error !== 'unsupported' && dictation.error !== 'insecure' && <button type="button" onClick={dictation.start}>🎤 {dictation.notice ? 'Dictar' : 'Probar de nuevo'}</button>}
        <button type="button" onClick={dictation.clearError}>Cerrar</button>
      </div>
    </div>}
    {heardNote && idle && <div className="cx-heard" role="status">
      <p><strong>Esto es lo que entendió el micrófono.</strong> {heardNote}</p>
      <small>{engine === 'whisper' ? 'La puntuación la pone la transcripción: no cuenta como error tuyo.' : 'Le agregué mayúscula al principio y punto al final; las comas no se dictan.'}</small>
    </div>}
  </>
}
