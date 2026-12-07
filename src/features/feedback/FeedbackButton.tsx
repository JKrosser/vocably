import { useEffect, useRef, useState } from 'react'
import { useModalFocus } from '../../lib/motion'
import { describeDevice, loadReports, reportAsText, sendReport, type Report } from './feedback'
import './feedback.css'

type Props = { viewLabel: string; languageLabel: string }
const NAME_KEY = 'vocably.feedback.name'
const readName = () => { try { return localStorage.getItem(NAME_KEY) ?? '' } catch { return '' } }
const formatDate = (at: number) => new Date(at).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

/** Botón «Reportar error»: abre un formulario corto y manda el reporte al dueño de la app. */
export function FeedbackButton({ viewLabel, languageLabel }: Props) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [name, setName] = useState(readName)
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'offline'>('idle')
  const [pending, setPending] = useState<Report | null>(null)
  const [copied, setCopied] = useState(false)
  const [received, setReceived] = useState<Report[]>([])

  useEffect(() => {
    if (!open) return
    let alive = true
    void loadReports().then((items) => { if (alive) setReceived(items) })
    return () => { alive = false }
  }, [open, state])

  const modalRef = useRef<HTMLElement>(null)
  const close = () => { setOpen(false); setState('idle'); setPending(null); setCopied(false) }
  const submit = async () => {
    const clean = text.trim()
    if (!clean || state === 'sending') return
    const report: Report = { text: clean.slice(0, 2000), name: name.trim().slice(0, 60), view: viewLabel, language: languageLabel, at: Date.now(), device: describeDevice() }
    try { localStorage.setItem(NAME_KEY, report.name) } catch { /* sin almacenamiento local */ }
    setState('sending')
    const result = await sendReport(report)
    setState(result)
    if (result === 'sent') setText('')
    else setPending(report)
  }
  const copy = async () => {
    if (!pending) return
    const message = reportAsText(pending)
    try {
      if (navigator.share) { await navigator.share({ text: message }); return }
      await navigator.clipboard.writeText(message)
      setCopied(true)
    } catch { /* la persona canceló o no hay portapapeles */ }
  }

  useModalFocus(modalRef, open, close)
  return <>
    <button type="button" className="fb-open" onClick={() => setOpen(true)}><span aria-hidden="true">⚑</span> Reportar error</button>
    {open && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}>
      <section ref={modalRef} tabIndex={-1} className="modal fb-modal" role="dialog" aria-modal="true" aria-labelledby="fb-title">
        <button type="button" className="modal-close" onClick={close} aria-label="Cerrar">×</button>
        <h2 id="fb-title">Reportar un error</h2>
        {state === 'sent' ? <>
          <p className="fb-ok" role="status">✓ Reporte enviado. ¡Gracias!</p>
          <div className="modal-actions"><button type="button" className="fb-secondary" onClick={() => setState('idle')}>Reportar otro</button><button type="button" className="fb-primary" onClick={close}>Cerrar</button></div>
        </> : <>
          <p className="modal-copy">Contá qué hiciste y qué salió mal. Se envía al autor de la app junto con la pantalla ({viewLabel}), el idioma ({languageLabel}) y el tipo de dispositivo.</p>
          <div className="form-stack">
            <label className="fb-field">Qué pasó
              <textarea value={text} rows={5} maxLength={2000} placeholder="Ej.: traduje «¿me pasás la sal?» al alemán y la versión formal salió igual que la informal." onChange={(event) => { setText(event.target.value); if (state === 'offline') setState('idle') }} />
            </label>
            <label className="fb-field">Tu nombre <span className="optional-label">(opcional)</span>
              <input type="text" value={name} maxLength={60} autoComplete="name" onChange={(event) => setName(event.target.value)} />
            </label>
            {state === 'offline' && <div className="fb-offline" role="alert">
              <p>No se pudo enviar desde acá. Tocá el botón para mandarlo por mensaje.</p>
              <button type="button" className="fb-secondary" onClick={() => void copy()}>{copied ? '✓ Copiado' : 'Compartir o copiar el reporte'}</button>
            </div>}
            <div className="modal-actions"><button type="button" className="fb-secondary" onClick={close}>Cancelar</button><button type="button" className="fb-primary" disabled={!text.trim() || state === 'sending'} onClick={() => void submit()}>{state === 'sending' ? 'Enviando…' : 'Enviar reporte'}</button></div>
          </div>
        </>}
        {received.length > 0 && <div className="fb-received">
          <h3>Reportes recibidos · {received.length}</h3>
          <ul>{received.slice(0, 30).map((item) => <li key={item.at + item.text.slice(0, 12)}>
            <small>{formatDate(item.at)} · {item.name || 'Sin nombre'} · {item.view} · {item.language} · {item.device}</small>
            <p>{item.text}</p>
          </li>)}</ul>
        </div>}
      </section>
    </div>}
  </>
}
