import { useEffect, useRef, useState } from 'react'
import { CLAUDE_CHANGED, getApiKey, getApiModel, getClaudeConnection, setApiKey, setApiModel, testApiKey, type ApiModel, type ClaudeConnection } from '../languages/services/claudeAssist.ts'
import { useModalFocus } from '../../lib/motion'
import './claude-connection.css'

const labels: Record<ClaudeConnection | 'checking', string> = {
  checking: 'Conectando con Claude…',
  account: 'Claude conectado con tu cuenta',
  key: 'Claude conectado con tu clave de API',
  none: 'Sin conexión con Claude',
}

/** Botón de estado de la conexión con Claude y ventana para ver con qué cuenta se usa o cargar una clave propia. */
export function ClaudeConnectionButton() {
  const [state, setState] = useState<ClaudeConnection | 'checking'>('checking')
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState('')
  const [model, setModel] = useState<ApiModel>(getApiModel)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const modalRef = useRef<HTMLElement>(null)

  useEffect(() => {
    let alive = true
    const check = () => void getClaudeConnection().then((value) => { if (alive) setState(value) })
    check()
    window.addEventListener(CLAUDE_CHANGED, check)
    return () => { alive = false; window.removeEventListener(CLAUDE_CHANGED, check) }
  }, [])

  const close = () => { setOpen(false); setKey(''); setMessage('') }
  useModalFocus(modalRef, open, close)

  const saved = getApiKey()
  const save = async () => {
    const candidate = key.trim()
    if (!candidate || busy) return
    setBusy(true); setMessage('')
    const problem = await testApiKey(candidate)
    setBusy(false)
    if (problem) { setMessage(problem); return }
    setApiKey(candidate)
    setKey('')
    setMessage('✓ Clave guardada y probada.')
  }
  const remove = () => { setApiKey(''); setMessage('Clave quitada de este dispositivo.') }
  const chooseModel = (value: ApiModel) => { setModel(value); setApiModel(value) }

  return <>
    <button type="button" className={'cc-open is-' + state} onClick={() => setOpen(true)} aria-label={labels[state]} title={labels[state]}>
      <span aria-hidden="true">✦</span><i aria-hidden="true" />
    </button>
    {open && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}>
      <section ref={modalRef} tabIndex={-1} className="modal cc-modal" role="dialog" aria-modal="true" aria-labelledby="cc-title">
        <button type="button" className="modal-close" onClick={close} aria-label="Cerrar">×</button>
        <h2 id="cc-title">Conexión con Claude</h2>
        <p className={'cc-state is-' + state} role="status"><i aria-hidden="true" />{labels[state]}</p>

        {state === 'account' && <>
          <p className="modal-copy">El traductor, la revisión del corrector y la traducción de palabras usan <strong>tu cuenta de Claude</strong>. Cada consulta cuenta en los límites de tu plan, como un mensaje más, y no en los de quien creó la app.</p>
          <p className="modal-copy">La primera vez, Claude te pide permiso para que esta página lo use. No hace falta ninguna clave.</p>
        </>}

        {state !== 'account' && state !== 'checking' && <>
          {state === 'none' && <p className="modal-copy">Los cursos, las palabras, los tiempos verbales y el corrector por reglas funcionan igual. Para el traductor y la revisión con Claude hay dos caminos:</p>}
          <div className="cc-option">
            <h3>1. Abrir Vocably dentro de Claude</h3>
            <p>Con el link del artifact y tu cuenta de Claude. No hay que configurar nada y usa los límites de tu plan.</p>
          </div>
          <div className="cc-option">
            <h3>2. Usar tu propia clave de API</h3>
            <p>Para usar la app fuera de Claude. La clave se crea en la consola de Anthropic (<span className="cc-url">platform.claude.com</span>), que es una cuenta aparte de la de Claude y se paga por uso.</p>
            {saved ? <p className="cc-saved">Clave guardada: termina en <code>…{saved.slice(-4)}</code></p> : null}
            <label className="cc-field">{saved ? 'Reemplazar la clave' : 'Tu clave de API'}
              <input type="password" value={key} autoComplete="off" spellCheck={false} placeholder="sk-ant-…" onChange={(event) => { setKey(event.target.value); setMessage('') }} />
            </label>
            <label className="cc-field">Modelo
              <select value={model} onChange={(event) => chooseModel(event.target.value as ApiModel)}>
                <option value="haiku">Haiku · económico</option>
                <option value="sonnet">Sonnet · mejor calidad</option>
              </select>
            </label>
            <p className="cc-note">Costo aproximado por traducción: {model === 'haiku' ? 'USD 0,0005 con Haiku' : 'USD 0,01 con Sonnet, unas 20 veces más que con Haiku'}.</p>
            {message && <p className="cc-message" role="status">{message}</p>}
            <div className="modal-actions">
              {saved && <button type="button" className="fb-secondary" onClick={remove}>Quitar clave</button>}
              <button type="button" className="fb-primary" disabled={!key.trim() || busy} onClick={() => void save()}>{busy ? 'Probando…' : 'Guardar y probar'}</button>
            </div>
            <p className="cc-note">La clave queda guardada solo en este dispositivo y se envía únicamente a la API de Anthropic. Probarla hace una consulta mínima. No la cargues en un dispositivo compartido.</p>
          </div>
        </>}
      </section>
    </div>}
  </>
}
