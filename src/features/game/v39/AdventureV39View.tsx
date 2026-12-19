import { useEffect, useMemo, useRef, useState } from 'react'
import type { LanguageId, LanguageWorkspace, RegionalVariantId, VocabularyGameMode, VocabularyGameProgress, VocabularyRun, ViewId } from '../../languages/types.ts'
import { languageProfiles } from '../../languages/catalog.ts'
import { displayLanguageName } from '../../languages/storage.ts'
import { getLanguageEngine } from '../../languages/engines/registry.ts'
import { vocabularyV39, languageKey, wordById, wordsForLevel, modeForLevel, questionCountForLevel, difficultyForLevel, isBossLevel, basicModes, isBasicId, BASIC_LEVELS } from './content.ts'
import { absorbWithShield, advanceVocabularyQuestion, answerVocabularyQuestion, clearFromReview, finishVocabularyRun, recordVocabularyActivity, startVocabularyRun, useCharacterSkill, V39_LEVEL_COUNT } from './progression.ts'
import { evaluateV39MemoryPair, evaluateV39Response } from './evaluation.ts'
import { V39ActivityStage } from './V39ActivityStage.tsx'
import { V39Board } from './V39Board.tsx'
import { characterDetails, characterIds, cosmeticLabels, GameCharacter, notebookCopy, skillEffectText } from './characters.tsx'
import { companionCopy, Punto, puntoLine, type PuntoMood } from './companion.tsx'
import { buildV39Question, questionModeLabel } from './questions.ts'
import { gameUi } from './ui.ts'
import { PREVIEW_COINS, PREVIEW_MODE } from './preview.ts'
import './v39.css'

type Props = {
  workspace: LanguageWorkspace
  workspaces: LanguageWorkspace[]
  saveStatus: 'saving' | 'saved' | 'error'
  onSelectLanguage: (id: LanguageId) => void
  onSelectVariant: (languageId: LanguageId, variantId: RegionalVariantId) => void
  onUpdateVocabulary: (languageId: LanguageId, progress: VocabularyGameProgress) => void
  onNavigate: (view: ViewId) => void
}

type Screen = 'map' | 'play' | 'result'
const randomId = () => crypto.randomUUID()
/** Las partidas de repaso de la Libreta llevan este prefijo en el id: al acertar, la palabra sale de la libreta. */
const REVIEW_PREFIX = 'review-'
const now = () => new Date().toISOString()
const currentDay = () => {
  const date = new Date()
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0')
}
function randomize<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
function seededRandom(seedText: string) {
  let seed = 2166136261
  for (const char of seedText) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619)
  return () => {
    seed += 0x6D2B79F5
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function eligibleForMode(mode: VocabularyGameMode, itemId: string, languageId: LanguageId) {
  const item = wordById(itemId)
  if (!item) return false
  const entry = item[languageKey[languageId]]
  if (!entry.word || !entry.definition) return false
  if (isBasicId(itemId)) return basicModes.includes(mode) && (mode === 'meaning' || mode === 'memory' || !/\s/.test(entry.word))
  if (mode === 'synonym' || mode === 'memory') return Boolean(entry.synonym && entry.synonym !== entry.word)
  if (mode === 'antonym' || mode === 'intruder') return Boolean(entry.antonym && entry.antonym !== entry.word && entry.antonym !== entry.synonym)
  return true
}

/** El jefe del calabozo: una sombra con cuernos y ojos encendidos. Se sacude cada vez que se responde una pregunta. */
function BossFigure({ hurt }: { hurt: number }) {
  return <svg key={hurt} className={'v39-boss-figure' + (hurt > 0 ? ' is-hurt' : '')} viewBox="0 0 120 96" width="120" height="96">
    <path d="M22 30 L8 6 L36 22 Z M98 30 L112 6 L84 22 Z" fill="#4a3a56" />
    <path d="M60 14 C92 14 106 38 104 62 C103 80 92 90 60 90 C28 90 17 80 16 62 C14 38 28 14 60 14 Z" fill="#2a2132" stroke="#5b4a68" strokeWidth="2.5" />
    <path d="M36 44 L52 50 L38 56 Z M84 44 L68 50 L82 56 Z" fill="#ffb347" />
    <path d="M40 70 L47 64 L54 70 L60 64 L66 70 L73 64 L80 70 L73 76 L66 71 L60 76 L54 71 L47 76 Z" fill="#12101a" stroke="#8d7a9c" strokeWidth="1.5" />
  </svg>
}

export function AdventureV39View({ workspace, workspaces, saveStatus, onSelectLanguage, onSelectVariant, onUpdateVocabulary, onNavigate }: Props) {
  const saved = workspace.gameProgress.vocabulary
  // Vista previa: monedas de sobra para probar la tienda.
  const progress = PREVIEW_MODE ? { ...saved, coins: Math.max(saved.coins, PREVIEW_COINS) } : saved
  const ui = gameUi(workspace.id)
  const [screen, setScreen] = useState<Screen>(progress.activeRun?.status === 'in-progress' ? 'play' : 'map')
  const [selectedMode, setSelectedMode] = useState<VocabularyGameMode>('immersion')
  const [skillMessage, setSkillMessage] = useState('')
  const [message, setMessage] = useState('')
  const [showCharacters, setShowCharacters] = useState(true)
  // Punto escucha mientras suena el «Eco».
  const [echoing, setEchoing] = useState(false)
  const musicRef = useRef<{ context: AudioContext; nodes: OscillatorNode[]; gain: GainNode } | null>(null)
  const activeRun = progress.activeRun
  const equippedPerk = progress.selectedCharacterId
  const playerLevel = Math.floor(progress.experience / 100) + 1
  const practiceTotal = progress.totalCorrect + progress.totalIncorrect
  const currentWord = activeRun ? wordById(activeRun.questionIds[activeRun.questionIndex] ?? '') : undefined
  const currentQuestion = useMemo(() => currentWord && activeRun
    ? buildV39Question(currentWord, activeRun.mode, workspace.id, seededRandom(activeRun.id + ':' + currentWord.id + ':' + activeRun.mode))
    : undefined, [currentWord?.id, activeRun?.id, activeRun?.mode, workspace.id])
  const engine = getLanguageEngine(workspace.id)
  const engineCapabilities = engine.getCapabilities(workspace.variantId)

  useEffect(() => {
    setScreen(progress.activeRun?.status === 'in-progress' ? 'play' : 'map')
    setSkillMessage('')
    setMessage('')
  }, [workspace.id])

  useEffect(() => () => stopMusic(), [])

  function stopMusic() {
    const active = musicRef.current
    if (!active) return
    active.nodes.forEach((node) => { try { node.stop(); node.disconnect() } catch {} })
    active.gain.disconnect()
    void active.context.close()
    musicRef.current = null
  }
  function playTone(correct: boolean) {
    if (!progress.soundEnabled || typeof window === 'undefined' || !window.AudioContext) return
    try {
      const context = new AudioContext(), oscillator = context.createOscillator(), gain = context.createGain()
      oscillator.type = 'sine'; oscillator.frequency.value = correct ? 620 : 250
      gain.gain.setValueAtTime(0.03, context.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16)
      oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + 0.16)
      oscillator.onended = () => { void context.close() }
    } catch {}
  }
  function toggleSound() { onUpdateVocabulary(workspace.id, { ...progress, soundEnabled: !progress.soundEnabled }) }
  function toggleMusic() {
    const turnOn = !progress.musicEnabled
    if (!turnOn) stopMusic()
    else if (typeof window !== 'undefined' && window.AudioContext) {
      try {
        const context = new AudioContext(), gain = context.createGain(), nodes: OscillatorNode[] = []
        gain.gain.value = 0.012; gain.connect(context.destination)
        ;[130.81, 164.81, 196].forEach((frequency) => {
          const oscillator = context.createOscillator()
          oscillator.type = 'sine'; oscillator.frequency.value = frequency; oscillator.connect(gain); oscillator.start(); nodes.push(oscillator)
        })
        musicRef.current = { context, nodes, gain }
      } catch {}
    }
    onUpdateVocabulary(workspace.id, { ...progress, musicEnabled: turnOn })
  }
  function selectPerk(id: typeof equippedPerk) {
    if (activeRun?.status === 'in-progress') return
    onUpdateVocabulary(workspace.id, { ...progress, selectedCharacterId: id })
  }
  function selectCosmetic(slot: keyof typeof progress.cosmetics, value: typeof equippedPerk) {
    if (activeRun?.status === 'in-progress') return
    onUpdateVocabulary(workspace.id, { ...progress, cosmetics: { ...progress.cosmetics, [slot]: value } })
  }
  function setTranslationTarget(languageId: LanguageId) {
    if (languageId === workspace.id) return
    onUpdateVocabulary(workspace.id, { ...progress, translationTargetLanguageId: languageId })
  }
  function persistRun(nextProgress: VocabularyGameProgress, run: VocabularyRun) {
    onUpdateVocabulary(workspace.id, { ...nextProgress, activeRun: run })
  }
  function startRun(kind: 'board' | 'practice', level: number | null, mode: VocabularyGameMode) {
    // Una partida empezada antes de que los primeros niveles pasaran a vocabulario básico se descarta sola.
    const stale = activeRun?.kind === 'board' && (activeRun.level ?? 99) <= BASIC_LEVELS && !activeRun.questionIds.every(isBasicId)
    if (activeRun?.status === 'in-progress' && !stale) {
      if (activeRun.level === level && activeRun.kind === kind) setScreen('play')
      else setMessage('Retomá primero la partida que ya está en curso para conservar su posición.')
      return
    }
    const difficulty = level ? difficultyForLevel(level) : 5
    const count = kind === 'board' ? questionCountForLevel(level ?? 1) : 10
    const available = (level ? wordsForLevel(level) : vocabularyV39).filter((item) => eligibleForMode(mode, item.id, workspace.id))
    if (available.length < count) {
      setMessage('Esta modalidad no tiene suficientes entradas revisadas para armar una ronda completa en este idioma.')
      return
    }
    const selected = randomize(available).slice(0, count)
    const run = startVocabularyRun({
      id: randomId(), languageId: workspace.id, variantId: workspace.variantId, kind, level, mode, difficulty,
      questionIds: selected.map((item) => item.id), now: now(),
    }, stale ? undefined : activeRun)
    persistRun(progress, run)
    setMessage('')
    setSkillMessage('')
    setScreen('play')
  }
  function startLevel(level: number) {
    if (!PREVIEW_MODE && level > progress.highestCompletedLevel + 1) return
    startRun('board', level, modeForLevel(level))
  }
  function abandonRun() {
    if (!activeRun) return
    onUpdateVocabulary(workspace.id, { ...progress, activeRun: undefined })
    setMessage(''); setSkillMessage('')
  }
  function startPractice() { startRun('practice', null, selectedMode) }
  function saveDraft(draft: string[]) {
    if (!activeRun || activeRun.status !== 'in-progress') return
    persistRun(progress, { ...activeRun, draft, updatedAt: now() })
  }
  function finishRun(run: VocabularyRun, nextProgress: VocabularyGameProgress) {
    const result = finishVocabularyRun(nextProgress, run, { now: now(), day: currentDay() })
    onUpdateVocabulary(workspace.id, result.progress)
    playTone(result.run.passed === true)
    setScreen('result')
  }
  /** `giveUp`: la persona no sabe la respuesta. Cuenta como incorrecta, muestra la solución y deja avanzar. */
  function submitAnswer(response: string, giveUp = false) {
    if (!activeRun || !currentQuestion || activeRun.status !== 'in-progress' || saveStatus === 'error') return
    const evaluated = giveUp ? { status: 'incorrect' as const } : evaluateV39Response(currentQuestion, response, workspace.id)
    // «Reintento amable»: el error no cuenta y la pregunta sigue abierta. «No la sé» no usa el escudo.
    const shielded = giveUp ? undefined : absorbWithShield(activeRun, evaluated.status, now())
    if (shielded) { persistRun(progress, shielded); setSkillMessage(companion.shield); playTone(false); return }
    const run = answerVocabularyQuestion(activeRun, response, evaluated.status, now())
    const recorded = recordVocabularyActivity(progress, activeRun.mode, currentQuestion.itemId, evaluated.status)
    const nextProgress = evaluated.status === 'correct' && activeRun.id.startsWith(REVIEW_PREFIX) ? clearFromReview(recorded, currentQuestion.itemId) : recorded
    setSkillMessage('')
    if (evaluated.status === 'correct' || evaluated.status === 'incorrect') playTone(evaluated.status === 'correct')
    if (run.lives === 0) { finishRun(run, nextProgress); return }
    persistRun(nextProgress, run)
  }
  function memoryPair(firstPairId: string, secondPairId: string) {
    if (!activeRun || !currentQuestion || activeRun.status !== 'in-progress') return
    const evaluation = evaluateV39MemoryPair(currentQuestion, firstPairId, secondPairId)
    if (evaluation.status === 'incorrect') { submitMemoryMistake(firstPairId, secondPairId); return }
    const matched = [...new Set([...activeRun.matchedPairs, firstPairId])]
    if (matched.length === currentQuestion.pairs.length) {
      const run = answerVocabularyQuestion({ ...activeRun, matchedPairs: matched }, 'memory-complete', 'correct', now())
      const nextProgress = recordVocabularyActivity(progress, activeRun.mode, currentQuestion.itemId, 'correct')
      playTone(true)
      persistRun(nextProgress, run)
    } else {
      playTone(true)
      persistRun(progress, { ...activeRun, matchedPairs: matched, draft: [], updatedAt: now() })
    }
  }
  function submitMemoryMistake(firstPairId: string, secondPairId: string) {
    if (!activeRun || !currentQuestion) return
    const response = 'memory-mismatch:' + firstPairId + ':' + secondPairId
    const run = answerVocabularyQuestion(activeRun, response, 'incorrect', now())
    const nextProgress = recordVocabularyActivity(progress, activeRun.mode, currentQuestion.itemId, 'incorrect')
    setSkillMessage('')
    playTone(false)
    if (run.lives === 0) finishRun(run, nextProgress)
    else persistRun(nextProgress, run)
  }
  function nextQuestion() {
    if (!activeRun) return
    if (activeRun.questionIndex + 1 >= activeRun.questionIds.length) { finishRun(activeRun, progress); return }
    const next = advanceVocabularyQuestion(activeRun, now())
    if (next === activeRun) return
    persistRun(progress, next)
    setSkillMessage('')
  }
  function useSkill() {
    if (!activeRun || !currentQuestion) return
    const result = useCharacterSkill(progress, activeRun)
    if (!result.usable || !result.effect) return
    setSkillMessage(skillEffectText(workspace.id, result.effect, currentQuestion.expected))
    setMessage('')
    persistRun(result.progress, result.run)
    if (result.effect === 'echo') speakSlowly(currentQuestion.expected)
    else playTone(true)
  }
  function speakSlowly(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { setSkillMessage(ui.noVoice); return }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = activeRun?.variantId ?? workspace.variantId
    utterance.rate = 0.6
    utterance.onend = () => setEchoing(false)
    utterance.onerror = () => setEchoing(false)
    setEchoing(true)
    window.speechSynthesis.speak(utterance)
  }
  function startReview() {
    if (activeRun?.status === 'in-progress') { setMessage(ui.lockedByRun); return }
    const ids = progress.reviewWordIds.filter((id) => eligibleForMode('meaning', id, workspace.id)).slice(-10)
    if (!ids.length) return
    const run = startVocabularyRun({
      id: REVIEW_PREFIX + randomId(), languageId: workspace.id, variantId: workspace.variantId, kind: 'practice', level: null, mode: 'meaning', difficulty: 5,
      questionIds: randomize(ids), now: now(),
    }, undefined)
    persistRun(progress, run)
    setMessage(''); setSkillMessage(''); setScreen('play')
  }
  function leaveRun() {
    // La partida queda guardada y se retoma desde el mapa: no hace falta confirmar.
    setScreen('map')
  }
  function retryFailed() {
    if (!activeRun || activeRun.status !== 'failed' || activeRun.level === null) return
    const prior = { ...progress, activeRun: undefined }
    const allowed = startVocabularyRun({
      id: randomId(), languageId: workspace.id, variantId: workspace.variantId, kind: 'board',
      level: activeRun.level, mode: activeRun.mode, difficulty: activeRun.difficulty,
      questionIds: activeRun.questionIds, now: now(),
    }, undefined)
    onUpdateVocabulary(workspace.id, { ...prior, activeRun: allowed })
    setScreen('play')
  }
  function resetScreenToMap() { setScreen('map') }

  // Nivel de jefe: mientras dura, toda la app toma el marco y los colores de un calabozo.
  const inDungeon = screen === 'play' && activeRun?.status === 'in-progress' && activeRun.kind === 'board' && isBossLevel(activeRun.level ?? 0)
  useEffect(() => {
    if (!inDungeon) return
    document.body.classList.add('vb-dungeon')
    return () => document.body.classList.remove('vb-dungeon')
  }, [inDungeon])
  const completedRun = activeRun?.status === 'completed' || activeRun?.status === 'failed' ? activeRun : undefined
  const latestLevel = progress.highestCompletedLevel
  const companion = companionCopy(workspace.id)
  const notebook = notebookCopy[workspace.id]
  const currentAnswer = activeRun && currentQuestion ? [...activeRun.answers].reverse().find((answer) => answer.itemId === currentQuestion.itemId) : undefined
  const puntoMood: PuntoMood = currentAnswer?.status === 'correct' ? 'correct' : currentAnswer?.status === 'incorrect' && activeRun?.mode !== 'memory' ? 'wrong'
    : echoing || (activeRun?.mode === 'listening' && !currentAnswer) ? 'listening' : 'idle'
  const puntoTurn = (activeRun?.questionIndex ?? 0) + (activeRun?.incorrect ?? 0)

  return <div className="content-view v39-game" lang={workspace.variantId}>
    <header className="v39-game-header">
      <div className="v39-brand-line"><span className="v39-game-mark">✦</span><div><span className="v39-eyebrow">VOCABLY · AVENTURA</span><h2>{ui.adventure}</h2></div></div>
      <div className="v39-audio-controls">
        <button type="button" aria-pressed={progress.soundEnabled} onClick={toggleSound}>{progress.soundEnabled ? '♫' : '♪'} {ui.sound}</button>
        <button type="button" aria-pressed={progress.musicEnabled} onClick={toggleMusic}>{progress.musicEnabled ? '♫' : '♪'} {ui.music}</button>
      </div>
    </header>
    <section className="v39-language-picker" aria-label={ui.selectLanguage}>
      <div className="v39-picker-top"><span className="v39-eyebrow">{ui.selectLanguage}</span><span>{displayLanguageName(workspace)}</span></div>
      <div className="v39-language-buttons">{languageProfiles.map((profile) => {
        const item = workspaces.find((candidate) => candidate.id === profile.id)!
        const active = profile.id === workspace.id
        const level = item.gameProgress.vocabulary.highestCompletedLevel
        return <button key={profile.id} type="button" className={active ? 'active' : ''} aria-pressed={active} onClick={() => onSelectLanguage(profile.id)}>
          <strong>{profile.id === 'es-AR' ? 'ES' : profile.id === 'en' ? 'EN' : profile.id === 'de' ? 'DE' : profile.id === 'it' ? 'IT' : 'PT'}</strong><small>{level ? 'Lv. ' + (level + 1) : ui.available}</small>
        </button>
      })}</div>
      {workspace.id === 'en' && <label className="v39-variant-picker">{ui.selectVariant}<select value={workspace.variantId} onChange={(event) => onSelectVariant('en', event.target.value as RegionalVariantId)}><option value="en-US">English (United States) · en-US</option><option value="en-GB">English (United Kingdom) · en-GB</option></select></label>}
      <p className="v39-engine-note">Motor {workspace.variantId}: análisis {engineCapabilities.analysis ? 'disponible' : 'pendiente'} · validación {engineCapabilities.validation ? 'disponible' : 'pendiente'} · {ui.source}</p>
    </section>

    {screen === 'map' && <>
      <section className="v39-hero-panel">
        <div><span className="v39-eyebrow">{workspace.variantId.toUpperCase()} · {ui.level} {workspace.studyLevel}</span><h1>{companion.heroName}, <span>{companion.heroTitle}</span></h1><p>{companion.heroLine}</p><p className="v39-hero-hint">{ui.mapHint}</p></div>
        <div className="v39-hero-duo"><GameCharacter cosmetics={progress.cosmetics}/><Punto/></div>
      </section>
      <section className="v39-stats-strip" aria-label={ui.practiceStats}>
        <div><small>{ui.level}</small><strong>{playerLevel}</strong><span>{progress.experience} XP</span></div>
        <div><small>{ui.coins}</small><strong>◈ {progress.coins}</strong><span>{ui.firstWinOnly}</span></div>
        <div><small>{ui.stars}</small><strong>★ {progress.stars}</strong><span>{latestLevel}/{V39_LEVEL_COUNT}</span></div>
        <div><small>{ui.streak}</small><strong>✦ {progress.currentStreak}</strong><span>{practiceTotal ? ui.accuracy + ': ' + Math.round(progress.totalCorrect / practiceTotal * 100) + '%' : ui.noGamesYet}</span></div>
      </section>
      {activeRun?.status === 'in-progress' && <div className="v39-resume-banner"><GameCharacter cosmetics={progress.cosmetics}/><div><strong>{ui.resume} · {questionModeLabel(activeRun.mode, workspace.id)}</strong><span>{activeRun.kind === 'board' ? ui.level + ' ' + activeRun.level : ui.freePractice} · {activeRun.lives}/{activeRun.maxLives} {ui.lives}</span></div><div className="v39-resume-actions"><button type="button" className="v39-button secondary" onClick={abandonRun}>{ui.abandon}</button><button type="button" className="v39-button primary" onClick={() => setScreen('play')}>{ui.resume} →</button></div></div>}
      {message && <p className="v39-inline-message" role="status">{message}</p>}
      {PREVIEW_MODE && <p className="v39-preview-note" role="note">Vista previa: todos los niveles abiertos y monedas de sobra. Esto no aparece en la demo pública.</p>}
      <V39Board languageId={workspace.id} progress={progress} cosmetics={progress.cosmetics} onStart={startLevel} unlockAll={PREVIEW_MODE}/>
      <section className="v39-notebook" aria-labelledby="v39-notebook-title">
        <div><h2 id="v39-notebook-title">✎ {notebook.title}</h2>
          <p>{progress.reviewWordIds.length ? notebook.count.replace('{count}', String(progress.reviewWordIds.length)) + '. ' + notebook.note : notebook.empty}</p></div>
        {progress.reviewWordIds.length > 0 && <button type="button" className="v39-button primary" onClick={startReview} disabled={activeRun?.status === 'in-progress'}>{notebook.review} →</button>}
      </section>
      <section className="v39-character-section">
        <header><div><span className="v39-eyebrow">VIRA</span><h2>Personalizá tu apariencia</h2></div><button type="button" className="v39-text-button" aria-expanded={showCharacters} onClick={() => setShowCharacters(!showCharacters)}>{showCharacters ? '−' : '+'}</button></header>
        {showCharacters && <div className="v39-customizer"><div className="v39-character-preview"><GameCharacter cosmetics={progress.cosmetics}/><strong>Vira</strong></div><div className="v39-cosmetic-controls">{(['head', 'outfit', 'accessory'] as const).map((slot) => <label key={slot}><span>{slot === 'head' ? 'Sombrero' : slot === 'outfit' ? 'Ropa' : 'Accesorio'}</span><select value={progress.cosmetics[slot]} disabled={activeRun?.status === 'in-progress'} onChange={(event) => selectCosmetic(slot, event.target.value as typeof equippedPerk)}>{characterIds.map((id) => <option key={id} value={id}>{cosmeticLabels[id]}</option>)}</select></label>)}</div></div>}
        <div className="v39-perk-section"><span className="v39-eyebrow">HABILIDAD EQUIPADA</span><p>La habilidad se guarda por separado de la apariencia.</p><div className="v39-character-grid">{characterIds.map((id) => {
          const detail = characterDetails[id][workspace.id], selected = equippedPerk === id
          return <button type="button" key={id} className={'v39-character-card ' + (selected ? 'selected' : '')} aria-pressed={selected} disabled={activeRun?.status === 'in-progress'} onClick={() => selectPerk(id)}>
            <strong>{detail.ability}</strong><small>{detail.description}</small>{selected && <em>{ui.selected}</em>}
          </button>
        })}</div></div>
      </section>
      <section className="v39-practice-panel">
        <div><span className="v39-eyebrow">{ui.freePractice}</span><h2>{ui.chooseMode}</h2><p>10 actividades · sin recompensas de nivel · datos del espacio {workspace.id}</p></div>
        <label className="v39-mode-select">{ui.chooseMode}<select value={selectedMode} onChange={(event) => setSelectedMode(event.target.value as VocabularyGameMode)} disabled={activeRun?.status === 'in-progress'}>
          {(['immersion','meaning','synonym','antonym','complete','scramble','memory','intruder','order','grammar','listening','conjugation'] as VocabularyGameMode[]).map((mode) => <option key={mode} value={mode}>{questionModeLabel(mode, workspace.id)}</option>)}
        </select></label>
        {activeRun?.status === 'in-progress' && <p className="v39-locked-note">{ui.lockedByRun}</p>}
        <button type="button" className="v39-button primary" onClick={startPractice} disabled={activeRun?.status === 'in-progress'}>{ui.startPractice} →</button>
      </section>
      {workspace.id === 'es-AR' && workspace.variantId === 'es-AR' && workspace.studyLevel === 'A1' && <section className="v39-academy-link">
        <div><span>▤</span><div><strong>{ui.academic}</strong><small>{ui.academicText}</small></div></div>
        <button type="button" className="v39-button secondary" onClick={() => onNavigate('learning')}>Ir a la lección →</button>
      </section>}
    </>}

    {screen === 'play' && activeRun?.status === 'in-progress' && currentQuestion && <section className={'v39-play-screen' + (inDungeon ? ' is-dungeon' : '')}>
      <div className="v39-play-heading"><button className="v39-text-button" type="button" onClick={leaveRun}>← {ui.returnMap}</button><div><span className="v39-eyebrow">{activeRun.kind === 'board' ? (isBossLevel(activeRun.level ?? 0) ? ui.boss : ui.level + ' ' + activeRun.level) : ui.freePractice}</span><strong>{questionModeLabel(activeRun.mode, workspace.id)}</strong></div><div className="v39-lives" aria-label={activeRun.lives + ' ' + ui.lives}>{'♥'.repeat(activeRun.lives)}<i>{'♡'.repeat(activeRun.maxLives - activeRun.lives)}</i></div></div>
      <div className="v39-progress-track"><span style={{ transform: `translateX(${Math.round((activeRun.questionIndex / activeRun.questionIds.length) * 100) - 100}%)` }}/></div>
      <div className="v39-progress-label"><span>{activeRun.questionIndex + 1} / {activeRun.questionIds.length}</span><span>{activeRun.kind === 'board' ? ui.level + ' ' + activeRun.level + (isBossLevel(activeRun.level ?? 0) ? ' · ' + ui.bossIntro : '') : ui.freePractice}</span></div>
      {inDungeon && <div className="v39-boss" aria-hidden="true">
        <i className="v39-torch" /><BossFigure hurt={activeRun.questionIndex} /><i className="v39-torch" />
        <div className="v39-boss-hp"><span style={{ transform: `scaleX(${1 - activeRun.questionIndex / activeRun.questionIds.length})` }} /></div>
      </div>}
      <div className={'v39-duo is-' + puntoMood} aria-live="polite"><GameCharacter cosmetics={progress.cosmetics}/><Punto mood={puntoMood}/><p className="v39-punto-bubble">{puntoLine(workspace.id, puntoMood, puntoTurn)}</p></div>
      <V39ActivityStage key={activeRun.id + '-' + currentQuestion.id} question={currentQuestion} run={activeRun} languageId={workspace.id} variantId={activeRun.variantId} translateTo={progress.translationTargetLanguageId} skillHint={skillMessage} onDraft={saveDraft} onSubmit={submitAnswer} onMemoryPair={memoryPair} onNext={nextQuestion} onGiveUp={() => submitAnswer('', true)} onUseSkill={useSkill}/>
      {saveStatus === 'error' && <p className="v39-save-error" role="alert">{ui.saveError}</p>}
      <div className="v39-translation-target"><label>{ui.translateTo}<select value={progress.translationTargetLanguageId} onChange={(event) => setTranslationTarget(event.target.value as LanguageId)}>{languageProfiles.filter((profile) => profile.id !== workspace.id).map((profile) => <option key={profile.id} value={profile.id}>{profile.name}</option>)}</select></label></div>
    </section>}

    {screen === 'result' && completedRun && <section className={'v39-result-panel ' + (completedRun.passed ? 'passed' : 'failed')}>
      <div className={'v39-duo is-result is-' + (completedRun.passed ? 'correct' : 'wrong')}><GameCharacter cosmetics={progress.cosmetics}/><Punto mood={completedRun.passed ? 'correct' : 'wrong'}/>
        <p className="v39-punto-bubble">{completedRun.kind === 'practice' ? companion.practice : completedRun.passed ? companion.passed : companion.failed}</p></div>
      <span className="v39-eyebrow">{completedRun.kind === 'practice' ? ui.freePractice : isBossLevel(completedRun.level ?? 0) ? ui.boss : ui.level + ' ' + completedRun.level}</span>
      <h1>{completedRun.kind === 'practice' ? ui.practiceStats : completedRun.passed ? ui.pass : ui.fail}</h1>
      <p>{completedRun.correct + completedRun.incorrect ? ui.accuracy + ': ' + Math.round((completedRun.accuracy ?? 0) * 100) + '%' : ui.noGamesYet} · ✓ {completedRun.correct} · ✗ {completedRun.incorrect}</p>
      {completedRun.kind === 'board' && completedRun.passed && <div className="v39-result-rewards">
        <div><strong>+20 XP</strong><span>{ui.experience}</span></div><div><strong>+20 ◈</strong><span>{ui.coins}</span></div><div><strong>+{(completedRun.level ?? 0) % 6 === 0 ? 3 : 1} ★</strong><span>{ui.stars}</span></div>
      </div>}
      {completedRun.kind === 'board' && !completedRun.passed && <p>{ui.required}</p>}
      {completedRun.kind === 'practice' && <p>{ui.firstWinOnly}</p>}
      <div className="v39-result-actions"><button type="button" className="v39-button secondary" onClick={resetScreenToMap}>{ui.returnMap}</button>
        {completedRun.status === 'failed' && <button type="button" className="v39-button primary" onClick={retryFailed}>{ui.retry} →</button>}
      </div>
    </section>}
  </div>
}
