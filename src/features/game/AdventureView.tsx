import { confirmLeave } from '../../app/confirm.ts'
import { useState } from 'react'
import type { LanguageWorkspace, ViewId } from '../languages/types.ts'
import { displayLanguageName } from '../languages/storage.ts'
import { esArA1GameNodes, esArA1Zones } from './content/es-ar-a1.ts'
import { ActivityStage } from './ActivityStage.tsx'
import { AdventureMap, MaraGuide } from './AdventureMap.tsx'
import { advanceGameSession, canEnterNode, getPlayerLevel, recordGameAttempt, startOrResumeGameSession, updateGameDraft } from './progression.ts'
import type { GameNode, GameProgress, GameSession } from './types.ts'

type Props = { workspace: LanguageWorkspace; saveStatus: 'saving' | 'saved' | 'error'; onSaveSession: (session: GameSession) => void; onUpdateProgress: (progress: GameProgress) => void; onNavigate: (view: ViewId) => void }
const now = () => new Date().toISOString()
function playTone(enabled: boolean, correct: boolean) {
  if (!enabled || typeof window === 'undefined' || !window.AudioContext) return
  const context = new window.AudioContext()
  const oscillator = context.createOscillator(); const gain = context.createGain()
  oscillator.type = 'sine'; oscillator.frequency.value = correct ? 620 : 250
  gain.gain.setValueAtTime(0.035, context.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16)
  oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.16)
  oscillator.onended = () => { void context.close() }
}

export function AdventureView({ workspace, saveStatus, onSaveSession, onUpdateProgress, onNavigate }: Props) {
  const progress = workspace.gameProgress
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [screen, setScreen] = useState<'map' | 'play' | 'result'>(() => progress.sessions.some((item) => item.status === 'in-progress') ? 'play' : 'map')
  const activeSession = [...progress.sessions].reverse().find((item) => item.status === 'in-progress')
  const session = progress.sessions.find((item) => item.id === selectedSessionId) ?? (screen === 'play' ? activeSession : undefined)
  const currentNode = session ? esArA1GameNodes.find((node) => node.id === session.nodeId) : undefined
  const activity = currentNode?.activities[session?.activityIndex ?? -1]
  const playerLevel = getPlayerLevel(progress.experience)
  const completedLessonCount = progress.academicCompletedLessonIds.length

  function enterNode(node: GameNode) {
    if (workspace.id !== 'es-AR' || workspace.variantId !== 'es-AR' || workspace.studyLevel !== 'A1' || !canEnterNode(node, progress)) return
    const next = startOrResumeGameSession(progress, node, { id: crypto.randomUUID(), languageId: workspace.id, variantId: workspace.variantId, level: workspace.studyLevel, now: now() })
    onSaveSession(next); setSelectedSessionId(next.id); setScreen('play')
  }
  function saveDraft(fields: Pick<GameSession, 'draftResponse' | 'draftSelectionId' | 'matchedPairIds'>) {
    if (!session) return
    onSaveSession(updateGameDraft(session, fields, now()))
  }
  function answer(activityId: string, response: string, status: 'correct' | 'incorrect' | 'ambiguous' | 'not-evaluable', feedback: string) {
    if (!session || session.status !== 'in-progress' || saveStatus === 'error') return
    const target = currentNode?.activities.find((item) => item.id === activityId)
    if (!target) return
    const result = recordGameAttempt(session, target, response, status, feedback, crypto.randomUUID(), now())
    playTone(progress.soundEnabled, status === 'correct')
    onSaveSession(result)
    if (result.status === 'failed') setScreen('result')
  }
  function continuePath() {
    if (!session || !currentNode) return
    const advanced = advanceGameSession(session, currentNode, now())
    onSaveSession(advanced)
    if (advanced.status === 'completed') { playTone(progress.soundEnabled, true); setScreen('result') }
  }
  function closeChallenge() {
    if (session?.status === 'in-progress' && !confirmLeave('Este desafío sigue en curso. El progreso se conservará para que puedas retomarlo. ¿Querés volver al mapa?')) return
    setScreen('map'); setSelectedSessionId(null)
  }
  function retryNode() {
    const node = currentNode
    if (!node) return
    const retry = startOrResumeGameSession({ ...progress, sessions: progress.sessions.filter((item) => item.id !== session?.id) }, node, { id: crypto.randomUUID(), languageId: workspace.id, variantId: workspace.variantId, level: workspace.studyLevel, now: now() })
    onSaveSession(retry); setSelectedSessionId(retry.id); setScreen('play')
  }
  function toggleSound() { onUpdateProgress({ ...progress, soundEnabled: !progress.soundEnabled }) }

  if (workspace.id !== 'es-AR' || workspace.variantId !== 'es-AR' || workspace.studyLevel !== 'A1') {
    return <div className="content-view adventure-view"><header className="adventure-header"><div><span className="game-eyebrow">RECORRIDO DE AVENTURA</span><h2>El mapa todavía no está abierto</h2><p>{displayLanguageName(workspace)} · {workspace.variantId} · {workspace.studyLevel}</p></div><MaraGuide /></header><section className="adventure-pending"><span>◈</span><h3>Contenido de juego en preparación</h3><p>Este recorrido todavía no tiene actividades revisadas para este idioma y nivel. No se mostrarán desafíos de otra lengua.</p><button className="button button-quiet" onClick={() => onNavigate('learning')}>Ver cursos disponibles <span>→</span></button></section></div>
  }

  if (screen === 'play' && session && currentNode && activity) {
    if (session.status === 'failed') return <div className="content-view adventure-view"><section className="game-result-panel game-failed"><span className="game-eyebrow">INTENTO TERMINADO</span><MaraGuide /><h2>Volvé a intentarlo</h2><p>Se agotaron las vidas de este intento. El nivel sigue disponible; no se entregaron recompensas.</p><div className="game-result-actions"><button className="button button-quiet" onClick={() => setScreen('map')}>Volver al mapa</button><button className="button button-primary" onClick={retryNode}>Reintentar nivel <span>→</span></button></div></section></div>
    return <div className="content-view adventure-view game-play-view">
      <div className="game-play-top"><button className="button button-quiet" onClick={closeChallenge}>← Mapa</button><div className="play-level-label"><span>{currentNode.boss ? 'DESAFÍO ESPECIAL' : `NIVEL ${currentNode.levelNumber}`}</span><strong>{currentNode.title}</strong></div><div className="life-meter" aria-label={`${session.lives} de ${session.maxLives} vidas`}><span>{'♥'.repeat(session.lives)}<i>{'♡'.repeat(session.maxLives - session.lives)}</i></span><small>VIDAS</small></div></div>
      <div className="game-activity-track" aria-label={`Actividad ${session.activityIndex + 1} de ${currentNode.activities.length}`}><span>ETAPA {session.activityIndex + 1} / {currentNode.activities.length}</span><div>{currentNode.activities.map((item, index) => <i key={item.id} className={index < session.activityIndex ? 'track-done' : index === session.activityIndex ? 'track-current' : ''} />)}</div></div>
      <ActivityStage key={`${session.id}-${activity.id}`} activity={activity} session={session} disabled={saveStatus === 'error'} onDraft={saveDraft} onAnswer={(response, status, feedback) => answer(activity.id, response, status, feedback)} onContinue={continuePath} />
      {saveStatus === 'error' && <p className="form-error" role="alert">No se guardó el progreso. El desafío queda en pantalla, pero el avance no se considera guardado.</p>}
    </div>
  }

  if (screen === 'result' && session && currentNode) {
    const firstClear = progress.rewardClaimedNodeIds.includes(currentNode.id)
    return <div className="content-view adventure-view"><section className={`game-result-panel ${session.status === 'failed' ? 'game-failed' : 'game-won'}`}><span className="game-eyebrow">{session.status === 'failed' ? 'INTENTO TERMINADO' : currentNode.boss ? 'JEFE SUPERADO' : 'NIVEL SUPERADO'}</span><MaraGuide moving /><h2>{session.status === 'failed' ? 'Volvé a intentarlo' : '¡Camino despejado!'}</h2><p>{currentNode.title}</p>{session.status === 'completed' && <><div className="earned-stars" aria-label={`${session.stars ?? 0} estrellas`}>{'★'.repeat(session.stars ?? 0)}<i>{'☆'.repeat(3 - (session.stars ?? 0))}</i></div><div className="earned-rewards"><span><strong>{session.firstTryCorrect}/{currentNode.activities.length}</strong> primer intento correcto</span><span><strong>{firstClear ? `+${currentNode.rewards.experience}` : '+0'} XP</strong>{firstClear ? 'recompensa del nivel' : 'nivel ya recompensado'}</span><span><strong>{firstClear ? `+${currentNode.rewards.coins}` : '+0'} ◉</strong>{firstClear ? 'monedas' : 'sin premio duplicado'}</span></div><p className="mastery-separation">Las estrellas miden este intento. El avance del mapa y el aprendizaje académico se registran por separado.</p></>}
      <div className="game-result-actions"><button className="button button-quiet" onClick={() => { setScreen('map'); setSelectedSessionId(null) }}>Ver mapa</button>{session.status === 'failed' && <button className="button button-primary" onClick={retryNode}>Reintentar nivel <span>→</span></button>}</div></section></div>
  }

  const frontierNode = esArA1GameNodes.find((node) => canEnterNode(node, progress) && !progress.completedNodeIds.includes(node.id))
  const activeGameSession = [...progress.sessions].reverse().find((item) => item.status === 'in-progress')
  const practiceCount = progress.totalCorrect + progress.totalIncorrect
  return <div className="content-view adventure-view">
    <header className="adventure-header"><div><span className="game-eyebrow">ES-AR · A1 · TU RECORRIDO</span><h2>El mapa de los encuentros</h2><p>Cada desafío se apoya en contenido de tu curso. Las formas fuera de cobertura quedan pendientes, no se adivinan.</p></div><MaraGuide moving /></header>
    <section className="adventure-player-panel"><div className="player-identity"><div className="player-portrait"><MaraGuide /></div><div><span>GUÍA DEL RECORRIDO</span><strong>Mara · Guardiana del eco</strong><p>Su escudo absorbe la primera equivocación de cada intento.</p></div></div><div className="player-stats"><div><small>NIVEL DE JUGADOR</small><strong>{playerLevel}</strong><span>{progress.experience} XP</span></div><div><small>MONEDAS</small><strong>◉ {progress.coins}</strong><span>Solo primeras victorias</span></div><div><small>RACHA</small><strong>✦ {progress.currentStreak}</strong><span>máxima {progress.longestStreak} días</span></div></div><button className={`sound-toggle ${progress.soundEnabled ? 'sound-on' : ''}`} aria-pressed={progress.soundEnabled} onClick={toggleSound}>{progress.soundEnabled ? '♫ Sonido activado' : '♪ Sonido apagado'}</button></section>
    <section className="adventure-stat-strip"><div><span>RECORRIDO</span><strong>{progress.completedNodeIds.length}/{esArA1GameNodes.length} nodos</strong></div><div><span>RENDIMIENTO</span><strong>{practiceCount ? `${Math.round(progress.totalCorrect / practiceCount * 100)}%` : 'Sin intentos'}</strong><small>{progress.totalCorrect} aciertos · {progress.totalIncorrect} errores</small></div><div><span>ACADEMIA</span><strong>{completedLessonCount} lecciones completas</strong><small>Se muestra aparte de las estrellas del juego</small></div><div><span>DOMINIO</span><strong>Sin estimación aún</strong><small>El recorrido registra práctica, no certifica dominio</small></div></section>
    <AdventureMap zones={esArA1Zones} nodes={esArA1GameNodes} progress={progress} onEnter={enterNode} />
    {activeGameSession && <button className="button button-primary resume-game-button" onClick={() => { setSelectedSessionId(activeGameSession.id); setScreen('play') }}>Retomar {esArA1GameNodes.find((node) => node.id === activeGameSession.nodeId)?.title} · {activeGameSession.lives} vidas <span>→</span></button>}
    {!activeGameSession && frontierNode && <button className="button button-primary resume-game-button" onClick={() => enterNode(frontierNode)}>{progress.completedNodeIds.includes(frontierNode.id) ? 'Repetir desafío' : 'Empezar próximo desafío'} <span>→</span></button>}
    <div className="adventure-bottom-actions"><button className="button button-quiet" onClick={() => onNavigate('learning')}>Ir a la academia · es-AR A1 <span>→</span></button><span>{progress.academicCompletedLessonIds.includes('es-ar-a1-presentaciones-vos-sos-01') ? 'La lección ya contribuyó al desbloqueo y a una recompensa académica única.' : 'Completar la lección A1 también abre la Plaza de los encuentros.'}</span></div>
  </div>
}
