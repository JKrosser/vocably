import test from 'node:test'
import assert from 'node:assert/strict'
import { installNativeSpeech } from '../src/lib/nativeSpeech.ts'

test('sin la voz nativa (web normal) no toca nada', () => {
  const win = {}
  assert.equal(installNativeSpeech(win, undefined), false)
  assert.equal('speechSynthesis' in win, false)
})

test('en la app Android habla con la voz nativa y avisa al terminar', () => {
  const calls = []
  let emit
  const win = {}
  const native = { speak: (...args) => calls.push(['speak', ...args]), cancel: () => calls.push(['cancel']), onEvent: fn => { emit = fn } }
  assert.equal(installNativeSpeech(win, native), true)
  const u = new win.SpeechSynthesisUtterance('der Baum')
  u.lang = 'de-DE'; u.rate = 0.85
  let ended = false
  u.onend = () => { ended = true }
  win.speechSynthesis.speak(u)
  assert.deepEqual(calls[0], ['speak', '1', 'der Baum', 'de-DE', 0.85])
  assert.equal(win.speechSynthesis.speaking, true)
  emit('1', 'end')
  assert.equal(ended, true)
  assert.equal(win.speechSynthesis.speaking, false)
})

test('cancel corta y dispara onend de lo pendiente', () => {
  let emit
  const win = {}
  installNativeSpeech(win, { speak() {}, cancel() {}, onEvent: fn => { emit = fn } })
  const u = new win.SpeechSynthesisUtterance('hola')
  let ended = 0
  u.onend = () => { ended++ }
  win.speechSynthesis.speak(u)
  win.speechSynthesis.cancel()
  emit('1', 'end')
  assert.equal(ended, 1)
})
