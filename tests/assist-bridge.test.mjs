import test from 'node:test'
import assert from 'node:assert/strict'
import { assistBridge, sendLanguage } from '../src/features/assist/assistBridge.ts'

test('sin la app Android, o con un APK viejo, no hay botón flotante que ofrecer', () => {
  assert.equal(assistBridge({}), undefined)
  assert.equal(assistBridge({ VocablyMini: { } }), undefined)
  assert.equal(assistBridge({ VocablyMini: { assistEnabled: () => true } }), undefined)
})
test('lee el estado y abre los ajustes; un error del lado nativo no rompe la pantalla', () => {
  const opened = []
  const bridge = assistBridge({ VocablyMini: { assistEnabled: () => true, openAssistSettings: () => opened.push('acc'), openAppSettings: () => opened.push('app') } })
  assert.equal(bridge.enabled(), true)
  bridge.openSettings(); bridge.openAppSettings()
  assert.deepEqual(opened, ['acc', 'app'])
  const broken = assistBridge({ VocablyMini: { assistEnabled: () => { throw new Error('x') }, openAssistSettings: () => { throw new Error('x') } } })
  assert.equal(broken.enabled(), false)
  broken.openSettings(); broken.openAppSettings()
})
test('le manda el idioma base a la app Android, salvo que no esté elegido o el APK sea viejo', () => {
  const sent = []
  const host = { VocablyMini: { setLanguage: (tag) => sent.push(tag) } }
  sendLanguage(host, 'pt-BR')
  sendLanguage(host, null)
  sendLanguage({ VocablyMini: {} }, 'de')
  sendLanguage({}, 'de')
  sendLanguage({ VocablyMini: { setLanguage: () => { throw new Error('x') } } }, 'de')
  assert.deepEqual(sent, ['pt-BR'])
})
