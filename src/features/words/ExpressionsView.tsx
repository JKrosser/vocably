import { useMemo, useState } from 'react'
import type { LanguageId, LanguageWorkspace } from '../languages/types.ts'
import { hasPhonetics, phonetics as spell } from '../languages/phonetics.ts'
import { getBaseLanguage } from '../onboarding/baseLanguage.ts'
import { expressionKinds, expressionsFor, type ExpressionKind } from './expressions.ts'
import { expressionSituations, situationLabel, type ExpressionSituation } from './expressionSituations.ts'

type Props = {
  workspace: LanguageWorkspace
  onUpdateVocabulary: (languageId: LanguageId, vocabulary: LanguageWorkspace['gameProgress']['vocabulary']) => void
}
const kindLabel: Record<ExpressionKind, string> = { coloquial: 'Coloquial', slang: 'Slang', modismo: 'Modismo', 'refrán': 'Refrán', flirt: '💘 Flirt' }

export function ExpressionsView({ workspace, onUpdateVocabulary }: Props) {
  const progress = workspace.gameProgress.vocabulary
  const all = useMemo(() => expressionsFor(workspace.id), [workspace.id])
  const [kind, setKind] = useState<ExpressionKind | 'all' | 'saved'>('all')
  const [situation, setSituation] = useState<ExpressionSituation | 'all'>('all')
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set())
  const saved = new Set(progress.savedWordIds)
  const [seed] = useState(() => Math.random())
  const savedIds = progress.savedWordIds
  const savedKey = kind === 'saved' ? savedIds : null
  const list = useMemo(() => {
    const pool = all.filter((item) => (situation === 'all' || item.situation === situation) && (kind === 'all' || (kind === 'saved' ? (savedKey ?? []).includes(item.id) : item.kind === kind)))
    // Orden mezclado pero estable durante la sesión; guardar una expresión no reordena la lista.
    const rank = (id: string) => { let hash = Math.floor(seed * 1e9); for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) % 1_000_003; return hash }
    return [...pool].sort((a, b) => rank(a.id) - rank(b.id))
  }, [all, kind, situation, seed, savedKey])

  if (!all.length) return <div className="words-empty"><strong>Todavía no hay expresiones para este idioma.</strong><p>Hay en italiano, alemán, portugués, francés e inglés.</p></div>

  function speak(text: string) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = workspace.variantId; utterance.rate = 0.85
    window.speechSynthesis.speak(utterance)
  }
  function toggleSaved(id: string) {
    const ids = progress.savedWordIds
    onUpdateVocabulary(workspace.id, { ...progress, savedWordIds: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] })
  }
  const reader = getBaseLanguage() ?? 'es-AR'
  const phonetics = hasPhonetics(workspace.id, reader)
  const savedCount = all.filter((item) => saved.has(item.id)).length

  return <>
    <div className="words-filters is-situations" role="group" aria-label="Situación">
      <button type="button" aria-pressed={situation === 'all'} onClick={() => setSituation('all')}>Cualquier situación</button>
      {expressionSituations.filter((value) => all.some((item) => item.situation === value)).map((value) =>
        <button type="button" key={value} aria-pressed={situation === value} onClick={() => setSituation(value)}>{situationLabel[value]}</button>)}
    </div>
    <div className="words-filters" role="group" aria-label="Tipo de expresión">
      <button type="button" aria-pressed={kind === 'all'} onClick={() => setKind('all')}>Todas · {all.length}</button>
      {expressionKinds.filter((value) => value !== 'flirt' && value !== 'refrán' && all.some((item) => item.kind === value)).map((value) =>
        <button type="button" key={value} aria-pressed={kind === value} onClick={() => setKind(value)}>{kindLabel[value]}</button>)}
      <button type="button" aria-pressed={kind === 'saved'} onClick={() => setKind('saved')}>Guardadas · {savedCount}</button>
    </div>
    {list.length === 0 ? (kind === 'saved' && situation === 'all'
      ? <div className="words-empty"><strong>Todavía no guardaste expresiones.</strong><p>Tocá ☆ Guardar en una para repasarla después.</p></div>
      : <div className="words-empty"><strong>No hay expresiones con estos filtros.</strong><p>Probá con otra situación u otro tipo.</p></div>)
      : <div className="words-feed" tabIndex={0} aria-label="Expresiones para deslizar">
        {list.map((item) => {
          const open = revealed.has(item.id)
          return <article className="word-card expression-card" key={item.id}>
            <div className="word-card-top"><span className={'word-level kind-' + item.kind}>{kindLabel[item.kind]}</span><span className="expression-situation">{situationLabel[item.situation]}</span></div>
            <div className="word-main">
              <h2 lang={workspace.variantId}>{item.text}</h2>
              {phonetics && item.text.split(/\s+/u).length <= 7 && <p className="word-phonetics">[{spell(workspace.id, item.text, reader)}]</p>}
              <button type="button" className="word-listen" onClick={() => speak(item.text)}>♫ Escuchar</button>
              <button type="button" className={'word-translation' + (open ? ' is-open' : '')} aria-expanded={open} onClick={() => setRevealed((previous) => new Set(previous).add(item.id))}>
                {open ? <span>{item.equivalent}</span> : <span>Tocá para ver qué significa</span>}
              </button>
            </div>
            <div className="word-details">
              {open && <p className="word-definition" lang={workspace.id === 'es-AR' ? 'en' : undefined}>{item.meaning}</p>}
              <p className="word-example" lang={workspace.variantId}>«{item.example}»<button type="button" onClick={() => speak(item.example)} aria-label="Escuchar el ejemplo">♫</button></p>
              {open && <p className="word-example-translation"><small>{workspace.id === 'es-AR' ? 'En inglés:' : 'En rioplatense:'}</small> {item.exampleEs}</p>}
              {open && item.note && <p className="expression-note">ⓘ {item.note}</p>}
            </div>
            <div className="word-actions is-single">
              <button type="button" className={saved.has(item.id) ? 'is-on' : ''} aria-pressed={saved.has(item.id)} onClick={() => toggleSaved(item.id)}>{saved.has(item.id) ? '★ Guardada' : '☆ Guardar'}</button>
            </div>
          </article>
        })}
      </div>}
  </>
}
