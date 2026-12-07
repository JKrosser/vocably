import { useRef, useState } from 'react'
import type { LanguageId, LanguageWorkspace, ViewId } from '../features/languages/types'
import { displayLanguageName } from '../features/languages/storage'
import { navigation } from '../app/navigation'
import { FeedbackButton } from '../features/feedback/FeedbackButton'
import { ClaudeConnectionButton } from '../features/claude/ClaudeConnectionButton'

type Props = {
  activeView: ViewId
  activeLanguageId: LanguageId
  workspaces: LanguageWorkspace[]
  saveStatus: 'saving' | 'saved' | 'error'
  onNavigate: (view: ViewId) => void
  onSelectLanguage: (id: LanguageId) => void
}

const languageCode = (id: LanguageId) => id.slice(0, 2).toUpperCase()

/** Cabecera al estilo Vocabulary Personal v3.9: marca, selector de idioma y navegación en una sola columna. */
const clockIcon = <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>

export function TopBar({ activeView, activeLanguageId, workspaces, saveStatus, onNavigate, onSelectLanguage }: Props) {
  const [hint, setHint] = useState<ViewId | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const longPressed = useRef(false)
  const startPress = (id: ViewId) => {
    longPressed.current = false
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => { longPressed.current = true; setHint(id) }, 420)
  }
  const endPress = () => {
    window.clearTimeout(timer.current)
    if (longPressed.current) timer.current = window.setTimeout(() => setHint(null), 1100)
  }
  return <header className="vb-top">
    <div className="vb-top-row">
      <button type="button" className="vb-brand" onClick={() => onNavigate('dashboard')} aria-label="Vocably, ir al inicio">vocably<span aria-hidden="true">.</span></button>
      <div className="vb-lang-switch" role="group" aria-label="Idioma para practicar">
        {workspaces.map((workspace) => {
          const active = workspace.id === activeLanguageId
          return <button type="button" key={workspace.id} className={active ? 'active' : ''} aria-pressed={active} aria-label={displayLanguageName(workspace)} title={displayLanguageName(workspace)} lang="es" onClick={() => onSelectLanguage(workspace.id)}>{languageCode(workspace.id)}</button>
        })}
      </div>
      <div className="vb-top-tools">
        <span className={'vb-save ' + (saveStatus === 'error' ? 'is-error' : '')} role="status"><i aria-hidden="true" />{saveStatus === 'saving' ? 'Guardando…' : saveStatus === 'saved' ? 'Guardado' : 'No se pudo guardar'}</span>
        <ClaudeConnectionButton />
        <FeedbackButton viewLabel={navigation.find((item) => item.id === activeView)?.label ?? 'Inicio'} languageLabel={displayLanguageName(workspaces.find((workspace) => workspace.id === activeLanguageId) ?? workspaces[0])} />
      </div>
    </div>
    <nav className="vb-nav" aria-label="Navegación principal">
      {navigation.filter((item) => item.id !== 'dashboard').map((item) => <button type="button" key={item.id} className={activeView === item.id ? 'active' : ''} aria-current={activeView === item.id ? 'page' : undefined} aria-label={item.label} title={item.label}
        onPointerDown={() => startPress(item.id)} onPointerUp={endPress} onPointerLeave={endPress} onPointerCancel={endPress} onContextMenu={(event) => event.preventDefault()}
        onClick={() => { if (longPressed.current) { longPressed.current = false; return } onNavigate(item.id) }}>
        <span aria-hidden="true">{item.id === 'tense-lab' ? clockIcon : item.icon}</span>
        {hint === item.id && <em role="tooltip">{item.label}</em>}
      </button>)}
    </nav>
  </header>
}
