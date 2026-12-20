import { useCallback, useEffect, useState } from 'react'
import { readSayLink, type SayRequest } from './sayLink'
import './say-from-link.css'

const NAMES: Record<string, string> = { es: 'Español', en: 'Inglés', de: 'Alemán', it: 'Italiano', pt: 'Portugués', fr: 'Francés' }

function speak(request: SayRequest, onEnd: (ok: boolean) => void) {
  if (!('speechSynthesis' in window)) { onEnd(false); return }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(request.text)
  utterance.lang = request.voice; utterance.rate = 0.85
  utterance.onend = () => onEnd(true)
  utterance.onerror = () => onEnd(false)
  window.speechSynthesis.speak(utterance)
}

/**
 * Abre con …/#escuchar=de:irgendwann (el parlante del widget): muestra la palabra y la pronuncia.
 * Algunos navegadores no dejan hablar sin un toque: entonces queda el botón «Escuchar».
 */
export function SayFromLink() {
  const [request, setRequest] = useState<SayRequest | null>(() => typeof location === 'undefined' ? null : readSayLink(location.hash))
  const [state, setState] = useState<'idle' | 'speaking' | 'blocked'>('idle')
  const play = useCallback((r: SayRequest) => { setState('speaking'); speak(r, (ok) => setState(ok ? 'idle' : 'blocked')) }, [])

  useEffect(() => {
    const sync = () => setRequest(readSayLink(location.hash))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (!request) return
    play(request)
    // si a los 1,5 s no empezó a hablar, el navegador pide un toque
    const timer = window.setTimeout(() => { if (!window.speechSynthesis?.speaking) setState('blocked') }, 1500)
    return () => window.clearTimeout(timer)
  }, [request, play])

  if (!request) return null
  const close = () => { window.speechSynthesis?.cancel(); history.replaceState(null, '', location.pathname + location.search); setRequest(null) }
  return <div className="say-link" role="dialog" aria-modal="true" aria-label={'Escuchar ' + request.text}>
    <div className="say-link-card">
      <div className="say-link-lang">{NAMES[request.lang]}</div>
      <div className="say-link-word" lang={request.voice}>{request.text}</div>
      <button type="button" className="button button-primary say-link-play" onClick={() => play(request)} autoFocus>
        <span aria-hidden="true">♫</span>{state === 'speaking' ? 'Escuchando…' : state === 'blocked' ? 'Tocá para escuchar' : 'Escuchar otra vez'}
      </button>
      <button type="button" className="button button-quiet" onClick={close}>Ir a Vocably</button>
    </div>
  </div>
}
