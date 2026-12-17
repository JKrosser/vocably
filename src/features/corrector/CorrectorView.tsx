import { scrollBehavior, useDelayedFlag } from '../../lib/motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { LanguageId, LanguageWorkspace } from '../languages/types.ts'
import type { CorrectionChange } from '../languages/engines/contract.ts'
import { getLanguageEngine } from '../languages/engines/registry.ts'
import { correctText } from '../languages/services/correctionService.ts'
import { displayLanguageName } from '../languages/storage.ts'
import { CLAUDE_CHANGED, getSampler, openClaudeConnection } from '../languages/services/claudeAssist.ts'
import { deepReview, type DeepReview } from '../languages/services/italianReview.ts'
import { useDictation } from '../dictation/useDictation.ts'
import { describeDictationError, dictationBlocker, joinSpeech } from '../dictation/speech.ts'
import './corrector.css'

type Props = { workspace: LanguageWorkspace; workspaces?: LanguageWorkspace[] }
type Item = CorrectionChange & { id: number; kind: 'change' | 'suggestion'; original: string; applicable: boolean }
type RuleReview = { text: string; items: Item[] }

const AUTO_KEY = 'vocably.corrector.autoClaude'
const placeholders: Partial<Record<LanguageId, string>> = {
  it: 'Per esempio: io parla italiano perche vivo in calabria da un anno e mi piace molto le persone…',
  de: 'Zum Beispiel: ich wohne seid zwei jahren in Berlin weil ich arbeite dort. Gestern habe ich nach Hamburg gefahren…',
}
// La revisión con Claude es a pedido: gasta una consulta por texto. Queda automática solo si la persona la activa.
const readAuto = () => { try { return localStorage.getItem(AUTO_KEY) === 'on' } catch { return false } }

/** Arma el texto final aplicando solo los cambios aceptados. */
function compose(text: string, items: readonly Item[], accepted: ReadonlySet<number>): string {
  let output = '', cursor = 0
  for (const item of [...items].sort((a, b) => a.start - b.start)) {
    if (!accepted.has(item.id)) continue
    output += text.slice(cursor, item.start) + item.replacement
    cursor = item.end
  }
  return output + text.slice(cursor)
}

/** Marca en el texto de Claude los fragmentos que cambió. */
function markReplacements(text: string, replacements: readonly string[]) {
  const ranges: [number, number][] = []
  for (const replacement of replacements) {
    if (!replacement.trim()) continue
    const index = text.indexOf(replacement)
    if (index >= 0 && !ranges.some(([start, end]) => index < end && start < index + replacement.length)) ranges.push([index, index + replacement.length])
  }
  ranges.sort((a, b) => a[0] - b[0])
  const parts: React.ReactNode[] = []
  let cursor = 0
  ranges.forEach(([start, end], key) => { parts.push(text.slice(cursor, start)); parts.push(<mark key={key} className="cx-mark">{text.slice(start, end)}</mark>); cursor = end })
  parts.push(text.slice(cursor))
  return parts
}

export function CorrectorView({ workspace, workspaces = [] }: Props) {
  const choices = workspaces.filter((item) => getLanguageEngine(item.id).getCapabilities(item.variantId).correction)
  const [languageId, setLanguageId] = useState<LanguageId>(workspace.id)
  const current = workspaces.find((item) => item.id === languageId) ?? workspace
  const engine = getLanguageEngine(current.id)
  const capabilities = engine.getCapabilities(current.variantId)
  const deepSupported = current.id === 'it' || current.id === 'de' || current.id === 'pt-BR' || current.id === 'en'

  const [text, setText] = useState('')
  const [rules, setRules] = useState<RuleReview | null>(null)
  const [accepted, setAccepted] = useState<ReadonlySet<number>>(new Set())
  const [selected, setSelected] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const slow = useDelayedFlag(busy)
  const [deep, setDeep] = useState<DeepReview | null>(null)
  const [deepBusy, setDeepBusy] = useState(false)
  const [claudeReady, setClaudeReady] = useState<boolean | null>(null)
  const [autoClaude, setAutoClaude] = useState(readAuto)
  const [copied, setCopied] = useState<string | null>(null)
  const [validation, setValidation] = useState<string | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  /** Lo último que entró por dictado, para pedir que se revise antes de corregir. */
  const [dictated, setDictated] = useState<string | null>(null)
  /** El texto actual vino (al menos en parte) del dictado: la revisión lo tiene en cuenta. */
  const [fromDictation, setFromDictation] = useState(false)
  const languageName = displayLanguageName(current)
  const dictation = useDictation(current.variantId, (heard) => {
    setText((previous) => joinSpeech(previous, heard))
    clearResults(); setDictated(heard); setFromDictation(true)
  })
  const canDictate = dictationBlocker() !== 'unsupported'

  useEffect(() => {
    let alive = true
    const check = () => void getSampler().then((sampler) => { if (alive) setClaudeReady(Boolean(sampler)) })
    check()
    window.addEventListener(CLAUDE_CHANGED, check)
    return () => { alive = false; window.removeEventListener(CLAUDE_CHANGED, check) }
  }, [])

  function clearResults() { setRules(null); setDeep(null); setSelected(null); setCopied(null); setValidation(null) }
  function toggleAuto() { const next = !autoClaude; setAutoClaude(next); try { localStorage.setItem(AUTO_KEY, next ? 'on' : 'off') } catch { /* sin almacenamiento */ } }

  async function runDeep(source: string) {
    if (!deepSupported) return
    setDeepBusy(true)
    try { setDeep(await deepReview(source, current.id as 'it' | 'de' | 'pt-BR' | 'en', { dictated: fromDictation })) } finally { setDeepBusy(false) }
  }

  async function submit() {
    const source = text
    if (!source.trim() || busy) return
    if (dictation.listening) dictation.stop()
    setBusy(true); clearResults(); setDictated(null)
    try {
      if (capabilities.correction) {
        const result = await correctText(current.id, current.variantId, { text: source })
        if (result.status === 'ready') {
          let id = 0
          const items: Item[] = [
            ...result.value.changes.map((change) => ({ ...change, id: id++, kind: 'change' as const, original: source.slice(change.start, change.end), applicable: true })),
            ...(result.value.suggestions ?? []).map((change) => ({ ...change, id: id++, kind: 'suggestion' as const, original: source.slice(change.start, change.end), applicable: change.replacement !== source.slice(change.start, change.end) })),
          ]
          setRules({ text: source, items })
          setAccepted(new Set(items.filter((item) => item.kind === 'change').map((item) => item.id)))
        }
      } else {
        const result = await engine.validate({ text: source, variantId: current.variantId })
        setValidation(result.status === 'ready'
          ? result.value.issues.length ? result.value.issues.map((issue) => issue.message + (issue.suggestion ? ` Sugerencia: ${issue.suggestion}.` : '')).join(' ') : 'No encontré problemas con las reglas disponibles para este idioma.'
          : 'El corrector de este idioma todavía no está disponible.')
      }
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' }))
    } finally {
      setBusy(false)
    }
    // Con texto dictado, Claude revisa siempre: separa lo que el micrófono entendió mal de los errores reales.
    if (deepSupported && claudeReady && (autoClaude || fromDictation)) void runDeep(source)
  }

  async function copy(value: string) { try { await navigator.clipboard.writeText(value); setCopied(value) } catch { setCopied(null) } }
  function toggleItem(item: Item) {
    if (!item.applicable) return
    setAccepted((previous) => { const next = new Set(previous); if (next.has(item.id)) next.delete(item.id); else next.add(item.id); return next })
  }
  function replaceText(value: string) { setText(value); clearResults(); setDictated(null); if (!value) setFromDictation(false) }

  const corrected = rules ? compose(rules.text, rules.items, accepted) : ''
  const changes = rules?.items.filter((item) => item.kind === 'change') ?? []
  const suggestions = rules?.items.filter((item) => item.kind === 'suggestion') ?? []
  const selectedItem = rules?.items.find((item) => item.id === selected)

  // Texto con cada cambio resaltado: tocar un resaltado muestra la explicación.
  const segments = useMemo(() => {
    if (!rules) return []
    const parts: ({ text: string } | { item: Item })[] = []
    let cursor = 0
    for (const item of [...rules.items].sort((a, b) => a.start - b.start)) {
      if (item.start < cursor) continue
      parts.push({ text: rules.text.slice(cursor, item.start) })
      parts.push({ item })
      cursor = item.end
    }
    parts.push({ text: rules.text.slice(cursor) })
    return parts
  }, [rules])

  const claudeLine = !deepSupported ? null
    : claudeReady === null ? 'Conectando con Claude…'
      : claudeReady ? (autoClaude ? 'Claude revisa además casos, orden, tiempos y naturalidad.' : 'Revisar siempre con Claude (gasta una consulta por texto).')
        : 'Fuera de Claude solo se usan las reglas automáticas.'

  return <div className="content-view corrector-view">
    <section className="cx-card">
      {choices.length > 1 && <div className="cx-langs" role="group" aria-label="Idioma del texto">
        {choices.map((item) => <button type="button" key={item.id} className="tr-chip" aria-pressed={item.id === current.id} disabled={dictation.listening} onClick={() => { setLanguageId(item.id); clearResults() }}>{displayLanguageName(item)}</button>)}
      </div>}
      {canDictate && !dictation.listening && <button type="button" className="cx-mic" onClick={dictation.start}>
        <span className="cx-mic-icon" aria-hidden="true">🎤</span> Dictar en {languageName.toLowerCase()}
      </button>}
      {dictation.listening && <div className="cx-listening" role="status">
        <div className="cx-listening-head"><span className="cx-rec" aria-hidden="true" /> Escuchando en {languageName.toLowerCase()}…</div>
        <p className="cx-live" lang={current.variantId}>{dictation.heard}{dictation.interim && <span className="cx-interim"> {dictation.interim}</span>}{!dictation.heard && !dictation.interim && <span className="cx-interim">Hablá tranquilo. Podés hacer pausas.</span>}</p>
        <button type="button" className="cx-stop" onClick={dictation.stop}>■ Listo</button>
      </div>}
      {dictation.error && !dictation.listening && <div className="cx-dictation-error" role="alert">
        <p>{describeDictationError(dictation.error, languageName.toLowerCase())}</p>
        <div className="tr-actions">
          {dictation.error !== 'unsupported' && dictation.error !== 'insecure' && <button type="button" onClick={dictation.start}>🎤 Probar de nuevo</button>}
          <button type="button" onClick={dictation.clearError}>Cerrar</button>
        </div>
      </div>}
      {dictated && !dictation.listening && <div className="cx-heard" role="status">
        <p><strong>Esto es lo que entendió el micrófono.</strong> Revisalo antes de corregir: si alguna palabra no es la que dijiste, cambiala en el texto. Así la corrección marca tus errores y no los del dictado.</p>
        <small>Le agregué mayúscula al principio y punto al final; las comas no se dictan.</small>
      </div>}
      <div className="cx-input">
        <textarea value={text} lang={current.variantId} spellCheck={false} rows={6} placeholder={placeholders[current.id] ?? `Escribí o pegá un texto en ${displayLanguageName(current)}…`}
          onChange={(event) => { setText(event.target.value); clearResults(); if (!event.target.value) setFromDictation(false) }}
          onKeyDown={(event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void submit() } }} />
        <div className="tr-input-tools">
          {text ? <button type="button" onClick={() => replaceText('')}>✕ Borrar</button>
            : <button type="button" onClick={() => void navigator.clipboard.readText().then((value) => value && replaceText(value)).catch(() => undefined)}>⎘ Pegar</button>}
          <small>{text.trim() ? text.trim().split(/\s+/u).length : 0} palabras</small>
        </div>
      </div>
      {deepSupported && <label className="cx-auto"><input type="checkbox" checked={autoClaude} onChange={toggleAuto} disabled={claudeReady === false} /><span>{claudeLine}</span></label>}
      {deepSupported && claudeReady === false && <button type="button" className="claude-connect" onClick={openClaudeConnection}>Conectar con Claude</button>}
      <button type="button" className="tr-submit" onClick={() => void submit()} disabled={!text.trim() || busy || dictation.listening}>{slow ? 'Revisando…' : 'Corregir'} <span aria-hidden="true">→</span></button>
    </section>

    <div ref={resultRef} aria-live="polite" className="cx-results">
      {validation && <section className="cx-card"><p className="cx-ok">{validation}</p></section>}

      {rules && <section className="cx-card">
        <header className="cx-head">
          <h3>{changes.length === 0 ? 'Sin errores automáticos' : `${changes.length} ${changes.length === 1 ? 'corrección' : 'correcciones'}`}{suggestions.length > 0 && <span> · {suggestions.length} para revisar</span>}</h3>
          <small>Tocá lo resaltado para ver por qué</small>
        </header>
        <p className="cx-text" lang={current.variantId}>{segments.map((part, key) => 'text' in part ? <span key={key}>{part.text}</span>
          : <button type="button" key={key} className={'cx-token ' + (part.item.kind === 'change' ? (accepted.has(part.item.id) ? 'is-fixed' : 'is-reverted') : accepted.has(part.item.id) ? 'is-fixed' : 'is-hint') + (selected === part.item.id ? ' is-selected' : '')}
            onClick={() => setSelected(selected === part.item.id ? null : part.item.id)}>
            {accepted.has(part.item.id) ? <>{part.item.original.trim() && part.item.original !== part.item.replacement && <del>{part.item.original}</del>}<ins>{part.item.replacement || '∅'}</ins></> : part.item.original}
          </button>)}</p>
        {selectedItem && <div className="cx-explain" role="dialog" aria-label="Explicación">
          <p className="cx-pair"><del>{selectedItem.original.trim() || '∅'}</del><span aria-hidden="true">→</span><ins>{selectedItem.applicable ? selectedItem.replacement || '∅' : '?'}</ins></p>
          <p>{selectedItem.explanation}</p>
          {selectedItem.applicable && <button type="button" onClick={() => toggleItem(selectedItem)}>{accepted.has(selectedItem.id) ? '↺ Deshacer este cambio' : '✓ Aplicar'}</button>}
        </div>}
        <div className="tr-actions">
          <button type="button" onClick={() => void copy(corrected)}>{copied === corrected ? '✓ Copiado' : '⎘ Copiar corregido'}</button>
          {corrected !== text && <button type="button" onClick={() => replaceText(corrected)}>✎ Seguir editando</button>}
        </div>
        {changes.length === 0 && suggestions.length === 0 && <p className="cx-ok">El texto pasa todas las reglas automáticas.</p>}
      </section>}

      {(deepBusy || deep) && <section className="cx-card cx-claude">
        <header className="cx-head"><h3>Revisión de Claude</h3>{deepBusy && <small>Revisando…</small>}</header>
        {deep?.status === 'unavailable' && <p className="deep-review-error">{deep.message}</p>}
        {deep?.status === 'ready' && <>
          {deep.comment && <p className="cx-comment">{deep.comment}</p>}
          {deep.changes.length > 0 ? <>
            <p className="cx-text" lang={current.variantId}>{markReplacements(deep.corrected, deep.changes.map((change) => change.replacement))}</p>
            <div className="tr-actions">
              <button type="button" onClick={() => void copy(deep.corrected)}>{copied === deep.corrected ? '✓ Copiado' : '⎘ Copiar esta versión'}</button>
              <button type="button" onClick={() => replaceText(deep.corrected)}>✎ Seguir editando</button>
            </div>
            {deep.changes.some((change) => change.kind !== 'heard') && <ol className="cx-list">{deep.changes.filter((change) => change.kind !== 'heard').map((change, index) => <li key={index}><p className="cx-pair"><del>{change.original || '∅'}</del><span aria-hidden="true">→</span><ins>{change.replacement || '∅'}</ins></p>{change.explanation && <p>{change.explanation}</p>}</li>)}</ol>}
            {deep.changes.some((change) => change.kind === 'heard') && <div className="cx-heard-list">
              <h4>Puede que el micrófono haya entendido mal</h4>
              <p className="cx-ok">Esto no cuenta como error tuyo. Fijate si dijiste la segunda palabra.</p>
              <ol className="cx-list">{deep.changes.filter((change) => change.kind === 'heard').map((change, index) => <li key={index}><p className="cx-pair"><span>«{change.original}»</span><span aria-hidden="true">→</span><span>¿«{change.replacement}»?</span></p>{change.explanation && <p>{change.explanation}</p>}</li>)}</ol>
            </div>}
          </> : <p className="cx-ok">Claude no encontró nada más para corregir.</p>}
        </>}
      </section>}

      {rules && deepSupported && claudeReady && !autoClaude && !deep && !deepBusy && <button type="button" className="cx-deep-button" onClick={() => void runDeep(rules.text)}>Revisar también con Claude</button>}
    </div>
  </div>
}
