import { BaseLanguagePicker } from './features/onboarding/BaseLanguagePicker'
import { BASE_LANGUAGE_OPEN, getBaseLanguage, setBaseLanguage, studyLanguageFor, translationTargetFor } from './features/onboarding/baseLanguage.ts'
import { useCallback, useEffect, useState } from 'react'
import { navigation, viewCopy } from './app/navigation'
import { TopBar } from './components/TopBar'
import { Splash } from './components/Splash'
import { SayFromLink } from './features/speak/SayFromLink'
import { readSayLink } from './features/speak/sayLink'
import { holdIncoming, readEmptyIncoming, readIncoming, requestClaudeReview } from './features/share/incomingText.ts'
import { prefersReducedMotion } from './lib/motion'
import { confirmLeave } from './app/confirm.ts'
import { Dashboard } from './features/dashboard/Dashboard'
import { LearningView } from './features/learning/LearningView'
import { WordFeedView } from './features/words/WordFeedView'
import { TenseLabView } from './features/tense-lab/TenseLabView'
import { ArticleLabView } from './features/article-lab/ArticleLabView'
import { AdventureV39View } from './features/game/v39/AdventureV39View'
import { localDayKey, recordAcademicCompletion } from './features/game/progression.ts'
import { TranslatorView } from './features/translator/TranslatorView'
import { CorrectorView } from './features/corrector/CorrectorView'
import { LibraryView } from './features/library/LibraryView'
import { LanguageSettings } from './features/languages/LanguageSettings'
import { displayLanguageName, loadAppData, saveAppData } from './features/languages/storage'
import type { AppData, LanguageId, LanguageWorkspace, LearningModule, LearningSession, LibraryResource, RegionalVariantId, StudyLevel, ViewId } from './features/languages/types'
import './App.css'
import './styles/design-system.css'
import './styles/theme.css'
import './styles/nested-radius.css'
import './styles/motion.css'
function App() {
  // Al abrir la app el logo hace su animación completa; con movimiento reducido se entra directo.
  const [splash, setSplash] = useState(() => !prefersReducedMotion() && !readSayLink(location.hash) && !readIncoming(location.hash) && !readEmptyIncoming(location.hash))
  const closeSplash = useCallback(() => setSplash(false), [])
  const [data, setData] = useState<AppData>(() => loadAppData())
  const [saveStatus, setSaveStatus] = useState<'saving' | 'saved' | 'error'>('saved')
  const [activeView, setActiveView] = useState<ViewId>('dashboard')
  const [settingsLanguageId, setSettingsLanguageId] = useState<LanguageId | null>(null)
  const [baseLanguage, setBase] = useState<LanguageId | null>(() => getBaseLanguage())
  const [pickingBase, setPickingBase] = useState(() => getBaseLanguage() === null)
  // Texto elegido en otra app («Traducir/Corregir con Vocably» en Android): abre esa pantalla con el texto cargado.
  const [incomingKey, setIncomingKey] = useState(0)
  useEffect(() => {
    const check = () => {
      // Sin texto (el «Escribir» del widget): abre la pantalla vacía, lista para escribir.
      const empty = readEmptyIncoming(location.hash)
      if (empty) {
        history.replaceState(null, '', location.pathname + location.search)
        setSplash(false)
        if (empty === 'corregir') requestClaudeReview()
        setActiveView(empty === 'traducir' ? 'translator' : 'corrector')
        setIncomingKey((key) => key + 1)
        return
      }
      const incoming = readIncoming(location.hash)
      if (!incoming) return
      holdIncoming(incoming)
      if (incoming.kind === 'corregir') requestClaudeReview()
      history.replaceState(null, '', location.pathname + location.search)
      setSplash(false)
      setActiveView(incoming.kind === 'traducir' ? 'translator' : 'corrector')
      setIncomingKey((key) => key + 1)
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])
  useEffect(() => {
    const open = () => setPickingBase(true)
    window.addEventListener(BASE_LANGUAGE_OPEN, open)
    return () => window.removeEventListener(BASE_LANGUAGE_OPEN, open)
  }, [])
  /** Guarda el idioma base y lo aplica: traducciones de cada espacio en ese idioma y, si hacía falta, otro idioma para estudiar. */
  function confirmBaseLanguage(id: LanguageId) {
    setBaseLanguage(id); setBase(id); setPickingBase(false)
    updateData((current) => ({
      ...current, activeLanguageId: studyLanguageFor(current.activeLanguageId, id),
      workspaces: current.workspaces.map((workspace) => ({ ...workspace, gameProgress: { ...workspace.gameProgress, vocabulary: { ...workspace.gameProgress.vocabulary, translationTargetLanguageId: translationTargetFor(workspace.id, id) } } })),
    }))
  }
  const activeWorkspace = data.workspaces.find((item) => item.id === data.activeLanguageId) ?? data.workspaces[0]
  const settingsWorkspace = data.workspaces.find((item) => item.id === settingsLanguageId) ?? null
  function updateData(updater: (current: AppData) => AppData) { const next = updater(data); setData(next); setSaveStatus(saveAppData(next) ? 'saved' : 'error') }
  function updateWorkspace(id: LanguageId, updater: (workspace: LanguageWorkspace) => LanguageWorkspace) { updateData((current) => ({ ...current, workspaces: current.workspaces.map((workspace) => workspace.id === id ? updater(workspace) : workspace) })) }
  function hasIncompleteSession(workspace: LanguageWorkspace) { return workspace.learningSessions.some((session) => session.status === 'in-progress') }
  function hasIncompleteGame(workspace: LanguageWorkspace) { return workspace.gameProgress.sessions.some((session) => session.status === 'in-progress') || workspace.gameProgress.vocabulary.activeRun?.status === 'in-progress' }
  function navigate(view: ViewId) {
    if (activeView === 'learning' && view !== 'learning' && hasIncompleteSession(activeWorkspace) && !confirmLeave('La lección está incompleta. El progreso guardado se conservará y podrás retomarla. ¿Querés salir?')) return
    if (activeView === 'adventure' && view !== 'adventure' && hasIncompleteGame(activeWorkspace) && !confirmLeave('El desafío está en curso. El progreso guardado se conservará y podrás retomarlo. ¿Querés salir?')) return
    setActiveView(view)
  }
  function selectLanguage(id: LanguageId, openLearning = true) {
    if (activeView === 'learning' && hasIncompleteSession(activeWorkspace) && id !== activeWorkspace.id && !confirmLeave('La lección está incompleta. El progreso guardado se conservará y podrás retomarla. ¿Querés cambiar de idioma?')) return
    if (activeView === 'adventure' && hasIncompleteGame(activeWorkspace) && id !== activeWorkspace.id && !confirmLeave('El desafío está en curso. El progreso guardado se conservará y podrás retomarlo. ¿Querés cambiar de idioma?')) return
    updateData((current) => ({ ...current, activeLanguageId: id })); if (openLearning && activeView === 'dashboard') setActiveView('learning')
  }
  function selectVariant(languageId: LanguageId, variantId: RegionalVariantId) {
    const target = data.workspaces.find((workspace) => workspace.id === languageId)
    if (activeView === 'learning' && languageId === activeWorkspace.id && target?.variantId !== variantId && hasIncompleteSession(activeWorkspace) && !confirmLeave('La lección está incompleta. El progreso guardado se conservará para retomarla. ¿Querés cambiar de variante?')) return
    if (activeView === 'adventure' && languageId === activeWorkspace.id && target?.variantId !== variantId && hasIncompleteGame(activeWorkspace) && !confirmLeave('El desafío está en curso. El progreso se conservará. ¿Querés cambiar de variante?')) return
    updateWorkspace(languageId, (workspace) => ({ ...workspace, variantId }))
  }
  function selectStudyLevel(languageId: LanguageId, studyLevel: StudyLevel) {
    if (activeView === 'learning' && languageId === activeWorkspace.id && activeWorkspace.studyLevel !== studyLevel && hasIncompleteSession(activeWorkspace) && !confirmLeave('La lección está incompleta. El progreso guardado se conservará para retomarla. ¿Querés cambiar de nivel?')) return
    if (activeView === 'adventure' && languageId === activeWorkspace.id && activeWorkspace.studyLevel !== studyLevel && hasIncompleteGame(activeWorkspace) && !confirmLeave('El desafío está en curso. El progreso se conservará. ¿Querés cambiar de nivel?')) return
    updateWorkspace(languageId, (workspace) => ({ ...workspace, studyLevel }))
  }
  function saveLearningSession(session: LearningSession) { updateWorkspace(session.languageId, (workspace) => {
    const learningSessions = workspace.learningSessions.some((item) => item.id === session.id) ? workspace.learningSessions.map((item) => item.id === session.id ? session : item) : [...workspace.learningSessions, session]
    const gameProgress = session.status === 'completed' && session.mode === 'full'
      ? recordAcademicCompletion(workspace.gameProgress, session.lessonId, localDayKey(session.completedAt ?? new Date().toISOString()))
      : workspace.gameProgress
    return { ...workspace, learningSessions, gameProgress }
  }) }
  function deleteLearningSession(languageId: LanguageId, sessionId: string) { updateWorkspace(languageId, (workspace) => ({ ...workspace, learningSessions: workspace.learningSessions.filter((item) => item.id !== sessionId) })) }
  function updateVocabularyProgress(languageId: LanguageId, vocabulary: LanguageWorkspace['gameProgress']['vocabulary']) { updateWorkspace(languageId, (workspace) => ({ ...workspace, gameProgress: { ...workspace.gameProgress, vocabulary } })) }
  function addModule(module: LearningModule) { updateWorkspace(module.languageId, (workspace) => ({ ...workspace, modules: [...workspace.modules, module] })) }
  function addResource(resource: LibraryResource) { updateWorkspace(resource.languageId, (workspace) => ({ ...workspace, resources: [...workspace.resources, resource] })) }
  const copy = viewCopy[activeView]; const currentNav = navigation.find((item) => item.id === activeView)
  return <div className="app-shell">{splash && <Splash onDone={closeSplash} />}{pickingBase && <BaseLanguagePicker initial={baseLanguage} canClose={baseLanguage !== null} onConfirm={confirmBaseLanguage} onClose={() => setPickingBase(false)} />}<a className="vb-skip" href="#contenido">Saltar al contenido</a><div className="vb-app"><TopBar activeView={activeView} activeLanguageId={data.activeLanguageId} workspaces={data.workspaces} saveStatus={saveStatus} onNavigate={navigate} onSelectLanguage={(id) => selectLanguage(id, false)} /><main className="main-area" id="contenido" tabIndex={-1}><div className="page-content">{activeView !== 'dashboard' && <div className="page-heading"><div><div className="eyebrow">{`${currentNav?.label.toUpperCase()} · ${displayLanguageName(activeWorkspace).toUpperCase()}`}</div><h1>{copy.title}</h1><p>{copy.subtitle}</p></div><button className="language-switch" onClick={() => setSettingsLanguageId(activeWorkspace.id)} aria-label={`Configurar ${displayLanguageName(activeWorkspace)} y su variante`}><span aria-hidden="true">⚙</span> Configurar idioma</button></div>}{activeView === 'dashboard' && <Dashboard workspaces={data.workspaces} activeLanguageId={data.activeLanguageId} onSelectLanguage={selectLanguage} onConfigureLanguage={setSettingsLanguageId} onNavigate={navigate} onResumeLearning={(languageId) => { updateData((current) => ({ ...current, activeLanguageId: languageId })); setActiveView('learning') }} />}{activeView === 'adventure' && <AdventureV39View workspace={activeWorkspace} workspaces={data.workspaces} saveStatus={saveStatus} onSelectLanguage={selectLanguage} onSelectVariant={selectVariant} onUpdateVocabulary={updateVocabularyProgress} onNavigate={navigate} />}{activeView === 'learning' && <LearningView workspace={activeWorkspace} workspaces={data.workspaces} saveStatus={saveStatus} onAddModule={addModule} onSelectLanguage={selectLanguage} onSelectVariant={selectVariant} onSelectLevel={selectStudyLevel} onSaveSession={saveLearningSession} onDeleteSession={deleteLearningSession} onNavigate={navigate} />}{activeView === 'words' && <WordFeedView key={activeWorkspace.id} workspace={activeWorkspace} workspaces={data.workspaces} onUpdateVocabulary={updateVocabularyProgress} />}
{activeView === 'tense-lab' && <TenseLabView workspace={activeWorkspace} />}{activeView === 'article-lab' && <ArticleLabView key={activeWorkspace.id} workspace={activeWorkspace} />}{activeView === 'translator' && <TranslatorView key={data.activeLanguageId + ':' + incomingKey} workspaces={data.workspaces} activeLanguageId={data.activeLanguageId} />}{activeView === 'corrector' && <CorrectorView key={activeWorkspace.id + ':' + incomingKey} workspace={activeWorkspace} workspaces={data.workspaces} />}{activeView === 'library' && <LibraryView workspace={activeWorkspace} onAddResource={addResource} />}</div></main><footer className="app-footer"><span>Vocably · Sistema lingüístico en desarrollo.</span></footer></div>{settingsWorkspace && <LanguageSettings workspace={settingsWorkspace} onClose={() => setSettingsLanguageId(null)} onSelectVariant={selectVariant} />}<SayFromLink /></div>
}
export default App
