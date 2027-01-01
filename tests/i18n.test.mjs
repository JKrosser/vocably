import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setLessonTexts, t } from '../src/i18n/dom.ts'
import { learningCourses } from '../src/features/learning/content/catalog.ts'
import { ROWS_A } from '../src/i18n/dict-a.ts'
import { ROWS_B } from '../src/i18n/dict-b.ts'
import { ROWS_C } from '../src/i18n/dict-c.ts'
import { ROWS_D } from '../src/i18n/dict-d.ts'
import { ROWS_E } from '../src/i18n/dict-e.ts'

const rows = [ROWS_A, ROWS_B, ROWS_C, ROWS_D, ROWS_E].join('\n').split('\n').filter((line) => line.trim())

test('cada fila del diccionario tiene los seis idiomas completos', () => {
  for (const row of rows) {
    const cells = row.split(' || ')
    assert.equal(cells.length, 6, row.slice(0, 50))
    for (const cell of cells) assert.ok(cell.trim().length > 0, row.slice(0, 50))
  }
  assert.ok(rows.length > 350)
})
test('no hay textos en español repetidos con traducciones distintas', () => {
  const seen = new Map()
  for (const row of rows) { const [es] = row.split(' || '); assert.ok(!seen.has(es.trim()), es); seen.set(es.trim(), row) }
})
test('traduce textos fijos, variables, mayúsculas y conserva los espacios', () => {
  assert.equal(t('Traductor', 'en'), 'Translator')
  assert.equal(t('Traductor', 'es'), 'Traductor')
  assert.equal(t('3 lecciones completadas', 'de'), '3 Lektionen abgeschlossen')
  assert.equal(t('Configurar Italiano y su variante', 'en'), 'Set up Italian and its variant')
  assert.equal(t('PALABRAS · ESPAÑOL RIOPLATENSE', 'it'), 'PAROLE · SPAGNOLO RIOPLATENSE')
  assert.equal(t('Guardadas · ', 'pt'), 'Salvas · ')
  assert.equal(t('12 objetivos · 6 actividades', 'de'), '12 Ziele · 6 Übungen')
  assert.equal(t('Significado en alemán:', 'en'), 'Meaning in German:')
  assert.equal(t('En español rioplatense:', 'pt'), 'Em espanhol rioplatense:')
  assert.equal(t(' Cerrar ', 'pt'), ' Fechar ')
  assert.equal(t('Traductor', 'fr'), 'Traducteur')
  assert.equal(t('3 lecciones completadas', 'fr'), '3 leçons terminées')
  assert.equal(t('PALABRAS · ESPAÑOL RIOPLATENSE', 'fr'), 'MOTS · ESPAGNOL RIOPLATENSE')
  assert.equal(t('una frase cualquiera del usuario', 'en'), 'una frase cualquiera del usuario')
})

test('las lecciones se ven enteras en los otros cinco idiomas', () => {
  // Fuera de las citas («…») no puede quedar español: el texto cambia o es solo una cita.
  const onlyQuotes = (text) => !/[a-záéíóúñ]{2}/i.test(text.replace(/«[^»]*»/g, ''))
  for (const lang of ['en', 'de', 'it', 'pt', 'fr']) {
    const file = JSON.parse(readFileSync(new URL(`../src/i18n/lessons/${lang}.json`, import.meta.url), 'utf8'))
    setLessonTexts(lang, file)
    for (const course of learningCourses) {
      if (course.languageId.startsWith('en') && lang === 'en') continue
      const texts = [course.title, course.description]
      for (const lesson of course.lessons) {
        texts.push(lesson.unitTitle, lesson.title, ...lesson.objectives, lesson.introduction, lesson.explanation)
        for (const example of lesson.examples) texts.push(example.note)
        for (const exercise of lesson.exercises) texts.push(exercise.prompt, exercise.explanation)
      }
      for (const text of texts) {
        if (!text || onlyQuotes(text)) continue
        const known = Object.hasOwn(file, text) || t(text, lang) !== text
        assert.ok(known, `${lang} · ${course.languageId} ${course.level}: ${text.slice(0, 80)}`)
        assert.equal(t(text, lang).split('___').length, text.split('___').length, `huecos: ${text.slice(0, 80)}`)
      }
    }
  }
})
