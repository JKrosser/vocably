import { useEffect, useState } from 'react'
import type { ViewId } from '../languages/types'
import { AboutPrototype, aboutLinkText } from '../about/AboutPrototype'
import './demo-intro.css'

const HASH = '#about'

/** Demo pública: un link al final del inicio que abre «Sobre este prototipo» dentro de la app (también con …/#about). */
export function DemoIntro({ onNavigate }: { onNavigate: (view: ViewId) => void }) {
  const [open, setOpen] = useState(() => typeof location !== 'undefined' && location.hash === HASH)
  useEffect(() => {
    const sync = () => setOpen(location.hash === HASH)
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const show = () => { history.replaceState(null, '', HASH); setOpen(true) }
  const hide = () => { history.replaceState(null, '', location.pathname + location.search); setOpen(false) }
  return <>
    <p className="demo-link"><button type="button" onClick={show}>{aboutLinkText()}</button></p>
    {open && <AboutPrototype onClose={hide} onNavigate={onNavigate} />}
  </>
}
