/**
 * Dictado por voz con el reconocimiento del navegador (Web Speech API).
 *
 * En Chrome para Android el reconocimiento con `continuous = true` repite frases (cada resultado trae lo anterior
 * otra vez). Por eso se escucha de a una frase (`continuous = false`) y, si la persona no tocó «Listo», se vuelve a
 * empezar sola: cada tramo terminado se suma una sola vez al texto.
 */

export type DictationError =
  | 'unsupported' | 'insecure' | 'not-allowed' | 'audio-capture' | 'network' | 'no-speech' | 'language' | 'unknown'
  | 'too-long' | 'rate-limited' | 'transcription'

type RecognitionAlternative = { transcript: string; confidence?: number }
type RecognitionResult = { isFinal: boolean; length: number; [index: number]: RecognitionAlternative }
type RecognitionEvent = { resultIndex: number; results: { length: number; [index: number]: RecognitionResult } }
type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number
  onresult: ((event: RecognitionEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  onspeechstart?: (() => void) | null
  start(): void; stop(): void; abort(): void
}
type RecognitionConstructor = new () => Recognition

function recognitionConstructor(): RecognitionConstructor | undefined {
  const scope = globalThis as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor }
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition
}

/** Por qué no se puede dictar acá, o null si el navegador lo permite. */
export function dictationBlocker(): DictationError | null {
  if (!recognitionConstructor()) return 'unsupported'
  if ((globalThis as { isSecureContext?: boolean }).isSecureContext === false) return 'insecure'
  return null
}

/** Traduce el código de error del navegador a uno propio. */
export function classifyError(code: string): DictationError {
  if (code === 'not-allowed' || code === 'service-not-allowed') return 'not-allowed'
  if (code === 'audio-capture') return 'audio-capture'
  if (code === 'network') return 'network'
  if (code === 'no-speech') return 'no-speech'
  if (code === 'language-not-supported' || code === 'bad-grammar') return 'language'
  return 'unknown'
}

const insideFrame = () => { try { return globalThis.window !== undefined && window.self !== window.top } catch { return true } }

/** Mensaje en castellano para cada problema, con qué hacer. */
export function describeDictationError(error: DictationError, languageName: string): string {
  switch (error) {
    case 'unsupported': return 'Este navegador no puede dictar. Abrí Vocably en Chrome (en el celu o la compu) para usar el micrófono.'
    case 'insecure': return 'El dictado solo funciona en una dirección segura (https). Abrí Vocably desde jkrosser.github.io/vocably.'
    case 'not-allowed': return insideFrame()
      ? 'Acá adentro no hay permiso para el micrófono. Abrí Vocably en Chrome, en jkrosser.github.io/vocably, para dictar.'
      : 'Chrome no tiene permiso para el micrófono. Tocá el candado o el ícono de ajustes junto a la dirección → Permisos → Micrófono → Permitir, y volvé a tocar Dictar.'
    case 'audio-capture': return 'No se pudo usar el micrófono. Puede que otra app lo esté usando (una llamada, WhatsApp). Cerrala y probá de nuevo.'
    case 'network': return 'El dictado necesita internet para transcribir el audio. Revisá la conexión y probá de nuevo.'
    case 'no-speech': return 'No escuché nada. Tocá Dictar y hablá cerca del micrófono.'
    case 'too-long': return 'La grabación es demasiado larga. Dictá de a una o dos frases (hasta dos minutos).'
    case 'rate-limited': return 'Hiciste muchos dictados seguidos. Esperá un minuto y probá de nuevo.'
    case 'transcription': return 'No se pudo transcribir el audio. Probá de nuevo.'
    case 'language': return `Chrome no tiene reconocimiento de voz para ${languageName} en este dispositivo.`
    default: return 'El dictado se cortó. Probá de nuevo.'
  }
}

/** Junta dos tramos de texto con un solo espacio entre medio. */
export function joinSpeech(before: string, addition: string): string {
  const next = addition.trim()
  if (!next) return before
  if (!before.trim()) return next
  return before.replace(/\s+$/u, '') + ' ' + next
}

/**
 * Formato mínimo para que el texto dictado no cuente como error de puntuación: mayúscula inicial y punto final.
 * No toca ninguna palabra: lo que entendió el dictado queda tal cual.
 */
export function tidyTranscript(text: string, locale: string): string {
  const trimmed = text.trim().replace(/\s+/gu, ' ')
  if (!trimmed) return ''
  const first = trimmed.charAt(0).toLocaleUpperCase(locale) + trimmed.slice(1)
  return /[.!?…]$/u.test(first) ? first : first + '.'
}

export type DictationCallbacks = {
  /** Texto que se está escuchando y todavía puede cambiar. */
  onInterim: (text: string) => void
  /** Un tramo terminado: se suma una sola vez. */
  onFinal: (text: string) => void
  onError: (error: DictationError) => void
  /** Terminó de escuchar (porque se tocó Listo, por silencio largo o por un error). */
  onEnd: () => void
}

/** Cuánto silencio, sin ningún tramo nuevo, se espera antes de dejar de escuchar solo. */
const SILENCE_MS = 12000
/** Reintentos seguidos sin escuchar nada antes de rendirse. */
const MAX_EMPTY_RESTARTS = 3

/** Empieza a escuchar en el idioma pedido. Devuelve una función para terminar («Listo»). */
export function startDictation(locale: string, callbacks: DictationCallbacks): () => void {
  const Found = recognitionConstructor()
  if (!Found) { callbacks.onError('unsupported'); callbacks.onEnd(); return () => undefined }
  const Constructor: RecognitionConstructor = Found
  let wanted = true, ended = false, gotSomething = false, emptyRestarts = 0
  let current: Recognition | null = null
  let lastActivity = Date.now()
  const silenceTimer = setInterval(() => { if (Date.now() - lastActivity > SILENCE_MS) stop() }, 1000)

  function finish() {
    if (ended) return
    ended = true; wanted = false
    clearInterval(silenceTimer)
    callbacks.onInterim('')
    callbacks.onEnd()
  }

  function listen() {
    const recognition = new Constructor()
    current = recognition
    recognition.lang = locale
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1
    let segmentHeard = false, pendingInterim = ''
    recognition.onspeechstart = () => { lastActivity = Date.now() }
    recognition.onresult = (event) => {
      lastActivity = Date.now()
      let interim = ''
      for (let index = event.resultIndex; index < event.results.length; index++) {
        const result = event.results[index]
        const transcript = result[0]?.transcript ?? ''
        if (result.isFinal) { if (transcript.trim()) { callbacks.onFinal(transcript); segmentHeard = true; gotSomething = true } pendingInterim = '' }
        else interim += transcript
      }
      if (interim) pendingInterim = interim
      callbacks.onInterim(interim)
    }
    recognition.onerror = (event) => {
      const error = classifyError(event.error)
      if (event.error === 'aborted') return
      // El silencio entre frases no es un error si ya se dictó algo: se sigue escuchando.
      if (error === 'no-speech' && (gotSomething || emptyRestarts < MAX_EMPTY_RESTARTS)) return
      wanted = false
      callbacks.onError(error)
    }
    recognition.onend = () => {
      // Algunos Chrome terminan el tramo sin marcar como final lo último que escucharon: no se pierde.
      if (!segmentHeard && pendingInterim.trim()) { callbacks.onFinal(pendingInterim); segmentHeard = true; gotSomething = true }
      if (current !== recognition) return
      emptyRestarts = segmentHeard ? 0 : emptyRestarts + 1
      if (wanted && emptyRestarts <= MAX_EMPTY_RESTARTS) {
        try { listen(); return } catch { /* no se pudo reiniciar */ }
      }
      if (wanted && !gotSomething) callbacks.onError('no-speech')
      finish()
    }
    try { recognition.start() } catch { callbacks.onError('unknown'); finish() }
  }

  function stop() {
    if (!wanted) return
    wanted = false
    // stop() deja que el navegador entregue lo último que escuchó; onend cierra todo.
    try { current?.stop() } catch { finish() }
    // Red de seguridad por si el navegador nunca avisa que terminó.
    setTimeout(finish, 3000)
  }

  listen()
  return stop
}

/** Nombre del idioma para los textos del dictado («Dictar en italiano»). */
export const dictationLanguageName: Readonly<Record<string, string>> = { 'es-AR': 'español', it: 'italiano', en: 'inglés', de: 'alemán', 'pt-BR': 'portugués', fr: 'francés' }
