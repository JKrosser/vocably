import { PlacementTest } from './PlacementTest.tsx'
import { useUndoToast } from '../../components/UndoToast'
import { SortableWords } from '../../components/SortableWords'
import { confirmLeave } from '../../app/confirm.ts'
import { useState } from 'react'
import type { LanguageWorkspace, LearningSession, LearningModule, LanguageId, RegionalVariantId, StudyLevel } from '../languages/types.ts'
import { getLanguageProfile } from '../languages/catalog.ts'
import { getLanguageEngine } from '../languages/engines/registry.ts'
import { displayLanguageName } from '../languages/storage.ts'
import { studyLevels } from '../languages/storage.ts'
import { getLearningCourse } from './content/catalog.ts'
import type { LearningExercise, LearningLesson } from './content/types.ts'
import { evaluateExercise, serializeOrderResponse } from './assessment.ts'
import { advanceSession, incorrectExerciseIds, latestAnswer, recordExerciseAnswer, saveExerciseDraft, startOrResumeSession } from './progress.ts'

type SaveStatus = 'saving' | 'saved' | 'error'
type Props = {
  workspace: LanguageWorkspace
  workspaces: LanguageWorkspace[]
  saveStatus: SaveStatus
  onAddModule: (module: LearningModule) => void
  onSelectLanguage: (id: LanguageId) => void
  onSelectVariant: (languageId: LanguageId, variantId: RegionalVariantId) => void
  onSelectLevel: (languageId: LanguageId, level: StudyLevel) => void
  onSaveSession: (session: LearningSession) => void
  onDeleteSession: (languageId: LanguageId, sessionId: string) => void
  onNavigate: (view: 'dashboard' | 'learning' | 'translator' | 'corrector' | 'library') => void
}

const nextSessionId = () => crypto.randomUUID()
const now = () => new Date().toISOString()

export function LearningView({ workspace, workspaces, saveStatus, onAddModule, onSelectLanguage, onSelectVariant, onSelectLevel, onSaveSession, onDeleteSession, onNavigate }: Props) {
  const undo = useUndoToast()
  const course = getLearningCourse(workspace.id, workspace.variantId, workspace.studyLevel)
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null)
  // Al entrar se retoma la última lección a medias; después manda lo que elija la persona (incluido «Salir»).
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(() => [...workspace.learningSessions].reverse().find((item) => item.status === 'in-progress')?.id ?? null)
  const [busy, setBusy] = useState(false)
  const [assessmentError, setAssessmentError] = useState('')
  const [moduleTitle, setModuleTitle] = useState('')
  const profile = getLanguageProfile(workspace.id)
  const session = workspace.learningSessions.find((item) => item.id === selectedSessionId)
  const lesson = course?.lessons.find((item) => item.id === session?.lessonId)
  const previewLesson = course?.lessons.find((item) => item.id === previewLessonId)
  const selectedExerciseId = session?.exerciseIds[session.currentExerciseIndex]
  const exercise = lesson?.exercises.find((item) => item.id === selectedExerciseId)
  const savedAnswer = session && exercise ? latestAnswer(session, exercise.id) : undefined
  const orderedItems = (() => {
    const shown = savedAnswer?.response || session?.draftResponse
    if (!exercise || exercise.type !== 'order' || !shown) return exercise?.type === 'order' ? [...exercise.items] : []
    return shown.split('\u001f')
  })()

  function updateDraft(value: string) {
    if (!session || session.status !== 'in-progress' || savedAnswer) return
    onSaveSession(saveExerciseDraft(session, value, now()))
  }

  function startLesson(targetLesson: LearningLesson, mode: 'full' | 'review' = 'full', exerciseIds?: readonly string[]) {
    const next = startOrResumeSession(workspace.learningSessions, {
      sessionId: nextSessionId(), courseId: course!.id, lessonId: targetLesson.id,
      languageId: workspace.id, variantId: workspace.variantId, level: workspace.studyLevel,
      exerciseIds: exerciseIds ?? targetLesson.exercises.map((item) => item.id), mode, now: now(),
    })
    onSaveSession(next)
    setPreviewLessonId(null)
    setSelectedSessionId(next.id)
    setAssessmentError('')
  }

  async function submitAnswer(targetExercise: LearningExercise) {
    if (!session || savedAnswer || busy) return
    const response = session.draftResponse ?? ''
    if (!response.trim()) return
    setBusy(true)
    setAssessmentError('')
    try {
      const analyzeWritten = async (text: string) => {
        const result = await getLanguageEngine('es-AR').analyze({ text, variantId: 'es-AR' })
        return result.status === 'ready' ? result.value.annotations : []
      }
      const evaluation = await evaluateExercise(targetExercise, response, analyzeWritten)
      const answer = { id: crypto.randomUUID(), exerciseId: targetExercise.id, response, ...evaluation, answeredAt: now() }
      onSaveSession(recordExerciseAnswer(session, answer, now()))
    } catch {
      setAssessmentError('No se pudo consultar el motor para evaluar esta respuesta. Sigue guardada como borrador; podés intentarlo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  function nextExercise() {
    if (!session || !lesson) return
    onSaveSession(advanceSession(session, lesson.exercises, now()))
  }

  function beginReview() {
    if (!lesson || !session) return
    const incorrect = incorrectExerciseIds(session)
    if (incorrect.length) startLesson(lesson, 'review', incorrect)
  }

  const latestCompleted = [...workspace.learningSessions].reverse().find((item) => item.status === 'completed' && item.mode === 'full')
  const completionRate = latestCompleted && latestCompleted.evaluableScore
    ? Math.round((latestCompleted.earnedScore ?? 0) / latestCompleted.evaluableScore * 100)
    : undefined

  if (session?.status === 'completed' && lesson) {
    const errors = incorrectExerciseIds(session)
    return <div className="content-view learning-flow">
      <section className="feature-banner learning-banner"><div><div className="eyebrow">RESULTADO · {session.mode === 'review' ? 'REPASO' : session.level}</div><h2>Lección<br /><span>completada.</span></h2><p>{lesson.title}</p></div><div className="banner-symbol" aria-hidden="true">✓<span>✳</span></div></section>
      <section className="learning-result-card" aria-labelledby="learning-result-title">
        <div className="result-summary"><div><span className="field-caption">PUNTAJE EVALUABLE</span><strong id="learning-result-title">{session.earnedScore ?? 0} / {session.evaluableScore ?? 0}</strong><p>{session.unresolvedCount ? `${session.unresolvedCount} respuesta${session.unresolvedCount === 1 ? '' : 's'} quedó${session.unresolvedCount === 1 ? '' : 'aron'} sin clasificación concluyente.` : 'Todas las respuestas tuvieron un criterio evaluable.'}</p></div>{completionRate !== undefined && <div className="progress-ring" aria-label={`${completionRate} por ciento de respuestas evaluables correctas`}>{completionRate}%</div>}</div>
        <div className="learning-answer-review"><h3>Revisión de respuestas</h3>{session.exerciseIds.map((id) => {
          const item = lesson.exercises.find((candidate) => candidate.id === id)!
          const answer = latestAnswer(session, id)
          return <article key={id} className={`answer-review answer-${answer?.status ?? 'not-evaluable'}`}><div><strong>{item.prompt}</strong><p>Tu respuesta: {answer?.response || 'Sin respuesta registrada'}</p></div><span>{answer?.status === 'correct' ? 'Correcta' : answer?.status === 'incorrect' ? 'Incorrecta' : answer?.status === 'ambiguous' ? 'Ambigua' : 'No evaluable'}</span><p>{answer?.feedback ?? 'No se registró una evaluación para esta actividad.'}</p></article>
        })}</div>
        <div className="learning-actions"><button className="button button-quiet" onClick={() => { setSelectedSessionId(null); setPreviewLessonId(null) }}>Volver al curso</button>{session.mode === 'full' && errors.length > 0 && <button className="button button-quiet" onClick={beginReview}>Repetir respuestas incorrectas ({errors.length})</button>}<button className="button button-primary" onClick={() => onNavigate('dashboard')}>Ver mi progreso <span>→</span></button></div>
      </section>
    {undo.toast}
    </div>
  }

  if (session?.status === 'in-progress' && lesson && exercise) {
    const exercisePosition = session.currentExerciseIndex + 1
    return <div className="content-view learning-flow">
      <div className="lesson-topline"><div><span className="eyebrow">{session.mode === 'review' ? 'REPASO DE ERRORES' : lesson.unitTitle.toUpperCase()}</span><h2>{lesson.title}</h2></div><div className="lesson-topline-actions"><button className="button button-quiet" onClick={() => { const removed = session; onDeleteSession(workspace.id, removed.id); setSelectedSessionId(null); setPreviewLessonId(lesson.id); undo.offer('Lección reiniciada', () => { onSaveSession(removed); setPreviewLessonId(null); setSelectedSessionId(removed.id) }) }}>↺ Reiniciar lección</button><button className="button button-quiet" onClick={() => { if (confirmLeave('La lección está incompleta. El progreso guardado se conservará para retomarla. ¿Querés volver al curso?')) { setSelectedSessionId(null); setPreviewLessonId(null) } }}>Salir de la lección</button></div></div>
      <div className="lesson-progress" aria-label={`Actividad ${exercisePosition} de ${session.exerciseIds.length}`}><div><span>Actividad {exercisePosition} de {session.exerciseIds.length}</span><span>{Math.round((exercisePosition - (savedAnswer ? 0 : 1)) / session.exerciseIds.length * 100)}% recorrido</span></div><progress value={exercisePosition - (savedAnswer ? 0 : 1)} max={session.exerciseIds.length} /></div>
      <section className="exercise-card" aria-labelledby="exercise-prompt">
        <div className="exercise-kicker">{exercise.type === 'choice' ? 'RECONOCER' : exercise.type === 'fill' ? 'COMPLETAR' : exercise.type === 'order' ? 'ORDENAR' : 'PRODUCIR'}</div>
        <h3 id="exercise-prompt">{exercise.prompt}</h3>
        {exercise.type === 'choice' && <fieldset className="choice-options" disabled={Boolean(savedAnswer)}><legend className="sr-only">Elegí una respuesta</legend>{exercise.options.map((option) => <label className={'choice-option' + (savedAnswer ? (option.id === exercise.correctOptionId ? ' is-correct' : savedAnswer.response === option.id ? ' is-wrong' : '') : '')} key={option.id}><input type="radio" name={exercise.id} value={option.id} checked={(savedAnswer?.response ?? session.draftResponse) === option.id} onChange={() => updateDraft(option.id)} /><span>{option.label}</span>{savedAnswer && (option.id === exercise.correctOptionId ? <em>✓ Correcta</em> : savedAnswer.response === option.id ? <em>✕ Tu respuesta</em> : null)}</label>)}</fieldset>}
        {exercise.type === 'fill' && <label className="exercise-input-label"><span>Tu respuesta</span><input className="exercise-text-input" value={savedAnswer?.response ?? session.draftResponse ?? ''} onChange={(event) => updateDraft(event.target.value)} disabled={Boolean(savedAnswer)} autoComplete="off" /></label>}
        {exercise.type === 'written' && <label className="exercise-input-label"><span>Tu respuesta</span><input className="exercise-text-input" value={savedAnswer?.response ?? session.draftResponse ?? ''} onChange={(event) => updateDraft(event.target.value)} disabled={Boolean(savedAnswer)} autoComplete="off" /><small>La evaluación es limitada a formas registradas por el motor es-AR.</small></label>}
        {exercise.type === 'order' && <>{!savedAnswer && <p className="sortable-hint">Mantené apretada una palabra y arrastrala a su lugar.</p>}<SortableWords label="Palabras para ordenar" items={orderedItems} disabled={Boolean(savedAnswer)} onChange={(changed) => updateDraft(serializeOrderResponse(changed))} /></>}
        {savedAnswer && <div className={`exercise-feedback feedback-${savedAnswer.status}`} role="status"><strong>{savedAnswer.status === 'correct' ? '¡Correcto!' : savedAnswer.status === 'incorrect' ? 'Todavía no' : savedAnswer.status === 'ambiguous' ? 'Respuesta ambigua' : 'No se puede evaluar con seguridad'}</strong><p>{savedAnswer.feedback}</p></div>}
        {assessmentError && <p className="form-error" role="alert">{assessmentError}</p>}
        <div className="learning-actions">{!savedAnswer ? <button className="button button-primary" disabled={!session.draftResponse?.trim() || busy || saveStatus === 'error'} onClick={() => void submitAnswer(exercise)}>{busy ? 'Evaluando…' : 'Comprobar respuesta'} <span>→</span></button> : <button className="button button-primary" onClick={nextExercise}>{exercisePosition === session.exerciseIds.length ? 'Ver resultado' : 'Siguiente'} <span>→</span></button>}</div>
      </section>
      {saveStatus === 'error' && <p className="form-error" role="alert">No se pudo guardar el progreso en este dispositivo. La respuesta no se considera guardada; libera espacio o comprueba los permisos e inténtalo de nuevo.</p>}
    {undo.toast}
    </div>
  }

  return <div className="content-view learning-flow">
    <section className="feature-banner learning-banner"><div><div className="eyebrow">APRENDIZAJE · SELECCIÓN DE CURSO</div><h2>Aprendé a tu<br /><span>propio ritmo.</span></h2><p>Elegí idioma, variante y nivel. Solo aparecen como disponibles los cursos con contenido revisado.</p></div><div className="banner-symbol" aria-hidden="true">▤<span>✳</span></div></section>
    <section className="section-block workspace-section course-selection" aria-labelledby="course-selection-title">
      <div className="section-heading"><div><div className="eyebrow">TU RECORRIDO</div><h2 id="course-selection-title">Configurá el curso</h2><p>La selección se guarda en el espacio de idioma.</p></div></div>
      <div className="course-select-grid"><label>Idioma<select value={workspace.id} onChange={(event) => onSelectLanguage(event.target.value as LanguageId)}>{workspaces.map((item) => <option key={item.id} value={item.id}>{displayLanguageName(item)}</option>)}</select></label><label>Variante regional<select value={workspace.variantId} onChange={(event) => onSelectVariant(workspace.id, event.target.value as RegionalVariantId)}>{profile.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.label} · {variant.locale}</option>)}</select></label><label>Nivel<select value={workspace.studyLevel} onChange={(event) => onSelectLevel(workspace.id, event.target.value as StudyLevel)}>{studyLevels.map((level) => <option key={level} value={level}>{level}</option>)}</select></label></div>
      <PlacementTest key={workspace.id} languageId={workspace.id} languageName={displayLanguageName(workspace)} currentLevel={workspace.studyLevel} onUseLevel={(level) => onSelectLevel(workspace.id, level)} />
      {!course ? <div className="course-unavailable" role="status"><span className="status-pill pending">Contenido en preparación</span><h3>{profile.name} · {workspace.variantId} · {workspace.studyLevel}</h3><p>Este idioma y nivel todavía no tienen un curso publicado. No hay lecciones ni ejercicios de muestra para completar.</p></div> : <div className="course-available"><div className="course-header"><div><span className="status-pill ready">Curso disponible</span><h3>{course.title}</h3><p>{course.description}</p></div>{latestCompleted && <div className="course-progress-chip"><strong>{completionRate ?? 0}%</strong><span>última lección completada</span></div>}</div>{course.unitIds.map((unitId) => <section className="unit-card" key={unitId}><div className="eyebrow">UNIDAD 01</div><h4>{course.lessons.find((item) => item.unitId === unitId)?.unitTitle}</h4>{course.lessons.filter((item) => item.unitId === unitId).map((item) => {
        const unfinished = workspace.learningSessions.find((saved) => saved.lessonId === item.id && saved.status === 'in-progress')
        const done = [...workspace.learningSessions].reverse().find((saved) => saved.lessonId === item.id && saved.status === 'completed' && saved.mode === 'full')
        return <article className="lesson-list-item" key={item.id}><div><span className="lesson-number">{done ? '✓' : String(course.lessons.indexOf(item) + 1).padStart(2, '0')}</span><div><strong>{item.title}</strong><p>{`${item.objectives.length} objetivos · ${item.exercises.length} actividades`}</p>{unfinished && <small>En curso · actividad {unfinished.currentExerciseIndex + 1} de {unfinished.exerciseIds.length}</small>}{done && <small>Completada · {done.earnedScore ?? 0}/{done.evaluableScore ?? 0} puntos evaluables</small>}</div></div><button className="button button-quiet" onClick={() => { setSelectedSessionId(unfinished?.id ?? null); setPreviewLessonId(item.id) }}>{unfinished ? 'Retomar' : done ? 'Ver de nuevo' : 'Ver lección'} <span>→</span></button></article>
      })}</section>)}</div>}
    </section>
    {previewLesson && course && <section className="lesson-preview" aria-labelledby="lesson-preview-title"><div className="lesson-preview-head"><div><span className="eyebrow">{previewLesson.unitTitle} · {previewLesson.level}</span><h2 id="lesson-preview-title">{previewLesson.title}</h2></div><button className="icon-button" aria-label="Cerrar vista previa" onClick={() => setPreviewLessonId(null)}>×</button></div><p>{previewLesson.introduction}</p><h3>Vas a practicar</h3><ul>{previewLesson.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul><h3>Explicación</h3><p>{previewLesson.explanation}</p><div className="lesson-examples">{previewLesson.examples.map((example) => <blockquote key={example.text}><strong>{example.text}</strong><span>{example.note}</span></blockquote>)}</div><h3>Referencias</h3><ul className="lesson-references">{previewLesson.references.map((reference) => <li key={reference.url}><a href={reference.url} target="_blank" rel="noreferrer">{reference.label}</a></li>)}</ul><button className="button button-primary" onClick={() => startLesson(previewLesson)}>{workspace.learningSessions.some((item) => item.lessonId === previewLesson.id && item.status === 'in-progress') ? 'Retomar lección' : 'Empezar lección'} <span>→</span></button></section>}
    {saveStatus === 'error' && <p className="form-error" role="alert">Los cambios locales no se están guardando en este dispositivo.</p>}
    <section className="section-block personal-modules"><div className="section-heading"><div><div className="eyebrow">ORGANIZACIÓN PERSONAL</div><h2>Tus módulos</h2><p>Conservá tus categorías de estudio en este espacio, además del curso guiado.</p></div></div><form className="inline-create" onSubmit={(event) => { event.preventDefault(); const title = moduleTitle.trim(); if (!title) return; onAddModule({ id: crypto.randomUUID(), title, languageId: workspace.id, createdAt: now() }); setModuleTitle('') }}><label htmlFor="learning-module-title">Nuevo módulo</label><input id="learning-module-title" value={moduleTitle} onChange={(event) => setModuleTitle(event.target.value)} placeholder="Por ejemplo: palabras nuevas" maxLength={80} /><button className="button button-primary" disabled={!moduleTitle.trim()}>Crear módulo <span>→</span></button></form>{workspace.modules.length ? <ul className="personal-module-list">{workspace.modules.map((module) => <li key={module.id}>{module.title}</li>)}</ul> : <p className="empty-module-note">Todavía no creaste módulos personales.</p>}</section>
    {saveStatus === 'saved' && workspace.learningSessions.length > 0 && <p className="honesty-note" role="status"><span>ⓘ</span> Tu nivel y el progreso de las lecciones se guardan en este dispositivo, dentro del espacio de cada idioma.</p>}
    {undo.toast}
  </div>
}
