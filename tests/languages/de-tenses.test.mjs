import test from 'node:test'
import assert from 'node:assert/strict'
import { conjugateGerman, germanParticiple, germanTenses } from '../../src/features/languages/germanTenses.ts'
import { availableVerbs } from '../../src/features/languages/conjugation.ts'

test('every German verb has six forms in every tense', () => {
  for (const verb of availableVerbs('de')) for (const tense of germanTenses) {
    const forms = conjugateGerman(verb, tense.id)
    assert.equal(forms?.length, 6, verb + ' ' + tense.id)
  }
})

test('German participles, auxiliaries and strong forms', () => {
  assert.equal(germanParticiple('arbeiten'), 'gearbeitet')
  assert.equal(germanParticiple('bezahlen'), 'bezahlt')
  assert.equal(germanParticiple('studieren'), 'studiert')
  assert.equal(conjugateGerman('gehen', 'perfekt')[0], 'bin gegangen')
  assert.equal(conjugateGerman('essen', 'perfekt')[2], 'hat gegessen')
  assert.equal(conjugateGerman('finden', 'praeteritum')[1], 'fandest')
  assert.equal(conjugateGerman('sein', 'konjunktiv2')[1], 'wärst')
  assert.equal(conjugateGerman('machen', 'konjunktiv2')[3], 'würden machen')
  assert.equal(conjugateGerman('fahren', 'plusquamperfekt')[3], 'waren gefahren')
  assert.equal(conjugateGerman('lernen', 'futur1')[1], 'wirst lernen')
})
