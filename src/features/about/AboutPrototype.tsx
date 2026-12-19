import { useRef, useState } from 'react'
import { useModalFocus } from '../../lib/motion'
import type { ViewId } from '../languages/types'
import { uiLang } from '../../i18n/dom.ts'
import { en, es } from './aboutCopy.ts'
import './about.css'

const REPO = 'https://github.com/JKrosser/vocably'
type Tab = 'try' | 'story' | 'decisions' | 'build'

/** «Sobre este prototipo»: el README, dentro de la app y para recorrer, con salida a GitHub. */
export function AboutPrototype({ onClose, onNavigate }: { onClose: () => void; onNavigate: (view: ViewId) => void }) {
  const copy = uiLang() === 'es' ? es : en
  const [tab, setTab] = useState<Tab>('try')
  const [step, setStep] = useState(0)
  const modalRef = useRef<HTMLElement>(null)
  useModalFocus(modalRef, true, onClose)
  const go = (view: ViewId) => { onClose(); onNavigate(view) }
  const current = copy.steps[step]

  return <div className="modal-backdrop ab-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section ref={modalRef} tabIndex={-1} className="modal ab-modal" role="dialog" aria-modal="true" aria-labelledby="ab-title" translate="no">
      <button type="button" className="modal-close icon-button" onClick={onClose} aria-label={copy.close}>×</button>
      <p className="ab-kicker">{copy.kicker}</p>
      <h2 id="ab-title">{copy.title}</h2>
      <p className="ab-lead">{copy.lead}</p>

      <div className="ab-tabs" role="tablist">
        {(Object.keys(copy.tabs) as Tab[]).map((id) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>{copy.tabs[id]}</button>)}
      </div>

      <div className="ab-panel" role="tabpanel">
        {tab === 'try' && <>
          <h3>{copy.problemTitle}</h3>
          <p>{copy.problem}</p>
          <h3>{copy.tryTitle}</h3>
          <div className="ab-cards">{copy.tryCards.map((card) => <button key={card.view} type="button" className="ab-card" onClick={() => go(card.view as ViewId)}>
            <span className="ab-card-icon" aria-hidden="true">{card.icon}</span><strong>{card.title}</strong><span>{card.text}</span><span className="ab-card-go" aria-hidden="true">→</span>
          </button>)}</div>
        </>}

        {tab === 'story' && <>
          <ol className="ab-dots" aria-label={copy.tabs.story}>{copy.steps.map((item, index) => <li key={item.title}><button type="button" aria-current={index === step ? 'step' : undefined} className={index === step ? 'is-active' : index < step ? 'is-done' : ''} onClick={() => setStep(index)} aria-label={item.title}>{index + 1}</button></li>)}</ol>
          <div className="ab-step" key={step}>
            <span className="ab-step-of">{copy.stepOf(step + 1, copy.steps.length)}</span>
            <h3>{current.title}</h3>
            <p>{current.text}</p>
          </div>
          <div className="ab-step-nav">
            <button type="button" className="button" onClick={() => setStep(step - 1)} disabled={step === 0}>{copy.prev}</button>
            {step < copy.steps.length - 1 ? <button type="button" className="button button-primary" onClick={() => setStep(step + 1)}>{copy.next}</button> : <p className="ab-next-up">{copy.nextUp}</p>}
          </div>
        </>}

        {tab === 'decisions' && <div className="ab-accordion">{copy.decisions.map((item, index) => <details key={item.title} open={index === 0}><summary>{item.title}</summary><p>{item.text}</p></details>)}</div>}

        {tab === 'build' && <>
          <div className="ab-split">
            <div><h3>{copy.meTitle}</h3><ul>{copy.me.map((line) => <li key={line}>{line}</li>)}</ul></div>
            <div className="is-claude"><h3>{copy.claudeTitle}</h3><ul>{copy.claude.map((line) => <li key={line}>{line}</li>)}</ul></div>
          </div>
          <p>{copy.buildNote}</p>
          <p className="ab-stack">{copy.stack}</p>
        </>}
      </div>

      <div className="ab-actions">
        <a className="button button-primary" href={REPO} target="_blank" rel="noopener noreferrer">{copy.github} ↗</a>
        <a className="button" href={`${REPO}#readme`} target="_blank" rel="noopener noreferrer">{copy.readme} ↗</a>
      </div>
    </section>
  </div>
}

/** El link usa el texto en español: la capa de traducción de la interfaz lo pasa a los 6 idiomas. */
export const aboutLinkText = () => es.open
