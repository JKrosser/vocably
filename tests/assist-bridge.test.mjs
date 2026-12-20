import test from 'node:test'
import assert from 'node:assert/strict'
import { assistBridge } from '../src/features/assist/assistBridge.ts'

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
