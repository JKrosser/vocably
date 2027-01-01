import { useUndoToast } from '../../components/UndoToast'
import { useDelayedFlag } from '../../lib/motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { LanguageId, LanguageWorkspace } from '../languages/types.ts'
import { defaultVariantForLanguage, getLanguageProfile } from '../languages/catalog.ts'
import { CLAUDE_CHANGED, getSampler, openClaudeConnection } from '../languages/services/claudeAssist.ts'
import { detectLanguage } from '../languages/services/languageDetect.ts'
import { translateWithItalian, type TranslationResult } from '../languages/services/italianTranslation.ts'
import { hasPhonetics, phonetics as spell, phoneticsHint } from '../languages/phonetics.ts'
import { getBaseLanguage } from '../onboarding/baseLanguage.ts'
import { MultiTranslator } from './MultiTranslator.tsx'
import { useDictation } from '../dictation/useDictation.ts'
import { DictationControls } from '../dictation/DictationControls.tsx'
import { dictationLanguageName, joinSpeech } from '../dictation/speech.ts'
import './translator.css'
import { takeIncoming } from '../share/incomingText.ts'

type Props = { workspaces: LanguageWorkspace[]; activeLanguageId: LanguageWorkspace['id'] }
type HistoryItem = { text: string; translation: string; from: LanguageId; to: LanguageId; at: number }

const HISTORY_KEY = 'vocably.translator.history'
const shortName: Partial<Record<LanguageId, string>> = { 'es-AR': 'Español', it: 'Italiano', de: 'Alemán', en: 'Inglés', 'pt-BR': 'Portugués', fr: 'Francés' }
const flag: Partial<Record<LanguageId, string>> = { 'es-AR': 'ES', it: 'IT', de: 'DE', en: 'EN', 'pt-BR': 'PT', fr: 'FR' }

function readHistory(): HistoryItem[] {
  try { const value = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]'); return Array.isArray(value) ? value.slice(0, 20) : [] } catch { return [] }
}
function writeHistory(items: HistoryItem[]) { try { localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 20))) } catch { /* sin almacenamiento: el historial vive solo en esta sesión */ } }

function SingleTranslator({ workspaces, activeLanguageId }: Props) {
  // Orden fijo: español, los idiomas con corrector completo y después el resto.
  const preferred: LanguageId[] = ['es-AR', 'it', 'de', 'en', 'pt-BR', 'fr']
  const ids = workspaces.map((item) => item.id).sort((a, b) => (preferred.indexOf(a) + 99) % 99 - (preferred.indexOf(b) + 99) % 99)
  const variantOf = (id: LanguageId) => workspaces.find((item) => item.id === id)?.variantId ?? defaultVariantForLanguage(id)
  const nameOf = (id: LanguageId) => shortName[id] ?? getLanguageProfile(id).name
  // Idioma "de estudio" por defecto: el del espacio activo si no es español; si no, italiano.
  const studyLanguage: LanguageId = activeLanguageId !== 'es-AR' ? activeLanguageId : ids.includes('it') ? 'it' : ids.find((id) => id !== 'es-AR') ?? 'it'

  const [incoming] = useState(() => takeIncoming('traducir'))
  const [text, setText] = useState(incoming ?? '')
  const [sourceChoice, setSourceChoice] = useState<LanguageId | 'auto'>('auto')
  const [targetChoice, setTargetChoice] = useState<LanguageId | null>(null)
  const [result, setResult] = useState<TranslationResult | null>(null)
  const [partial, setPartial] = useState('')
  const [busy, setBusy] = useState(false)
  const undo = useUndoToast()
  const slow = useDelayedFlag(busy)
  const [copied, setCopied] = useState<string | null>(null)
  const [claudeReady, setClaudeReady] = useState<boolean | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>(readHistory)
  const abortRef = useRef<AbortController | null>(null)

  const detected = useMemo(() => detectLanguage(text, ids), [text, ids])
  const sourceId: LanguageId = sourceChoice === 'auto' ? detected ?? 'es-AR' : sourceChoice
  // Destino automático: del español al idioma que estudiás; de cualquier otro, al español.
  const autoTarget: LanguageId = sourceId === 'es-AR' ? studyLanguage : 'es-AR'
  const targetId: LanguageId = targetChoice && targetChoice !== sourceId ? targetChoice : autoTarget === sourceId ? (ids.find((id) => id !== sourceId) ?? 'it') : autoTarget

  // Se dicta en el idioma elegido en «De»; con «Detectar», en el que se detectó o en español.
  const [heardNote, setHeardNote] = useState(false)
  const dictation = useDictation(variantOf(sourceId), (heard) => {
    setText((previous) => joinSpeech(previous, heard)); setSourceChoice(sourceId); reset(); setHeardNote(true)
  })

  useEffect(() => {
    let alive = true
    const check = () => void getSampler().then((sampler) => { if (alive) setClaudeReady(Boolean(sampler)) })
    check()
    window.addEventListener(CLAUDE_CHANGED, check)
    return () => { alive = false; window.removeEventListener(CLAUDE_CHANGED, check); abortRef.current?.abort() }
  }, [])

  function reset() { setResult(null); setPartial(''); setCopied(null) }

  async function submit() {
    if (!text.trim() || busy) return
    abortRef.current?.abort()
    const controller = new AbortController(); abortRef.current = controller
    if (dictation.listening) dictation.stop()
    setBusy(true); setCopied(null); setResult(null); setPartial(''); setHeardNote(false)
    try {
      const value = await translateWithItalian({ sourceLanguageId: sourceId, sourceVariantId: variantOf(sourceId), targetLanguageId: targetId, targetVariantId: variantOf(targetId), text }, { onPartial: setPartial, signal: controller.signal })
      if (controller.signal.aborted) return
      setResult(value)
      if (value.status === 'ready') {
        const next = [{ text: text.trim(), translation: value.text, from: sourceId, to: targetId, at: Date.now() }, ...history.filter((item) => item.text !== text.trim() || item.to !== targetId)]
        setHistory(next); writeHistory(next)
      }
      if (claudeReady === false && value.status === 'ready' && value.source === 'claude') setClaudeReady(true)
    } finally {
      if (abortRef.current === controller) setBusy(false)
    }
  }

  // Texto que llegó de otra app: se traduce solo al abrir.
  const autoRan = useRef(false)
  useEffect(() => {
    if (!incoming || autoRan.current) return
    autoRan.current = true
    void submit()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); setCopied(value) } catch { setCopied(null) }
  }
  async function paste() {
    try { const value = await navigator.clipboard.readText(); if (value) { setText(value); reset() } } catch { /* el navegador no deja leer el portapapeles */ }
  }
  function speak(value: string, id: LanguageId) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(value)
    utterance.lang = variantOf(id); utterance.rate = 0.9
    window.speechSynthesis.speak(utterance)
  }
  function swap() {
    const translated = result?.status === 'ready' ? result.text : ''
    setSourceChoice(targetId); setTargetChoice(sourceId)
    if (translated) setText(translated)
    reset()
  }
  function restore(item: HistoryItem) {
    setText(item.text); setSourceChoice(item.from); setTargetChoice(item.to)
    setResult({ status: 'ready', text: item.translation, notes: [], source: 'claude' }); setPartial('')
  }
  function clearHistory() { const previous = history; setHistory([]); writeHistory([]); undo.offer('Historial borrado', () => { setHistory(previous); writeHistory(previous) }) }

  const ready = result?.status === 'ready' ? result : null
  const shownTranslation = ready?.text ?? partial
  const reader = getBaseLanguage() ?? 'es-AR'
  const phonetics = shownTranslation && hasPhonetics(targetId, reader) && shownTranslation.split(/\s+/u).length <= 14 ? spell(targetId, shownTranslation, reader) : undefined
  const showPhonetics = Boolean(phonetics) && phonetics!.toLocaleLowerCase() !== shownTranslation.toLocaleLowerCase()
  const status = claudeReady === null ? 'Conectando…' : claudeReady ? 'Traducción con Claude' : 'Sin Claude: solo palabras del vocabulario.'

  return <div className="translator-view">
    <section className="tr-card" aria-label="Traductor">
      <div className="tr-langs">
        <div className="tr-lang-row" role="group" aria-label="Idioma del texto">
          <span className="tr-lang-label">De</span>
          <select className="tr-select" aria-label="Idioma del texto" value={sourceChoice} disabled={dictation.listening || dictation.transcribing} onChange={(event) => { setSourceChoice(event.target.value as typeof sourceChoice); reset() }}>
            <option value="auto">{sourceChoice === 'auto' && detected ? `Detectar · ${nameOf(detected)}` : 'Detectar idioma'}</option>
            {ids.map((id) => <option key={id} value={id}>{nameOf(id)}</option>)}
          </select>
        </div>
        <button type="button" className="tr-swap" onClick={swap} aria-label="Intercambiar idiomas">⇅</button>
        <div className="tr-lang-row" role="group" aria-label="Traducir al">
          <span className="tr-lang-label">A</span>
          {ids.filter((id) => id !== sourceId).map((id) => <button type="button" key={id} className="tr-chip" aria-pressed={targetId === id} onClick={() => { setTargetChoice(id); reset() }}>{nameOf(id)}</button>)}
        </div>
      </div>

      <DictationControls dictation={dictation} languageName={dictationLanguageName[sourceId] ?? nameOf(sourceId).toLocaleLowerCase('es')} locale={variantOf(sourceId)} heardNote={heardNote ? 'Si alguna palabra no es la que dijiste, corregila antes de traducir.' : null} />
      <div className="tr-input">
        <textarea value={text} lang={variantOf(sourceId)} rows={4} placeholder="Escribí o pegá un texto en cualquier idioma…"
          onChange={(event) => { setText(event.target.value); reset() }}
          onKeyDown={(event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void submit() } }} />
        <div className="tr-input-tools">
          {text ? <button type="button" onClick={() => { setText(''); reset(); setHeardNote(false) }} aria-label="Borrar el texto">✕ Borrar</button> : <button type="button" onClick={() => void paste()}>⎘ Pegar</button>}
          {text && <button type="button" onClick={() => speak(text, sourceId)} aria-label="Escuchar el original">♫</button>}
          <small>{`${text.length} caracteres`}</small>
        </div>
      </div>

      <button type="button" className="tr-submit" onClick={() => void submit()} disabled={!text.trim() || busy || dictation.listening || dictation.transcribing}>
        {slow ? 'Traduciendo…' : `Traducir al ${nameOf(targetId).toLocaleLowerCase('es')}`} <span aria-hidden="true">→</span>
      </button>

      <div className="tr-output" aria-live="polite">
        {shownTranslation ? <>
          <p className="tr-result" lang={variantOf(targetId)}>{shownTranslation}{busy && <span className="tr-caret is-working" aria-hidden="true">▍</span>}</p>
          {showPhonetics && <p className="tr-phonetics" title={phoneticsHint(reader)}>[{phonetics}]</p>}
          {ready && <div className="tr-actions">
            <button type="button" onClick={() => void copy(ready.text)}>{copied === ready.text ? '✓ Copiado' : '⎘ Copiar'}</button>
            <button type="button" onClick={() => speak(ready.text, targetId)}>♫ Escuchar</button>
            <button type="button" onClick={swap}>⇅ Usar como original</button>
          </div>}
          {ready?.alternatives && ready.alternatives.length > 0 && <div className="tr-block"><h3>Otras formas de decirlo</h3>
            {ready.alternatives.map((item) => <button type="button" key={item.text} className="tr-alt" onClick={() => void copy(item.text)} title="Tocá para copiar">
              <span lang={variantOf(targetId)}>{item.text}</span>{item.note && <small>{item.note}</small>}{copied === item.text && <em>✓ Copiado</em>}
            </button>)}
          </div>}
          {ready?.glossary && ready.glossary.length > 0 && <div className="tr-block"><h3>Palabras clave</h3>
            <div className="tr-glossary">{ready.glossary.map((item) => <span key={item.source + item.target}><b lang={variantOf(sourceId)}>{item.source}</b><span aria-hidden="true">→</span><span lang={variantOf(targetId)}>{item.target}</span></span>)}</div>
          </div>}
          {ready && ready.notes.length > 0 && <div className="tr-block"><h3>{ready.source === 'dictionary' ? 'Definición y ejemplo' : 'Notas'}</h3><ul className="tr-notes">{ready.notes.map((note) => <li key={note}>{note}</li>)}</ul></div>}
          {ready?.source === 'dictionary' && <p className="tr-source">Del vocabulario de Vocably</p>}
        </> : <p className="tr-placeholder">{result?.status === 'unavailable' ? result.message : slow ? 'Traduciendo…' : 'La traducción aparece acá. Atajo: Ctrl + Enter.'}</p>}
      </div>
      <p className="tr-status"><i className={'status-dot' + (claudeReady ? '' : ' is-off')} /> {status}</p>
      {claudeReady === false && <button type="button" className="claude-connect" onClick={openClaudeConnection}>Conectar con Claude</button>}
    </section>

    {history.length > 0 && <section className="tr-history" aria-label="Historial">
      <div className="tr-history-head"><h3>Recientes</h3><button type="button" onClick={clearHistory}>Borrar historial</button></div>
      {history.slice(0, 8).map((item) => <button type="button" key={item.at} className="tr-history-item" onClick={() => restore(item)}>
        <small>{flag[item.from]} → {flag[item.to]}</small><span>{item.text}</span><span className="tr-history-translation">{item.translation}</span>
      </button>)}
    </section>}
    {undo.toast}
  </div>
}

const MODE_KEY = 'vocably.translator.mode'
const readMode = (): 'multi' | 'single' => { try { return localStorage.getItem(MODE_KEY) === 'single' ? 'single' : 'multi' } catch { return 'multi' } }

/** Traductor: «Todos los idiomas» (una frase → cada idioma con sus cuatro registros) o «Un idioma» (con alternativas y notas). */
export function TranslatorView(props: Props) {
  const [mode, setMode] = useState<'multi' | 'single'>(readMode)
  function choose(next: 'multi' | 'single') { setMode(next); try { localStorage.setItem(MODE_KEY, next) } catch { /* sin almacenamiento */ } }
  return <div className="content-view translator-view">
    <div className="words-tabs tr-modes" role="tablist" aria-label="Modo del traductor">
      <button type="button" role="tab" aria-selected={mode === 'multi'} onClick={() => choose('multi')}>Todos los idiomas</button>
      <button type="button" role="tab" aria-selected={mode === 'single'} onClick={() => choose('single')}>Un idioma</button>
    </div>
    {mode === 'multi' ? <MultiTranslator workspaces={props.workspaces} /> : <SingleTranslator {...props} />}
  </div>
}
