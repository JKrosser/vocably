import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/motion'
import type { LanguageId, LanguageWorkspace, ViewId } from '../features/languages/types'
import { displayLanguageName } from '../features/languages/storage'
import { navigation } from '../app/navigation'
import { FeedbackButton } from '../features/feedback/FeedbackButton'
import { IS_PUBLIC_DEMO } from '../features/languages/services/claudeAssist.ts'
import { ClaudeConnectionButton } from '../features/claude/ClaudeConnectionButton'
import { VocablyLogo } from './VocablyLogo'
import { SoundToggle } from '../features/sound/SoundToggle'

type Props = {
  activeView: ViewId
  activeLanguageId: LanguageId
  workspaces: LanguageWorkspace[]
  saveStatus: 'saving' | 'saved' | 'error'
  onNavigate: (view: ViewId) => void
  onSelectLanguage: (id: LanguageId) => void
}

/** Nombres cortos para la fila del menú: siete recuadros angostos en un celular. */
const shortLabel: Partial<Record<ViewId, string>> = { learning: 'Cursos', 'tense-lab': 'Tiempos', translator: 'Traducir', corrector: 'Corregir', library: 'Recursos' }

/** Secciones que se abren desde el inicio y no ocupan un recuadro del menú (son siete columnas). */
const offMenu: ReadonlySet<ViewId> = new Set(['article-lab'])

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
  // Los nombres de las secciones se muestran al llegar al inicio y al deslizar hacia arriba; al rato se van
  // y el ícono ocupa todo el recuadro. Con movimiento reducido quedan siempre a la vista.
  const [labels, setLabels] = useState(true)
  const hideTimer = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (prefersReducedMotion()) return
    const show = () => {
      setLabels(true)
      window.clearTimeout(hideTimer.current)
      hideTimer.current = window.setTimeout(() => setLabels(false), 2800)
    }
    const hide = () => { window.clearTimeout(hideTimer.current); setLabels(false) }
    if (activeView === 'dashboard') show()
    let lastY = window.scrollY, touchY: number | null = null
    const onScroll = () => {
      const y = window.scrollY
      if (y < lastY - 6) show(); else if (y > lastY + 6) hide()
      lastY = y
    }
    // Arriba de todo no hay más scroll: el gesto se detecta con la rueda o el dedo.
    const onWheel = (event: WheelEvent) => { if (event.deltaY < 0 && window.scrollY <= 0) show() }
    const onTouchStart = (event: TouchEvent) => { touchY = event.touches[0]?.clientY ?? null }
    const onTouchMove = (event: TouchEvent) => {
      const y = event.touches[0]?.clientY
      if (touchY !== null && y !== undefined && y - touchY > 28 && window.scrollY <= 0) { show(); touchY = null }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      window.clearTimeout(hideTimer.current)
      window.removeEventListener('scroll', onScroll); window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart); window.removeEventListener('touchmove', onTouchMove)
    }
  }, [activeView])

  // Los siete nombres comparten un tamaño de letra: el más grande con el que el más largo entra en su recuadro.
  const navRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const fit = () => {
      const labels = [...nav.querySelectorAll<HTMLElement>('.vb-nav-in b')]
      if (!labels.length) return
      nav.style.setProperty('--nav-label', '11.5px')
      const ratio = Math.min(...labels.map((label) => (label.parentElement!.clientWidth - 1) / Math.max(1, label.scrollWidth)))
      nav.style.setProperty('--nav-label', Math.max(7, Math.floor(Math.min(1, ratio) * 115) / 10) + 'px')
    }
    fit()
    const resize = new ResizeObserver(fit); resize.observe(nav)
    // Si la interfaz cambia de idioma, los nombres cambian de largo.
    const texts = new MutationObserver(fit); texts.observe(nav, { subtree: true, characterData: true, childList: true })
    void document.fonts?.ready.then(fit)
    return () => { resize.disconnect(); texts.disconnect() }
  }, [])

  return <header className="vb-top">
    <div className="vb-top-row">
      <button type="button" className="vb-brand" onClick={() => onNavigate('dashboard')} aria-label="Vocably, ir al inicio"><VocablyLogo autoplay={false} /></button>
      <div className="vb-lang-switch" role="group" aria-label="Idioma para practicar">
        {workspaces.map((workspace) => {
          const active = workspace.id === activeLanguageId
          return <button type="button" key={workspace.id} className={active ? 'active' : ''} aria-pressed={active} aria-label={displayLanguageName(workspace)} title={displayLanguageName(workspace)} lang="es" onClick={() => onSelectLanguage(workspace.id)}>{languageCode(workspace.id)}</button>
        })}
      </div>
      <div className="vb-top-tools">
        <span className={'vb-save ' + (saveStatus === 'error' ? 'is-error' : '')} role="status"><i aria-hidden="true" />{saveStatus === 'saving' ? 'Guardando…' : saveStatus === 'saved' ? 'Guardado' : 'No se pudo guardar'}</span>
        <ClaudeConnectionButton />
        <SoundToggle />
        {!IS_PUBLIC_DEMO && <FeedbackButton viewLabel={navigation.find((item) => item.id === activeView)?.label ?? 'Inicio'} languageLabel={displayLanguageName(workspaces.find((workspace) => workspace.id === activeLanguageId) ?? workspaces[0])} />}
      </div>
    </div>
    <nav ref={navRef} className={'vb-nav' + (labels ? '' : ' is-compact')} aria-label="Navegación principal">
      {navigation.filter((item) => item.id !== 'dashboard' && !offMenu.has(item.id)).map((item) => <button type="button" key={item.id} className={activeView === item.id ? 'active' : ''} aria-current={activeView === item.id ? 'page' : undefined} aria-label={item.label} title={item.label}
        onPointerDown={() => startPress(item.id)} onPointerUp={endPress} onPointerLeave={endPress} onPointerCancel={endPress} onContextMenu={(event) => event.preventDefault()}
        onClick={() => { if (longPressed.current) { longPressed.current = false; return } onNavigate(item.id) }}>
        <span className="vb-nav-in" aria-hidden="true"><span>{item.id === 'tense-lab' ? clockIcon : item.icon}</span><b>{shortLabel[item.id] ?? item.label}</b></span>
        {hint === item.id && !labels && <em role="tooltip">{item.label}</em>}
      </button>)}
    </nav>
  </header>
}
