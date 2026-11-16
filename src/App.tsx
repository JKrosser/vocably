import { useState } from 'react'
import { navigation, viewCopy } from './app/navigation'
import { Sidebar } from './components/Sidebar'
import { Dashboard } from './features/dashboard/Dashboard'
import { LearningView } from './features/learning/LearningView'
import { AdventureView } from './features/game/AdventureView'
import { applyNodeReward, localDayKey, recordAcademicCompletion, upsertGameSession } from './features/game/progression.ts'
import { getGameNode } from './features/game/content/es-ar-a1.ts'
import { TranslatorView } from './features/translator/TranslatorView'
import { CorrectorView } from './features/corrector/CorrectorView'
import { LibraryView } from './features/library/LibraryView'
import { LanguageSettings } from './features/languages/LanguageSettings'
import { displayLanguageName, displayLanguageSlot, loadAppData, saveAppData } from './features/languages/storage'
import type { AppData, GameSession, LanguageId, LanguageWorkspace, LearningModule, LearningSession, LibraryResource, RegionalVariantId, StudyLevel, ViewId } from './features/languages/types'
import './App.css'
import './styles/design-system.css'
function App() {
  const [data, setData] = useState<AppData>(() => loadAppData())
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'error'>('saved')
  const [activeView, setActiveView] = useState<ViewId>('dashboard')
  const [settingsLanguageId, setSettingsLanguageId] = useState<LanguageId | null>(null)
  const activeWorkspace = data.workspaces.find((item) => item.id === data.activeLanguageId) ?? data.workspaces[0]
  const settingsWorkspace = data.workspaces.find((item) => item.id === settingsLanguageId) ?? null
  function updateData(updater: (current: AppData) => AppData) { const next = updater(data); setData(next); setSaveStatus(saveAppData(next) ? 'saved' : 'error') }
  function updateWorkspace(id: LanguageId, updater: (workspace: LanguageWorkspace) => LanguageWorkspace) { updateData((current) => ({ ...current, workspaces: current.workspaces.map((workspace) => workspace.id === id ? updater(workspace) : workspace) })) }
  function hasIncompleteSession(workspace: LanguageWorkspace) { return workspace.learningSessions.some((session) => session.status === 'in-progress') }
  function hasIncompleteGame(workspace: LanguageWorkspace) { return workspace.gameProgress.sessions.some((session) => session.status === 'in-progress') }
  function navigate(view: ViewId) {
    if (activeView === 'learning' && view !== 'learning' && hasIncompleteSession(activeWorkspace) && !window.confirm('La lección está incompleta. El progreso guardado se conservará y podrás retomarla. ¿Querés salir?')) return
    if (activeView === 'adventure' && view !== 'adventure' && hasIncompleteGame(activeWorkspace) && !window.confirm('El desafío está en curso. El progreso guardado se conservará y podrás retomarlo. ¿Querés salir?')) return
    setActiveView(view)
  }
  function selectLanguage(id: LanguageId) {
    if (activeView === 'learning' && hasIncompleteSession(activeWorkspace) && id !== activeWorkspace.id && !window.confirm('La lección está incompleta. El progreso guardado se conservará y podrás retomarla. ¿Querés cambiar de idioma?')) return
    if (activeView === 'adventure' && hasIncompleteGame(activeWorkspace) && id !== activeWorkspace.id && !window.confirm('El desafío está en curso. El progreso guardado se conservará y podrás retomarlo. ¿Querés cambiar de idioma?')) return
    updateData((current) => ({ ...current, activeLanguageId: id })); if (activeView === 'dashboard') setActiveView('learning')
  }
  function selectVariant(languageId: LanguageId, variantId: RegionalVariantId) {
    const target = data.workspaces.find((workspace) => workspace.id === languageId)
    if (activeView === 'learning' && languageId === activeWorkspace.id && target?.variantId !== variantId && hasIncompleteSession(activeWorkspace) && !window.confirm('La lección está incompleta. El progreso guardado se conservará para retomarla. ¿Querés cambiar de variante?')) return
    if (activeView === 'adventure' && languageId === activeWorkspace.id && target?.variantId !== variantId && hasIncompleteGame(activeWorkspace) && !window.confirm('El desafío está en curso. El progreso se conservará. ¿Querés cambiar de variante?')) return
    updateWorkspace(languageId, (workspace) => ({ ...workspace, variantId }))
  }
  function selectStudyLevel(languageId: LanguageId, studyLevel: StudyLevel) {
    if (activeView === 'learning' && languageId === activeWorkspace.id && activeWorkspace.studyLevel !== studyLevel && hasIncompleteSession(activeWorkspace) && !window.confirm('La lección está incompleta. El progreso guardado se conservará para retomarla. ¿Querés cambiar de nivel?')) return
    if (activeView === 'adventure' && languageId === activeWorkspace.id && activeWorkspace.studyLevel !== studyLevel && hasIncompleteGame(activeWorkspace) && !window.confirm('El desafío está en curso. El progreso se conservará. ¿Querés cambiar de nivel?')) return
    updateWorkspace(languageId, (workspace) => ({ ...workspace, studyLevel }))
  }
  function saveLearningSession(session: LearningSession) { updateWorkspace(session.languageId, (workspace) => {
    const learningSessions = workspace.learningSessions.some((item) => item.id === session.id) ? workspace.learningSessions.map((item) => item.id === session.id ? session : item) : [...workspace.learningSessions, session]
    const gameProgress = session.status === 'completed' && session.mode === 'full'
      ? recordAcademicCompletion(workspace.gameProgress, session.lessonId, localDayKey(session.completedAt ?? new Date().toISOString()))
      : workspace.gameProgress
    return { ...workspace, learningSessions, gameProgress }
  }) }
  function saveGameSession(session: GameSession) { updateWorkspace(session.languageId, (workspace) => {
    let gameProgress = upsertGameSession(workspace.gameProgress, session)
    if (session.status === 'completed') {
      const node = getGameNode(session.nodeId)
      if (node) gameProgress = applyNodeReward(gameProgress, session, node, localDayKey(session.completedAt ?? new Date().toISOString()))
    }
    return { ...workspace, gameProgress }
  }) }
  function updateGameProgress(gameProgress: LanguageWorkspace['gameProgress']) { updateWorkspace(activeWorkspace.id, (workspace) => ({ ...workspace, gameProgress })) }
  function addModule(module: LearningModule) { updateWorkspace(module.languageId, (workspace) => ({ ...workspace, modules: [...workspace.modules, module] })) }
  function addResource(resource: LibraryResource) { updateWorkspace(resource.languageId, (workspace) => ({ ...workspace, resources: [...workspace.resources, resource] })) }
  const copy = viewCopy[activeView]; const currentNav = navigation.find((item) => item.id === activeView)
  return <div className="app-shell"><Sidebar activeView={activeView} activeLanguageId={data.activeLanguageId} workspaces={data.workspaces} onNavigate={navigate} onSelectLanguage={selectLanguage} /><main className="main-area"><header className="topbar"><div className="breadcrumb"><span>VOCABLY</span><i>/</i><strong>{currentNav?.label}</strong>{activeView !== 'dashboard' && <><i>/</i><span className="breadcrumb-language">{displayLanguageName(activeWorkspace)}</span></>}</div><div className="topbar-actions"><span className={`save-status ${saveStatus === 'error' ? 'save-status-error' : ''}`} role="status"><i /> {saveStatus === 'saving' ? 'Guardando…' : saveStatus === 'saved' ? 'Guardado en este dispositivo' : 'No se pudo guardar'}</span><button className="avatar-button" aria-label="Espacio personal">V</button></div></header><div className="page-content"><div className="page-heading"><div><div className="eyebrow">{activeView === 'dashboard' ? 'TU ESPACIO VOCABLY' : `VOCABLY / ${currentNav?.label.toUpperCase()}`}</div><h1>{copy.title}</h1><p>{copy.subtitle}</p></div>{activeView !== 'dashboard' && <button className="language-switch" onClick={() => setSettingsLanguageId(activeWorkspace.id)} aria-label={`Configurar ${displayLanguageName(activeWorkspace)} y su variante`}><span className="language-number">{String(displayLanguageSlot(activeWorkspace.id)).padStart(2, '0')}</span><span><small>IDIOMA ACTIVO</small><strong>{displayLanguageName(activeWorkspace)}</strong></span><span className="switch-chevron">⌄</span></button>}</div>{activeView === 'dashboard' && <Dashboard workspaces={data.workspaces} activeLanguageId={data.activeLanguageId} onSelectLanguage={selectLanguage} onConfigureLanguage={setSettingsLanguageId} onNavigate={navigate} onResumeLearning={(languageId) => { updateData((current) => ({ ...current, activeLanguageId: languageId })); setActiveView('learning') }} />}{activeView === 'adventure' && <AdventureView workspace={activeWorkspace} saveStatus={saveStatus} onSaveSession={saveGameSession} onUpdateProgress={updateGameProgress} onNavigate={navigate} />}{activeView === 'learning' && <LearningView workspace={activeWorkspace} workspaces={data.workspaces} saveStatus={saveStatus} onAddModule={addModule} onSelectLanguage={selectLanguage} onSelectVariant={selectVariant} onSelectLevel={selectStudyLevel} onSaveSession={saveLearningSession} onNavigate={navigate} />}{activeView === 'translator' && <TranslatorView key={data.activeLanguageId} workspaces={data.workspaces} activeLanguageId={data.activeLanguageId} />}{activeView === 'corrector' && <CorrectorView workspace={activeWorkspace} />}{activeView === 'library' && <LibraryView workspace={activeWorkspace} onAddResource={addResource} />}</div><footer className="app-footer"><span>VOCABLY <i>©</i> 2026</span><span>Una base flexible para tu forma de aprender.</span><button onClick={() => setSettingsLanguageId(activeWorkspace.id)}>Configurar {displayLanguageName(activeWorkspace)} <span>→</span></button></footer></main>{settingsWorkspace && <LanguageSettings workspace={settingsWorkspace} onClose={() => setSettingsLanguageId(null)} onSelectVariant={selectVariant} />}</div>
}
export default App
