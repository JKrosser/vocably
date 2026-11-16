import { useState } from 'react'
import { evaluateActivity } from './activities/evaluate.ts'
import { ArrangeActivity } from './activities/ArrangeActivity.tsx'
import { DefinitionActivity } from './activities/DefinitionActivity.tsx'
import { GrammarActivity } from './activities/GrammarActivity.tsx'
import { LetterActivity } from './activities/LetterActivity.tsx'
import { MemoryActivity } from './activities/MemoryActivity.tsx'
import type { GameActivity, GameSession } from './types.ts'

type Props = { activity: GameActivity; session: GameSession; disabled: boolean; onDraft: (fields: Pick<GameSession, 'draftResponse' | 'draftSelectionId' | 'matchedPairIds'>) => void; onAnswer: (response: string, status: 'correct' | 'incorrect' | 'ambiguous' | 'not-evaluable', feedback: string) => void; onContinue: () => void }
export function ActivityStage({ activity, session, disabled, onDraft, onAnswer, onContinue }: Props) {
  const latest = [...session.answers].reverse().find((answer) => answer.activityId === activity.id)
  const answeredCorrectly = latest?.status === 'correct'
  const [draft, setDraft] = useState(session.draftResponse ?? '')
  function update(value: string) { setDraft(value); onDraft({ draftResponse: value, draftSelectionId: session.draftSelectionId, matchedPairIds: session.matchedPairIds }) }
  function answer(response: string) { const result = evaluateActivity(activity, response); onAnswer(response, result.status, result.feedback); if (result.status !== 'correct') setDraft('') }
  const kindLabels = { definition: 'INMERSIÓN', scramble: 'ORDENAR LETRAS', memory: 'MEMORIA', sentence: 'RECONSTRUIR', grammar: 'DESAFÍO GRAMATICAL' }
  return <section className={`game-challenge game-kind-${activity.kind}`} aria-labelledby="game-challenge-title">
    <div className="challenge-stamp"><span>{kindLabels[activity.kind]}</span><i>{activity.kind === 'memory' ? '⌘' : activity.kind === 'grammar' ? '✹' : activity.kind === 'scramble' ? '⌗' : activity.kind === 'sentence' ? '↗' : '◉'}</i></div>
    <h2 id="game-challenge-title">{activity.prompt}</h2>
    {activity.kind === 'definition' && <DefinitionActivity prompt="La pista está vinculada a una forma que ya apareció en tu lección." value={draft} disabled={disabled || answeredCorrectly} onChange={update} onSubmit={() => answer(draft)} />}
    {activity.kind === 'scramble' && <LetterActivity prompt={activity.prompt} letters={activity.letters} value={draft} disabled={disabled || answeredCorrectly} onChange={update} onSubmit={answer} />}
    {activity.kind === 'memory' && <MemoryActivity activity={activity} session={session} disabled={disabled || answeredCorrectly} onDraft={(selection, matched) => onDraft({ draftSelectionId: selection || undefined, matchedPairIds: [...matched], draftResponse: session.draftResponse })} onComplete={(response) => onAnswer(response, 'correct', activity.feedback)} onMismatch={(response) => onAnswer(response, 'incorrect', 'Esas dos tarjetas no forman una pareja. Probá otra combinación.') } />}
    {activity.kind === 'sentence' && <ArrangeActivity prompt="Las piezas corresponden a una frase del contenido revisado." items={activity.items} value={draft} disabled={disabled || answeredCorrectly} onChange={update} onSubmit={answer} />}
    {activity.kind === 'grammar' && <GrammarActivity prompt={activity.prompt} value={draft} disabled={disabled || answeredCorrectly} onChange={update} onSubmit={() => answer(draft)} />}
    {latest && <div className={`game-feedback game-feedback-${latest.status}`} role="status"><strong>{latest.status === 'correct' ? '¡Desafío superado!' : latest.status === 'incorrect' ? session.shieldUsed ? 'Mara activó su escudo' : 'Todavía no' : latest.status === 'ambiguous' ? 'Respuesta ambigua' : 'Fuera de cobertura'}</strong><p>{session.shieldUsed && latest.status === 'incorrect' ? 'La primera equivocación no consumió una vida. Probá otra vez.' : latest.feedback}</p></div>}
    {answeredCorrectly && <button className="button button-primary game-continue" disabled={disabled} onClick={onContinue}>Seguir el camino <span>→</span></button>}
    {!latest && <p className="game-life-note">Vidas: las equivocaciones posteriores al escudo de Mara restan una. Una respuesta sin cobertura no quita vidas.</p>}
  </section>
}
