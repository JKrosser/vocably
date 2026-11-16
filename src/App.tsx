import { useEffect, useState } from 'react'
import { navigation, viewCopy } from './app/navigation'
import { Sidebar } from './components/Sidebar'
import { Dashboard } from './features/dashboard/Dashboard'
import { LearningView } from './features/learning/LearningView'
import { TranslatorView } from './features/translator/TranslatorView'
import { CorrectorView } from './features/corrector/CorrectorView'
import { LibraryView } from './features/library/LibraryView'
import { LanguageSettings } from './features/languages/LanguageSettings'
import { displayLanguageName, displayLanguageSlot, loadAppData, saveAppData } from './features/languages/storage'
import type { AppData, LanguageId, LanguageWorkspace, LearningModule, LibraryResource, RegionalVariantId, ViewId } from './features/languages/types'
import './App.css'
import './styles/design-system.css'
function App() {
  const [data, setData] = useState<AppData>(() => loadAppData())
  const [activeView, setActiveView] = useState<ViewId>('dashboard')
  const [settingsLanguageId, setSettingsLanguageId] = useState<LanguageId | null>(null)
  const activeWorkspace = data.workspaces.find((item) => item.id === data.activeLanguageId) ?? data.workspaces[0]
  const settingsWorkspace = data.workspaces.find((item) => item.id === settingsLanguageId) ?? null
  useEffect(() => saveAppData(data), [data])
  function updateData(updater: (current: AppData) => AppData) { setData((current) => updater(current)) }
  function updateWorkspace(id: LanguageId, updater: (workspace: LanguageWorkspace) => LanguageWorkspace) { updateData((current) => ({ ...current, workspaces: current.workspaces.map((workspace) => workspace.id === id ? updater(workspace) : workspace) })) }
  function selectLanguage(id: LanguageId) { updateData((current) => ({ ...current, activeLanguageId: id })); if (activeView === 'dashboard') setActiveView('learning') }
  function selectVariant(languageId: LanguageId, variantId: RegionalVariantId) { updateWorkspace(languageId, (workspace) => ({ ...workspace, variantId })) }
  function addModule(module: LearningModule) { updateWorkspace(module.languageId, (workspace) => ({ ...workspace, modules: [...workspace.modules, module] })) }
  function addResource(resource: LibraryResource) { updateWorkspace(resource.languageId, (workspace) => ({ ...workspace, resources: [...workspace.resources, resource] })) }
  const copy = viewCopy[activeView]; const currentNav = navigation.find((item) => item.id === activeView)
  return <div className="app-shell"><Sidebar activeView={activeView} activeLanguageId={data.activeLanguageId} workspaces={data.workspaces} onNavigate={setActiveView} onSelectLanguage={selectLanguage} /><main className="main-area"><header className="topbar"><div className="breadcrumb"><span>VOCABLY</span><i>/</i><strong>{currentNav?.label}</strong>{activeView !== 'dashboard' && <><i>/</i><span className="breadcrumb-language">{displayLanguageName(activeWorkspace)}</span></>}</div><div className="topbar-actions"><span className="save-status"><i /> Guardado localmente</span><button className="avatar-button" aria-label="Espacio personal">V</button></div></header><div className="page-content"><div className="page-heading"><div><div className="eyebrow">{activeView === 'dashboard' ? 'TU ESPACIO VOCABLY' : `VOCABLY / ${currentNav?.label.toUpperCase()}`}</div><h1>{copy.title}</h1><p>{copy.subtitle}</p></div>{activeView !== 'dashboard' && <button className="language-switch" onClick={() => setSettingsLanguageId(activeWorkspace.id)} aria-label={`Configurar ${displayLanguageName(activeWorkspace)} y su variante`}><span className="language-number">{String(displayLanguageSlot(activeWorkspace.id)).padStart(2, '0')}</span><span><small>IDIOMA ACTIVO</small><strong>{displayLanguageName(activeWorkspace)}</strong></span><span className="switch-chevron">⌄</span></button>}</div>{activeView === 'dashboard' && <Dashboard workspaces={data.workspaces} activeLanguageId={data.activeLanguageId} onSelectLanguage={selectLanguage} onConfigureLanguage={setSettingsLanguageId} onNavigate={setActiveView} />}{activeView === 'learning' && <LearningView workspace={activeWorkspace} onAddModule={addModule} />}{activeView === 'translator' && <TranslatorView key={data.activeLanguageId} workspaces={data.workspaces} activeLanguageId={data.activeLanguageId} />}{activeView === 'corrector' && <CorrectorView workspace={activeWorkspace} />}{activeView === 'library' && <LibraryView workspace={activeWorkspace} onAddResource={addResource} />}</div><footer className="app-footer"><span>VOCABLY <i>©</i> 2026</span><span>Una base flexible para tu forma de aprender.</span><button onClick={() => setSettingsLanguageId(activeWorkspace.id)}>Configurar {displayLanguageName(activeWorkspace)} <span>→</span></button></footer></main>{settingsWorkspace && <LanguageSettings workspace={settingsWorkspace} onClose={() => setSettingsLanguageId(null)} onSelectVariant={selectVariant} />}</div>
}
export default App
