import { useEffect, useRef, useState } from 'react'
import { CLAUDE_CHANGED, CLAUDE_OPEN, VOCABLY_IN_CLAUDE, getApiKey, getApiModel, getClaudeConnection, setApiKey, setApiModel, testApiKey, type ApiModel, type ClaudeConnection } from '../languages/services/claudeAssist.ts'
import { useModalFocus } from '../../lib/motion'
import './claude-connection.css'

const labels: Record<ClaudeConnection | 'checking', string> = {
  checking: 'Conectando con Claude…',
  account: 'Conectado con tu cuenta de Claude',
  key: 'Conectado con tu clave de API',
  demo: 'Demo: Claude incluido',
  guest: 'Abierta con link público',
  none: 'Sin conectar',
}

/** Ícono propio de «conexión»: dos eslabones. */
const linkIcon = <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.1.4l3-3a5 5 0 0 0-7-7.1l-1.2 1.2" /><path d="M14 11a5 5 0 0 0-7.1-.4l-3 3a5 5 0 0 0 7 7.1l1.2-1.2" /></svg>

/** Botón de estado de la conexión con Claude y ventana para ver con qué cuenta se usa o cargar una clave propia. */
export function ClaudeConnectionButton() {
  const [state, setState] = useState<ClaudeConnection | 'checking'>('checking')
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState('')
  const [model, setModel] = useState<ApiModel>(getApiModel)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [mail, setMail] = useState('')
  const modalRef = useRef<HTMLElement>(null)

  useEffect(() => {
    let alive = true
    const check = () => void getClaudeConnection().then((value) => { if (alive) setState(value) })
    check()
    const show = () => setOpen(true)
    window.addEventListener(CLAUDE_CHANGED, check)
    window.addEventListener(CLAUDE_OPEN, show)
    return () => { alive = false; window.removeEventListener(CLAUDE_CHANGED, check); window.removeEventListener(CLAUDE_OPEN, show) }
  }, [])

  const close = () => { setOpen(false); setKey(''); setMessage('') }
  useModalFocus(modalRef, open, close)

  const validMail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u.test(mail.trim())
  /** Arma el pedido de invitación y lo pasa a la app de mensajes; si no se puede, lo copia. */
  const askAccess = async () => {
    const text = `Hola! Quiero probar el traductor de Vocably. ¿Me invitás? El mail de mi cuenta de Claude es: ${mail.trim()}`
    try {
      if (navigator.share) { await navigator.share({ text }); setMessage('Listo. Cuando te inviten, entrá de nuevo con este link.'); return }
      await navigator.clipboard.writeText(text)
      setMessage('✓ Pedido copiado. Pegalo en el chat de quien te pasó el link.')
    } catch (error) {
      if ((error as { name?: string } | null)?.name !== 'AbortError') setMessage('No se pudo abrir la app de mensajes. Mandá este mail a quien te pasó el link: ' + mail.trim())
    }
  }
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

  const keyForm = <>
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
      <button type="button" className="fb-secondary" disabled={!key.trim() || busy} onClick={() => void save()}>{busy ? 'Probando…' : 'Guardar y probar'}</button>
    </div>
    <p className="cc-note">La clave se crea en la consola de Anthropic (<span className="cc-url">platform.claude.com</span>), una cuenta aparte de la de Claude que se paga por uso. Queda guardada solo en este dispositivo y se envía únicamente a la API de Anthropic.</p>
  </>

  return <>
    <button type="button" className={'cc-open is-' + state} onClick={() => setOpen(true)} aria-label={'Claude: ' + labels[state]} title={labels[state]}>
      {linkIcon}<b>Claude</b><i aria-hidden="true" />
    </button>
    {open && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}>
      <section ref={modalRef} tabIndex={-1} className="modal cc-modal" role="dialog" aria-modal="true" aria-labelledby="cc-title">
        <button type="button" className="modal-close" onClick={close} aria-label="Cerrar">×</button>
        <h2 id="cc-title">{state === 'none' || state === 'guest' ? 'Conectar con Claude' : 'Conexión con Claude'}</h2>
        <p className={'cc-state is-' + state} role="status"><i aria-hidden="true" />{labels[state]}</p>

        {state === 'account' && <>
          <p className="modal-copy">Ya está. El traductor y la revisión del corrector usan <strong>tu cuenta de Claude</strong>: cada consulta cuenta en tu plan, como un mensaje más.</p>
          <p className="modal-copy">La primera vez que traduzcas, Claude te pide permiso. Tocá «Permitir» y listo.</p>
        </>}

        {state === 'guest' && <>
          <p className="modal-copy">Abriste Vocably con un link público. Así se pueden usar los cursos, las palabras, los tiempos verbales y el corrector por reglas, pero <strong>el traductor y la revisión con Claude no están habilitados</strong>.</p>
          <p className="modal-copy">Para usarlos con tu cuenta de Claude hace falta una invitación. Escribí el mail de tu cuenta y mandale el pedido a quien te pasó el link; después entrás con este mismo link.</p>
          <label className="cc-field">El mail de tu cuenta de Claude
            <input type="email" inputMode="email" autoComplete="email" value={mail} placeholder="nombre@ejemplo.com" onChange={(event) => { setMail(event.target.value); setMessage('') }} />
          </label>
          {message && <p className="cc-message" role="status">{message}</p>}
          <button type="button" className="cc-go" disabled={!validMail} onClick={() => void askAccess()}>Pedir acceso <span aria-hidden="true">→</span></button>
          <p className="cc-note">Se abre tu app de mensajes con el pedido ya escrito. Tu mail no se guarda en Vocably ni se envía a ningún otro lado.</p>
        </>}

        {state === 'none' && <>
          <p className="modal-copy">Para traducir y revisar tus textos, Vocably usa Claude. Abrila desde Claude con tu cuenta: no hay que configurar nada.</p>
          <a className="cc-go" href={VOCABLY_IN_CLAUDE} target="_blank" rel="noopener noreferrer">Abrir Vocably en Claude <span aria-hidden="true">→</span></a>
          <ol className="cc-steps">
            <li>Tocá el botón de arriba.</li>
            <li>Si Claude te lo pide, iniciá sesión con tu cuenta.</li>
            <li>La primera vez que traduzcas, tocá «Permitir».</li>
          </ol>
          <p className="cc-note">Mientras tanto, los cursos, las palabras, los tiempos verbales y el corrector por reglas funcionan acá sin conexión.</p>
          <details className="cc-advanced">
            <summary>Opción avanzada: usar una clave de API</summary>
            <div className="cc-option">{keyForm}</div>
          </details>
        </>}

        {state === 'demo' && <>
          <p className="modal-copy">Esta es la demo pública de Vocably. El traductor y la revisión del corrector usan Claude <strong>sin que tengas que configurar nada</strong>: las consultas las paga quien hizo la app.</p>
          <p className="modal-copy">Para que alcance para todos, hay un límite de consultas por minuto. Si lo pasás, esperá un rato y probá de nuevo.</p>
          <details className="cc-advanced">
            <summary>Opción avanzada: usar tu propia clave de API</summary>
            <div className="cc-option">{keyForm}</div>
          </details>
        </>}

        {state === 'key' && <>
          <p className="modal-copy">El traductor y la revisión usan tu clave de API. Cada consulta se cobra en tu cuenta de la consola de Anthropic.</p>
          <div className="cc-option">{keyForm}</div>
          <a className="cc-go is-quiet" href={VOCABLY_IN_CLAUDE} target="_blank" rel="noopener noreferrer">O abrir Vocably en Claude <span aria-hidden="true">→</span></a>
        </>}
      </section>
    </div>}
  </>
}
