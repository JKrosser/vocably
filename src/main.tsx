import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { sendLanguage } from './features/assist/assistBridge.ts'
import { UI_LANGUAGE_CHANGED, startUiTranslation } from './i18n/dom.ts'
import { startUiSounds } from './lib/sound.ts'
import { installNativeSpeech } from './lib/nativeSpeech.ts'
import { readAutoLink, readMiniLink } from './features/mini/miniLink.ts'
import { AutoMiniWindow, MiniWindow } from './features/mini/MiniWindow.tsx'

installNativeSpeech()

startUiTranslation()
startUiSounds()
sendLanguage()
window.addEventListener(UI_LANGUAGE_CHANGED, () => sendLanguage())

// El widget de Android abre …/#mini=traducir en una ventanita: ahí va solo el dictado, sin la app entera.
const mini = readMiniLink(location.hash)
// El botón flotante manda …/#mini=auto: se decide acá si toca traducir o corregir.
const auto = mini ? null : readAutoLink(location.hash)

// App instalable (pantalla completa desde el ícono). Solo en la web publicada: no dentro de Claude, del APK ni en desarrollo.
const inFrame = (() => { try { return window.self !== window.top } catch { return true } })()
// La ventanita del widget comparte el almacenamiento con la app del APK: tampoco registra el service worker.
const inMiniWindow = mini !== null || auto !== null || 'VocablyMini' in window
const inApk = Boolean((window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.())
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol === 'https:' && !inFrame && !inApk && !inMiniWindow) {
  window.addEventListener('load', () => { void navigator.serviceWorker.register('./sw.js').catch(() => undefined) })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {mini ? <MiniWindow request={mini} /> : auto ? <AutoMiniWindow request={auto} /> : <App />}
  </StrictMode>,
)
