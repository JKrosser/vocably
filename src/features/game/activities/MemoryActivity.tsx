import { useState } from 'react'
import type { GameActivity, GameSession } from '../types.ts'
import { evaluateMemoryPair } from './evaluate.ts'
type Activity = Extract<GameActivity, { kind: 'memory' }>
type Props = { activity: Activity; session: GameSession; disabled: boolean; onDraft: (selection: string, matched: readonly string[]) => void; onComplete: (response: string) => void; onMismatch: (response: string) => void }
export function MemoryActivity({ activity, session, disabled, onDraft, onComplete, onMismatch }: Props) {
  const [firstSelection, setFirstSelection] = useState(session.draftSelectionId ?? '')
  const matched = new Set(session.matchedPairIds)
  const tiles = activity.pairs.flatMap((pair) => [{ id: `${pair.id}:term`, pairId: pair.id, value: pair.term }, { id: `${pair.id}:meaning`, pairId: pair.id, value: pair.meaning }])
  function select(tile: typeof tiles[number]) {
    if (disabled || matched.has(tile.pairId)) return
    if (!firstSelection) { setFirstSelection(tile.id); onDraft(tile.id, session.matchedPairIds); return }
    if (firstSelection === tile.id) { setFirstSelection(''); onDraft('', session.matchedPairIds); return }
    const first = tiles.find((item) => item.id === firstSelection)
    const response = `${first?.id ?? ''}|${tile.id}`
    setFirstSelection('')
    const evaluation = first ? evaluateMemoryPair(activity, first.id, tile.id) : { status: 'not-evaluable' as const, feedback: '' }
    if (first && evaluation.status === 'correct') {
      const nextMatched = [...session.matchedPairIds, tile.pairId]
      onDraft('', nextMatched)
      if (nextMatched.length === activity.pairs.length) onComplete(response)
    } else {
      onDraft('', session.matchedPairIds)
      onMismatch(response)
    }
  }
  return <div className="memory-game"><p>{activity.prompt}</p><div className="memory-grid">{tiles.map((tile) => <button type="button" key={tile.id} className={`memory-tile ${matched.has(tile.pairId) ? 'matched' : ''} ${firstSelection === tile.id ? 'selected' : ''}`} disabled={disabled || matched.has(tile.pairId)} onClick={() => select(tile)}>{matched.has(tile.pairId) || firstSelection === tile.id ? tile.value : '✦'}</button>)}</div><span className="game-hint">Elegí dos tarjetas para comprobar si forman una pareja.</span></div>
}
