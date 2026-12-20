import { useEffect, useMemo, useState } from 'react'
import { assistBridge } from './assistBridge.ts'
import './assist.css'

/**
 * Inicio, solo en la app Android: estado del botón flotante y acceso directo al ajuste de Accesibilidad donde
 * se activa. Al volver de Ajustes se vuelve a mirar si quedó activado.
 */
export function AssistCard() {
  const bridge = useMemo(() => assistBridge(), [])
  const [enabled, setEnabled] = useState(() => bridge?.enabled() ?? false)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    if (!bridge) return
    const check = () => { if (document.visibilityState === 'visible') setEnabled(bridge.enabled()) }
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    return () => { document.removeEventListener('visibilitychange', check); window.removeEventListener('focus', check) }
  }, [bridge])
  if (!bridge) return null
  if (enabled) {
    return <section className="assist-card is-on" aria-label="Botón flotante">
      <span className="assist-badge" aria-hidden="true">V</span>
      <p><strong>Botón flotante activado</strong><small>Aparece cuando escribís en WhatsApp o en cualquier app.</small></p>
      <button type="button" className="home-link" onClick={bridge.openSettings}>Ajustes</button>
    </section>
  }
  return <section className="assist-card" aria-labelledby="assist-title">
    <div className="assist-head">
      <span className="assist-badge" aria-hidden="true">V</span>
      <p><strong id="assist-title">Botón flotante</strong><small>Corregí y traducí mientras escribís en WhatsApp o en cualquier app.</small></p>
    </div>
    <button type="button" className="button assist-go" onClick={bridge.openSettings}>Activar en Accesibilidad <span aria-hidden="true">→</span></button>
    <p className="assist-steps">Ahí activá «Vocably: botón flotante». Si no lo ves, buscalo en «Apps instaladas».</p>
    {stuck
      ? <div className="assist-help">
          <p>Android bloquea este permiso en apps que no vienen de Play. Abrí los ajustes de Vocably, tocá los tres puntitos de arriba y elegí «Permitir ajustes restringidos». Después volvé y activalo.</p>
          <button type="button" className="button assist-alt" onClick={bridge.openAppSettings}>Abrir ajustes de Vocably</button>
        </div>
      : <button type="button" className="home-link assist-stuck" onClick={() => setStuck(true)}>No me deja activarlo</button>}
  </section>
}
