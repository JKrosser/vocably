import { setSoundsMuted, useSoundsMuted } from '../../lib/sound'
import './sound-toggle.css'

const onIcon = <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" /><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>
const offIcon = <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></svg>

/** Prende o apaga los soniditos de toda la app. Queda guardado en este dispositivo. */
export function SoundToggle() {
  const muted = useSoundsMuted()
  const label = muted ? 'Activar sonidos' : 'Silenciar sonidos'
  return <button type="button" className={'sound-toggle' + (muted ? ' is-muted' : '')} data-no-sound aria-pressed={!muted} aria-label={label} title={label} onClick={() => setSoundsMuted(!muted)}>{muted ? offIcon : onIcon}</button>
}
