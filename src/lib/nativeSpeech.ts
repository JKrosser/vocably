// Dentro de la app Android (Capacitor) el WebView no trae speechSynthesis: los parlantes quedarían mudos.
// La app trae el plugin nativo VocablySpeech (android/.../VocablySpeechPlugin.java) con la voz de Android,
// y acá armamos un speechSynthesis mínimo encima. En la web normal no hace nada.
import { Capacitor, registerPlugin } from '@capacitor/core'

export type NativeSpeech = {
  speak(id: string, text: string, lang: string, rate: number): void
  cancel(): void
  onEvent(fn: (id: string, type: string) => void): void
}

type SpeechPlugin = {
  speak(options: { id: string; text: string; lang: string; rate: number }): Promise<void>
  cancel(): Promise<void>
  addListener(event: 'speech', fn: (data: { id: string; type: string }) => void): Promise<unknown>
}

function capacitorSpeech(): NativeSpeech | undefined {
  if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('VocablySpeech')) return undefined
  const plugin = registerPlugin<SpeechPlugin>('VocablySpeech')
  return {
    speak: (id, text, lang, rate) => { void plugin.speak({ id, text, lang, rate }).catch(() => undefined) },
    cancel: () => { void plugin.cancel().catch(() => undefined) },
    onEvent: fn => { void plugin.addListener('speech', data => fn(data.id, data.type)) },
  }
}

type Handler = ((event: { type: string }) => void) | null

class NativeUtterance {
  text: string
  lang = ''
  rate = 1
  pitch = 1
  volume = 1
  voice: unknown = null
  onstart: Handler = null
  onend: Handler = null
  onerror: Handler = null
  constructor(text = '') { this.text = text }
  addEventListener(type: 'start' | 'end' | 'error', fn: Handler) {
    if (type === 'start') this.onstart = fn
    if (type === 'end') this.onend = fn
    if (type === 'error') this.onerror = fn
  }
  removeEventListener() { /* no hace falta */ }
}

export function installNativeSpeech(win: Window = window, native: NativeSpeech | undefined = capacitorSpeech()): boolean {
  if (!native) return false

  const pending = new Map<string, NativeUtterance>()
  let counter = 0

  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    onvoiceschanged: null,
    speak(utterance: NativeUtterance) {
      const id = String(++counter)
      pending.set(id, utterance)
      synth.speaking = true
      native.speak(id, utterance.text ?? '', utterance.lang || (typeof document !== 'undefined' && document.documentElement.lang) || 'es-AR', utterance.rate || 1)
    },
    cancel() {
      native.cancel()
      for (const [id, utterance] of pending) { pending.delete(id); utterance.onend?.({ type: 'end' }) }
      synth.speaking = false
    },
    pause() { /* no soportado */ },
    resume() { /* no soportado */ },
    getVoices() { return [] },
    addEventListener() { /* no hace falta */ },
    removeEventListener() { /* no hace falta */ },
  }

  // El plugin avisa cuando arranca, termina o falla cada frase.
  native.onEvent((id, type) => {
    const utterance = pending.get(id)
    if (!utterance) return
    if (type === 'start') { utterance.onstart?.({ type }); return }
    pending.delete(id)
    if (pending.size === 0) synth.speaking = false
    if (type === 'end') utterance.onend?.({ type })
    else utterance.onerror?.({ type: 'error' })
  })

  Object.defineProperty(win, 'speechSynthesis', { value: synth, configurable: true })
  Object.defineProperty(win, 'SpeechSynthesisUtterance', { value: NativeUtterance, configurable: true, writable: true })
  return true
}
