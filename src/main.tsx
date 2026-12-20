import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { startUiTranslation } from './i18n/dom.ts'
import { startUiSounds } from './lib/sound.ts'
import { installNativeSpeech } from './lib/nativeSpeech.ts'

installNativeSpeech()

startUiTranslation()
startUiSounds()

// App instalable (pantalla completa desde el ícono). Solo en la web publicada: no dentro de Claude, del APK ni en desarrollo.
const inFrame = (() => { try { return window.self !== window.top } catch { return true } })()
const inApk = Boolean((window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.())
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol === 'https:' && !inFrame && !inApk) {
  window.addEventListener('load', () => { void navigator.serviceWorker.register('./sw.js').catch(() => undefined) })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
