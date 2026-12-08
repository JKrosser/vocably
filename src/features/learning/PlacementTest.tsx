import { useMemo, useState } from 'react'
import type { LanguageId, StudyLevel } from '../languages/types.ts'
import { placementFinished, placementQuestions, placementResult, PLACEMENT_LEVELS, PER_LEVEL } from './placement.ts'
import './placement.css'

type Props = Readonly<{ languageId: LanguageId; languageName: string; currentLevel: StudyLevel; onUseLevel: (level: StudyLevel) => void }>

function shuffle<T>(values: readonly T[]): T[] {
  const copy = [...values]
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]] }
  return copy
}

/** Test de nivel corto: ubica a la persona entre A1 y B2 y deja elegir ese nivel para el curso. */
export function PlacementTest({ languageId, languageName, currentLevel, onUseLevel }: Props) {
  const [open, setOpen] = useState(false)
  const [round, setRound] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [picked, setPicked] = useState<string | null>(null)
  const [applied, setApplied] = useState(false)
  // Las opciones se mezclan una vez por intento, no en cada render.
  const questions = useMemo(() => placementQuestions(languageId).map((question) => ({ ...question, options: shuffle([question.correct, ...question.wrong]) })), [languageId, round]) // eslint-disable-line react-hooks/exhaustive-deps
  const total = PLACEMENT_LEVELS.length * PER_LEVEL
  const finished = placementFinished(answers)
  const question = questions[answers.length]
  const level = placementResult(answers)

  function start() { setAnswers([]); setPicked(null); setApplied(false); setRound((value) => value + 1); setOpen(true) }
  function next(option: string | null) {
    if (!question) return
    setAnswers((previous) => [...previous, option === question.correct]); setPicked(null)
  }

  if (!open) return <div className="placement-entry">
    <div><strong>¿No sabés tu nivel?</strong><p>Hacé el test: son hasta 12 preguntas y lleva unos 3 minutos.</p></div>
    <button type="button" className="button button-quiet" onClick={start}>Hacer el test de nivel</button>
  </div>

  return <section className="placement" aria-labelledby="placement-title">
    <div className="placement-head"><div><div className="eyebrow">TEST DE NIVEL</div><h3 id="placement-title">{languageName}</h3></div><button type="button" className="icon-button" aria-label="Cerrar" onClick={() => setOpen(false)}>✕</button></div>
    {finished || !question ? <div className="placement-result" role="status">
      <p className="placement-level"><span>Tu nivel</span><b>{level}</b></p>
      <p>{answers.filter(Boolean).length === total ? 'Respondiste todo bien. Te conviene el curso más avanzado.' : 'Te conviene empezar por este nivel. Los anteriores los podés usar de repaso.'}</p>
      <div className="placement-actions">
        {applied || currentLevel === level ? <span className="status-pill">✓ Nivel elegido</span> : <button type="button" className="button button-primary" onClick={() => { onUseLevel(level); setApplied(true) }}>Usar este nivel</button>}
        <button type="button" className="button button-quiet" onClick={start}>Repetir el test</button>
      </div>
    </div> : <>
      <div className="placement-progress" aria-hidden="true"><span style={{ transform: `scaleX(${answers.length / total})` }} /></div>
      <p className="placement-count">{`Pregunta ${answers.length + 1} de ${total}`}</p>
      <p className="placement-hint">Elegí la opción que completa la frase.</p>
      <p className="placement-prompt" lang={languageId}>{question.prompt}</p>
      <div className="placement-options" role="radiogroup" aria-label="Opciones">{question.options.map((option) => <button type="button" role="radio" aria-checked={picked === option} key={option} lang={languageId} className={'placement-option' + (picked === option ? ' is-picked' : '')} onClick={() => setPicked(option)}>{option}</button>)}</div>
      <div className="placement-actions">
        <button type="button" className="button button-primary" disabled={!picked} onClick={() => next(picked)}>Siguiente →</button>
        <button type="button" className="button button-quiet" onClick={() => next(null)}>No la sé</button>
      </div>
    </>}
  </section>
}
