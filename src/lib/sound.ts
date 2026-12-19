/**
 * Soniditos de la interfaz, hechos con Web Audio (sin archivos ni dependencias).
 * Son cortos y bajitos: un «tic» al tocar, un «pop» al elegir, dos notas al acertar y una nota grave y suave al errar.
 * Se pueden silenciar; la elección queda guardada en este dispositivo.
 */

import { useEffect, useState } from 'react'

export type UiSound = 'tap' | 'select' | 'correct' | 'wrong'

const MUTE_KEY = 'vocably.sounds'
const listeners = new Set<(muted: boolean) => void>()

let muted = (() => { try { return globalThis.localStorage?.getItem(MUTE_KEY) === 'off' } catch { return false } })()
let context: AudioContext | null = null
let master: GainNode | null = null
let lastPlayed = 0
let lastResult = 0

export function soundsMuted(): boolean { return muted }

export function setSoundsMuted(next: boolean) {
  muted = next
  try { localStorage.setItem(MUTE_KEY, next ? 'off' : 'on') } catch { /* sin almacenamiento: vale para esta sesión */ }
  listeners.forEach((listener) => listener(next))
  if (!next) playSound('select')
}

export function onSoundsMutedChange(listener: (muted: boolean) => void): () => void {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** true cuando los sonidos están silenciados; se actualiza si se cambian desde cualquier botón. */
export function useSoundsMuted(): boolean {
  const [value, setValue] = useState(muted)
  useEffect(() => onSoundsMutedChange(setValue), [])
  return value
}

function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    if (!context) {
      context = new Ctor()
      master = context.createGain()
      master.gain.value = 0.6
      master.connect(context.destination)
    }
    if (context.state === 'suspended') void context.resume()
    return { ctx: context, out: master! }
  } catch { return null }
}

/** Una nota con ataque corto y caída exponencial, para que nunca haga «clic» al cortar. */
function note(ctx: AudioContext, out: AudioNode, { at, from, to, length, peak, type = 'sine' }: { at: number; from: number; to?: number; length: number; peak: number; type?: OscillatorType }) {
  const oscillator = ctx.createOscillator(), gain = ctx.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(from, at)
  if (to) oscillator.frequency.exponentialRampToValueAtTime(to, at + length)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  oscillator.connect(gain); gain.connect(out)
  oscillator.start(at); oscillator.stop(at + length + 0.02)
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
}

export function playSound(kind: UiSound) {
  if (muted) return
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const result = kind === 'correct' || kind === 'wrong'
  // Un toque que trae un acierto o un error suena solo con el resultado, y un toque doble (label + input) suena una vez.
  if (!result && (now - lastResult < 150 || now - lastPlayed < 45)) return
  if (result && now - lastResult < 150) return
  const engine = audio()
  if (!engine) return
  const { ctx, out } = engine
  const t = ctx.currentTime + 0.005
  lastPlayed = now
  if (result) lastResult = now
  switch (kind) {
    case 'tap': note(ctx, out, { at: t, from: 1150, to: 700, length: 0.045, peak: 0.05, type: 'triangle' }); break
    case 'select': note(ctx, out, { at: t, from: 520, to: 860, length: 0.08, peak: 0.06 }); break
    case 'correct':
      note(ctx, out, { at: t, from: 660, length: 0.12, peak: 0.07 })
      note(ctx, out, { at: t + 0.085, from: 990, length: 0.2, peak: 0.065 })
      break
    case 'wrong': note(ctx, out, { at: t, from: 300, to: 210, length: 0.2, peak: 0.07, type: 'triangle' }); break
  }
}

const SELECT_TARGETS = 'input[type=radio], input[type=checkbox], label, select, [role=tab], [role=option], [role=switch], [aria-pressed]'
const TAP_TARGETS = 'button, [role=button], a[href], summary'
const CORRECT_FEEDBACK = '.feedback-correct, .game-feedback-correct, .topic-feedback.is-ok'
const WRONG_FEEDBACK = '.feedback-incorrect, .game-feedback-incorrect, .topic-feedback.is-bad'

function resultIn(node: Element): UiSound | null {
  if (node.matches(CORRECT_FEEDBACK) || node.querySelector(CORRECT_FEEDBACK)) return 'correct'
  if (node.matches(WRONG_FEEDBACK) || node.querySelector(WRONG_FEEDBACK)) return 'wrong'
  return null
}

/** Qué resultado mostraba el elemento con su clase anterior: un cambio de clase cualquiera no repite el sonido. */
function resultOfClass(tag: string, className: string | null): UiSound | null {
  if (!className) return null
  const probe = document.createElement(tag)
  probe.className = className
  return probe.matches(CORRECT_FEEDBACK) ? 'correct' : probe.matches(WRONG_FEEDBACK) ? 'wrong' : null
}

/**
 * Escucha toda la app desde un solo lugar: los toques en botones y opciones, y los carteles de acierto o error
 * que aparecen al responder. Así cada pantalla no tiene que llamar a nada.
 */
export function startUiSounds() {
  if (typeof document === 'undefined') return
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null
    if (!target || muted || target.closest('[data-no-sound]')) return
    const kind: UiSound | null = target.closest(SELECT_TARGETS) ? 'select' : target.closest(TAP_TARGETS) ? 'tap' : null
    if (!kind) return
    audio() // iOS solo deja arrancar el audio dentro del toque mismo.
    // Se espera un instante: si el toque trae un acierto o un error, suena solo el resultado.
    window.setTimeout(() => playSound(kind), 0)
  }, true)
  const observer = new MutationObserver((mutations) => {
    let found: UiSound | null = null
    for (const mutation of mutations) {
      if (mutation.type === 'attributes' && mutation.target instanceof Element) {
        const now = resultOfClass(mutation.target.tagName, mutation.target.getAttribute('class'))
        if (now && now !== resultOfClass(mutation.target.tagName, mutation.oldValue)) found ??= now
      }
      mutation.addedNodes.forEach((node) => { if (node instanceof Element) found ??= resultIn(node) })
      if (found) break
    }
    if (found) playSound(found)
  })
  const root = document.getElementById('root') ?? document.body
  observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true })
}
