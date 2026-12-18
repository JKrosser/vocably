import { useEffect, useState } from 'react'
import type { LanguageId } from '../languages/types.ts'
import { prefersReducedMotion } from '../../lib/motion'
import { MorphText } from './MorphText'
import { VocablyLogo } from '../../components/VocablyLogo'
import { baseLanguageCopy, baseLanguageOrder } from './baseLanguage.ts'
import './onboarding.css'

/** Texto del botón mientras todavía no se eligió idioma: acompaña la rotación de la pregunta. */
const waiting: Record<LanguageId, string> = { 'es-AR': 'Elegí un idioma', en: 'Choose a language', de: 'Wähle eine Sprache', it: 'Scegli una lingua', 'pt-BR': 'Escolha um idioma', fr: 'Choisis une langue' }

type Props = { initial: LanguageId | null; canClose: boolean; onConfirm: (id: LanguageId) => void; onClose: () => void }

/**
 * Pantalla para elegir el idioma base. Mientras no hay ninguno elegido, la pregunta va rotando por los seis idiomas;
 * al elegir uno, la pregunta, la ayuda y el botón quedan en ese idioma.
 */
export function BaseLanguagePicker({ initial, canClose, onConfirm, onClose }: Props) {
  const [selected, setSelected] = useState<LanguageId | null>(initial)
  const [turn, setTurn] = useState(0)
  const [reduced] = useState(prefersReducedMotion)
  const rotating = selected === null && !reduced

  useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(() => setTurn((value) => (value + 1) % baseLanguageOrder.length), 2400)
    return () => window.clearInterval(timer)
  }, [rotating])
  useEffect(() => {
    if (!canClose) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [canClose, onClose])

  const shown = selected ?? baseLanguageOrder[turn]!
  const copy = baseLanguageCopy[shown]
  return <div className="ob-screen">
    <div className="ob-card" role="dialog" aria-modal="true" aria-labelledby="ob-title">
      {canClose && <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">×</button>}
      <div className="ob-brand"><VocablyLogo center autoplay={false} /></div>
      {/* Con movimiento reducido no se rota: se muestran las cinco preguntas juntas hasta que se elige. */}
      {selected === null && reduced
        ? <div className="ob-all" id="ob-title">{baseLanguageOrder.map((id) => <p key={id} lang={id}>{baseLanguageCopy[id].title}</p>)}</div>
        : <h1 id="ob-title" lang={shown} aria-label={copy.title}><MorphText text={copy.title} /></h1>}
      <p className="ob-hint" key={'h' + shown} lang={shown} aria-live="polite">{selected ? copy.hint : ' '}</p>
      <div className="ob-options" role="radiogroup" aria-labelledby="ob-title">
        {baseLanguageOrder.map((id) => <button type="button" key={id} role="radio" aria-checked={selected === id} lang={id} className={'ob-option' + (selected === id ? ' is-selected' : '')} onClick={() => setSelected(id)}>
          <span>{baseLanguageCopy[id].code}</span><b>{baseLanguageCopy[id].name}</b><i aria-hidden="true">{selected === id ? '✓' : ''}</i>
        </button>)}
      </div>
      <button type="button" className="ob-confirm" lang={shown} disabled={!selected} onClick={() => selected && onConfirm(selected)}>{selected ? copy.confirm : waiting[shown]} {selected && <span aria-hidden="true">→</span>}</button>
      <p className="ob-later" lang={shown}>{selected ? copy.later : ' '}</p>
    </div>
  </div>
}
