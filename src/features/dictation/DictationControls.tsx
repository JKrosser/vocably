import { describeDictationError, dictationBlocker } from './speech.ts'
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

/** Botón «Dictar», cuadro de «Escuchando…», errores y el aviso de revisar la transcripción. */
export function DictationControls({ dictation, languageName, locale, heardNote }: Props) {
  if (dictationBlocker() === 'unsupported' && !dictation.error) return null
  return <>
    {!dictation.listening && dictationBlocker() !== 'unsupported' && <button type="button" className="cx-mic" onClick={dictation.start}>
      <span className="cx-mic-icon" aria-hidden="true">🎤</span> Dictar en {languageName}
    </button>}
    {dictation.listening && <div className="cx-listening" role="status">
      <div className="cx-listening-head"><span className="cx-rec" aria-hidden="true" /> Escuchando en {languageName}…</div>
      <p className="cx-live" lang={locale}>{dictation.heard}{dictation.interim && <span className="cx-interim"> {dictation.interim}</span>}{!dictation.heard && !dictation.interim && <span className="cx-interim">Hablá tranquilo. Podés hacer pausas.</span>}</p>
      <button type="button" className="cx-stop" onClick={dictation.stop}>■ Listo</button>
    </div>}
    {dictation.error && !dictation.listening && <div className="cx-dictation-error" role="alert">
      <p>{describeDictationError(dictation.error, languageName)}</p>
      <div className="tr-actions">
        {dictation.error !== 'unsupported' && dictation.error !== 'insecure' && <button type="button" onClick={dictation.start}>🎤 Probar de nuevo</button>}
        <button type="button" onClick={dictation.clearError}>Cerrar</button>
      </div>
    </div>}
    {heardNote && !dictation.listening && <div className="cx-heard" role="status">
      <p><strong>Esto es lo que entendió el micrófono.</strong> {heardNote}</p>
      <small>Le agregué mayúscula al principio y punto al final; las comas no se dictan.</small>
    </div>}
  </>
}
