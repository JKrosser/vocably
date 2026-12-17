/**
 * Dictado de alta calidad: graba el audio con el micrófono y lo transcribe Whisper en el mini servidor.
 * El audio se pasa a WAV de 16 kHz mono antes de mandarlo (lo que Whisper espera, y pesa poco: ~32 KB por segundo).
 */
import type { DictationError } from './speech.ts'

/** Tope de una grabación: a los dos minutos se corta sola. */
export const MAX_RECORDING_MS = 120_000

export type Recording = {
  /** Termina y devuelve el audio grabado. */
  stop: () => Promise<Blob>
  /** Corta sin devolver nada. */
  cancel: () => void
  /** Volumen actual entre 0 y 1, para la barrita de «Grabando…». */
  level: () => number
}

export function canRecord(): boolean {
  return typeof MediaRecorder !== 'undefined' && Boolean(globalThis.navigator?.mediaDevices?.getUserMedia)
}

/** Traduce los errores del micrófono a los del dictado. */
export function microphoneError(error: unknown): DictationError {
  const name = (error as { name?: string } | null)?.name
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'not-allowed'
  if (name === 'NotFoundError' || name === 'NotReadableError' || name === 'OverconstrainedError') return 'audio-capture'
  return 'unknown'
}

export async function startRecording(): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } })
  const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((candidate) => MediaRecorder.isTypeSupported?.(candidate))
  const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined)
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data) }

  // Medidor de volumen: solo para mostrar que el micrófono está escuchando.
  let audioContext: AudioContext | undefined, analyser: AnalyserNode | undefined
  try {
    audioContext = new AudioContext()
    analyser = audioContext.createAnalyser(); analyser.fftSize = 512
    audioContext.createMediaStreamSource(stream).connect(analyser)
  } catch { /* sin medidor */ }
  const samples = new Uint8Array(analyser?.fftSize ?? 0)

  const release = () => { stream.getTracks().forEach((track) => track.stop()); void audioContext?.close().catch(() => undefined) }
  recorder.start(1000)

  return {
    stop: () => new Promise<Blob>((resolve) => {
      if (recorder.state === 'inactive') { release(); resolve(new Blob(chunks, { type: recorder.mimeType })); return }
      recorder.onstop = () => { release(); resolve(new Blob(chunks, { type: recorder.mimeType })) }
      recorder.stop()
    }),
    cancel: () => { try { recorder.stop() } catch { /* ya estaba cortada */ } release() },
    level: () => {
      if (!analyser) return 0
      analyser.getByteTimeDomainData(samples)
      let peak = 0
      for (const value of samples) peak = Math.max(peak, Math.abs(value - 128))
      return Math.min(1, peak / 64)
    },
  }
}

/** Codifica muestras mono (entre -1 y 1) como WAV PCM de 16 bits. */
export function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)
  const text = (offset: number, value: string) => { for (let index = 0; index < value.length; index++) view.setUint8(offset + index, value.charCodeAt(index)) }
  text(0, 'RIFF'); view.setUint32(4, 36 + samples.length * 2, true); text(8, 'WAVE')
  text(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
  text(36, 'data'); view.setUint32(40, samples.length * 2, true)
  for (let index = 0; index < samples.length; index++) {
    const value = Math.max(-1, Math.min(1, samples[index]!))
    view.setInt16(44 + index * 2, value < 0 ? value * 0x8000 : value * 0x7fff, true)
  }
  return buffer
}

/** Pasa la grabación (webm/opus en Chrome) a WAV de 16 kHz mono. */
export async function toWav(blob: Blob): Promise<ArrayBuffer> {
  const RATE = 16000
  const decoder = new AudioContext()
  try {
    const decoded = await decoder.decodeAudioData(await blob.arrayBuffer())
    const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(decoded.duration * RATE)), RATE)
    const source = offline.createBufferSource()
    source.buffer = decoded; source.connect(offline.destination); source.start()
    const rendered = await offline.startRendering()
    return encodeWav(rendered.getChannelData(0), RATE)
  } finally {
    void decoder.close().catch(() => undefined)
  }
}

/** Código de idioma que entiende Whisper a partir de la variante («it-IT» → «it»). */
export const whisperLanguage = (locale: string) => locale.slice(0, 2).toLowerCase()

export type TranscribeResult = { status: 'ready'; text: string } | { status: 'error'; error: DictationError | 'server-off' }

/** Manda el WAV al mini servidor y devuelve el texto. 'server-off': el servidor todavía no tiene la transcripción. */
export async function transcribeWav(proxyUrl: string, wav: ArrayBuffer, locale: string, signal?: AbortSignal): Promise<TranscribeResult> {
  let response: Response
  try {
    response = await fetch(new URL(`transcribe?lang=${whisperLanguage(locale)}`, proxyUrl.endsWith('/') ? proxyUrl : proxyUrl + '/'), { method: 'POST', headers: { 'content-type': 'audio/wav' }, body: wav, signal })
  } catch (error) {
    if ((error as { name?: string } | null)?.name === 'AbortError') throw error
    return { status: 'error', error: 'network' }
  }
  const body = await response.json().catch(() => null) as { text?: unknown; error?: { code?: string } } | null
  if (response.ok && typeof body?.text === 'string') return body.text.trim() ? { status: 'ready', text: body.text.trim() } : { status: 'error', error: 'no-speech' }
  const code = body?.error?.code
  // Un servidor viejo (sin /transcribe) contesta «Pedido inválido» al audio, o falta Workers AI.
  if (code === 'not_configured' || (response.status === 400 && code === 'bad_request')) return { status: 'error', error: 'server-off' }
  if (code === 'no_speech') return { status: 'error', error: 'no-speech' }
  if (code === 'too_long') return { status: 'error', error: 'too-long' }
  if (code === 'rate_limited') return { status: 'error', error: 'rate-limited' }
  return { status: 'error', error: 'transcription' }
}
