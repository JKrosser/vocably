import type { LanguageId, LanguageWorkspace, ViewId } from '../features/languages/types'
import { displayLanguageName, displayLanguageSlot } from '../features/languages/storage'
import { navigation } from '../app/navigation'
type Props = { activeView: ViewId; activeLanguageId: LanguageId; workspaces: LanguageWorkspace[]; onNavigate: (view: ViewId) => void; onSelectLanguage: (id: LanguageId) => void }
export function Sidebar({ activeView, activeLanguageId, workspaces, onNavigate, onSelectLanguage }: Props) {
  return <aside className="sidebar">
    <button className="brand" onClick={() => onNavigate('dashboard')} aria-label="Ir al inicio"><span className="brand-mark">v.</span><span>vocably<span className="brand-period">.</span></span></button>
    <div className="sidebar-label">ESPACIO DE TRABAJO</div>
    <nav className="primary-nav" aria-label="Navegación principal">{navigation.map((item) => <button key={item.id} className={`nav-item ${activeView === item.id ? 'active' : ''}`} aria-label={item.label} onClick={() => onNavigate(item.id)}><span className="nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>{activeView === item.id && <span className="active-dot" />}</button>)}</nav>
    <div className="language-list-heading"><span className="sidebar-label">TUS IDIOMAS</span><span className="count-pill">05</span></div>
    <div className="language-list">{workspaces.map((workspace) => <button key={workspace.id} className={`language-nav ${activeLanguageId === workspace.id ? 'selected' : ''}`} onClick={() => onSelectLanguage(workspace.id)}><span className="language-number">{String(displayLanguageSlot(workspace.id)).padStart(2, '0')}</span><span className="language-nav-name">{displayLanguageName(workspace)}</span><span className="language-chevron">›</span></button>)}</div>
    <div className="sidebar-bottom"><div className="privacy-mark"><span>◈</span><div><strong>Tu espacio, a tu ritmo</strong><small>Sin reglas precargadas</small></div></div><div className="profile-row"><div className="profile-avatar">V</div><div><strong>Mi Vocably</strong><small>Espacio personal</small></div><span className="profile-menu">···</span></div></div>
  </aside>
}
