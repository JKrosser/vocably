import { scrollBehavior, useDelayedFlag } from '../../lib/motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { LanguageId, LanguageWorkspace } from '../languages/types.ts'
import { CLAUDE_CHANGED, IS_PUBLIC_DEMO, getSampler, openClaudeConnection } from '../languages/services/claudeAssist.ts'
import { demoExamples, recordedTranslation } from './demoExamples.ts'
import { detectLanguage } from '../languages/services/languageDetect.ts'
import { isComplete, registerLabels, registers, translateMulti, type MultiTranslation } from '../languages/services/multiTranslation.ts'
import { memorySize, phraseKey, recallTranslation, recentMemory, rememberTranslation, syncMemoryFromArtifact, type MemoryEntry } from '../languages/services/memory.ts'
import { hasPhonetics, phonetics } from '../languages/phonetics.ts'
import { getBaseLanguage } from '../onboarding/baseLanguage.ts'
import { useDictation } from '../dictation/useDictation.ts'
import { DictationControls } from '../dictation/DictationControls.tsx'
import { dictationLanguageName, joinSpeech } from '../dictation/speech.ts'
import { takeIncoming } from '../share/incomingText.ts'
import { fourTones, miniTag, sendToWidget } from '../mini/miniLink.ts'

type Props = { workspaces: LanguageWorkspace[] }

const order: LanguageId[] = ['it', 'en', 'de', 'pt-BR', 'fr', 'es-AR']
const code: Record<LanguageId, string> = { 'es-AR': 'ES', it: 'IT', en: 'EN', de: 'DE', 'pt-BR': 'PT', fr: 'FR' }
const names: Record<LanguageId, string> = { 'es-AR': 'Español', it: 'Italiano', en: 'English', de: 'Deutsch', 'pt-BR': 'Português (Brasil)', fr: 'Français' }
const voice: Record<LanguageId, string> = { 'es-AR': 'es-AR', it: 'it-IT', en: 'en-GB', de: 'de-DE', 'pt-BR': 'pt-BR', fr: 'fr-FR' }
const TAB_KEY = 'vocably.translator.tab'
const CONTEXT_LIMIT = 3

const readTab = (): LanguageId => { try { const value = localStorage.getItem(TAB_KEY) as LanguageId | null; return value && order.includes(value) ? value : 'it' } catch { return 'it' } }

export function MultiTranslator({ workspaces }: Props) {
  const available = useMemo(() => order.filter((id) => workspaces.some((item) => item.id === id)), [workspaces])
  const [incoming] = useState(() => takeIncoming('traducir'))
  const [text, setText] = useState(incoming ?? '')
  const [sourceChoice, setSourceChoice] = useState<LanguageId | 'auto'>('auto')
  const [tab, setTab] = useState<LanguageId>(readTab)
  const [translations, setTranslations] = useState<MultiTranslation | null>(null)
  const [origin, setOrigin] = useState<'claude' | 'memory' | 'recorded' | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const lastSource = useRef<string | null>(null)
  const slow = useDelayedFlag(busy)
  const [elapsed, setElapsed] = useState<number | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [thread, setThread] = useState<string[]>([])
  const [claudeReady, setClaudeReady] = useState<boolean | null>(null)
  const [saved, setSaved] = useState<'artifact' | 'device' | null>(null)
  const [recent, setRecent] = useState<MemoryEntry[]>(() => recentMemory())
  const [count, setCount] = useState(() => memorySize())
  const abortRef = useRef<AbortController | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  const detected = useMemo(() => detectLanguage(text, available), [text, available])
  const sourceId: LanguageId = sourceChoice === 'auto' ? detected ?? 'es-AR' : sourceChoice
  const targets = useMemo(() => available.filter((id) => id !== sourceId), [available, sourceId])
  const activeTab = targets.includes(tab) ? tab : targets[0] ?? 'it'
  // Se dicta en el idioma elegido en «De»; con «Detectar», en el que se detectó o en español.
  const [heardNote, setHeardNote] = useState(false)
  const dictation = useDictation(voice[sourceId], (heard) => {
    setText((previous) => joinSpeech(previous, heard)); setSourceChoice(sourceId); reset(); setHeardNote(true)
  })

  useEffect(() => {
    let alive = true
    const check = () => void getSampler().then((sampler) => { if (alive) setClaudeReady(Boolean(sampler)) })
    check()
    window.addEventListener(CLAUDE_CHANGED, check)
    // Al abrir en otro dispositivo, se trae lo que ya está guardado en el artifact.
    void syncMemoryFromArtifact().then((added) => { if (alive && added) { setRecent(recentMemory()); setCount(memorySize()) } })
    return () => { window.removeEventListener(CLAUDE_CHANGED, check);  alive = false; abortRef.current?.abort() }
  }, [])

  function reset() { setTranslations(null); setOrigin(null); setMessage(null); setCopied(null); setElapsed(null); setSaved(null) }
  function chooseTab(id: LanguageId) {
    setTab(id); try { localStorage.setItem(TAB_KEY, id) } catch { /* sin almacenamiento */ }
    // Los otros idiomas se piden recién cuando se tocan: cada consulta traduce uno solo.
    if (translations && lastSource.current && !busy && !isComplete(translations, [id])) void translateInto(id, lastSource.current, false)
  }

  /** Traduce la frase al idioma de la pestaña. Lo ya traducido a otros idiomas se conserva. */
  async function translateInto(id: LanguageId, source: string, force: boolean) {
    abortRef.current?.abort()
    const controller = new AbortController(); abortRef.current = controller
    setBusy(true); setMessage(null)
    const started = Date.now()
    try {
      // 1. Memoria: una frase ya traducida sale al instante y sin conexión.
      const remembered = await recallTranslation(source, sourceId)
      if (controller.signal.aborted) return
      const known: MultiTranslation = { ...(remembered?.translations ?? {}) }
      if (force) delete known[id]
      if (isComplete(known, [id])) { setTranslations(known); setOrigin('memory'); setElapsed(Date.now() - started); return true }
      // En la demo pública, si no hay Claude, una frase de ejemplo muestra su respuesta grabada.
      const recordedAll = IS_PUBLIC_DEMO ? recordedTranslation(source) : undefined
      const recorded = recordedAll?.[id] ? recordedAll : undefined
      if (recorded && claudeReady === false) { setTranslations(recorded); setOrigin('recorded'); setElapsed(Date.now() - started); return true }
      // 2. Claude: una consulta corta, solo para este idioma, mostrada mientras llega.
      const result = await translateMulti({ text: source, source: sourceId, targets: [id], context: thread }, { signal: controller.signal, onPartial: (partial) => { if (!controller.signal.aborted) { setTranslations({ ...known, ...partial }); setOrigin('claude') } } })
      if (controller.signal.aborted) return
      setElapsed(Date.now() - started)
      if (result.status !== 'ready') {
        if (recorded) { setTranslations(recorded); setOrigin('recorded'); return true }
        setMessage(result.message); setTranslations(Object.keys(known).length ? known : null); return
      }
      const merged: MultiTranslation = { ...known, ...result.translations }
      setTranslations(merged); setOrigin('claude'); setClaudeReady(true)
      if (isComplete(merged, [id])) {
        // En el APK, el widget «Traductor y corrector» muestra la última traducción, también la hecha en la app.
        const tones = fourTones(merged[id])
        if (tones) sendToWidget({ kind: 'traducir', source, sourceLang: miniTag[sourceId], lang: miniTag[id], registers: tones })
        const entry: MemoryEntry = { key: phraseKey(source, sourceId), source, sourceLanguageId: sourceId, at: Date.now(), translations: merged }
        const where = await rememberTranslation(entry)
        if (!controller.signal.aborted) { setSaved(where); setRecent(recentMemory()); setCount(memorySize()) }
      }
      return true
    } finally {
      if (abortRef.current === controller) setBusy(false)
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'nearest' }))
    }
  }

  async function submit(force = false, given?: string) {
    const source = (given ?? text).trim()
    if (!source || busy) return
    if (dictation.listening) dictation.stop()
    reset(); setHeardNote(false); lastSource.current = source
    if (await translateInto(activeTab, source, force)) setThread((previous) => [...previous, source].slice(-CONTEXT_LIMIT))
  }

  // Texto que llegó de otra app: se traduce solo al abrir.
  const autoRan = useRef(false)
  useEffect(() => {
    if (!incoming || autoRan.current) return
    autoRan.current = true
    void submit(false, incoming)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function copy(value: string) { try { await navigator.clipboard.writeText(value); setCopied(value) } catch { setCopied(null) } }
  async function paste() { try { const value = await navigator.clipboard.readText(); if (value) { setText(value); reset() } } catch { /* el navegador no deja leer el portapapeles */ } }
  function speak(value: string, id: LanguageId) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(value)
    utterance.lang = voice[id]; utterance.rate = 0.9
    window.speechSynthesis.speak(utterance)
  }
  function restore(entry: MemoryEntry) {
    abortRef.current?.abort(); setBusy(false)
    setText(entry.source); setSourceChoice(entry.sourceLanguageId); reset()
    setTranslations(entry.translations); setOrigin('memory'); lastSource.current = entry.source
  }
  function phoneticFor(id: LanguageId, value: string, given?: string): string | undefined {
    // La pronunciación se escribe con la ortografía del idioma de la persona (el base).
    const reader = getBaseLanguage() ?? 'es-AR'
    if (given && reader === 'es-AR' && sourceId === 'es-AR') return given
    if (!hasPhonetics(id, reader)) return undefined
    const computed = phonetics(id, value, reader)
    return computed && computed.toLocaleLowerCase() !== value.toLocaleLowerCase() ? computed : undefined
  }

  const current = translations?.[activeTab]
  const status = claudeReady === null ? 'Conectando…' : claudeReady ? 'Traducción con Claude' : 'Sin Claude: solo frases de tu memoria.'
  return <div className="translator-view">
    <section className="tr-card" aria-label="Traductor a varios idiomas">
      <div className="tr-lang-row" role="group" aria-label="Idioma del texto">
        <span className="tr-lang-label">De</span>
        <select className="tr-select" aria-label="Idioma del texto" value={sourceChoice} disabled={dictation.listening || dictation.transcribing} onChange={(event) => { setSourceChoice(event.target.value as LanguageId | 'auto'); reset() }}>
          <option value="auto">{sourceChoice === 'auto' && detected ? `Detectar · ${names[detected]}` : 'Detectar idioma'}</option>
          {['es-AR' as LanguageId, ...available.filter((id) => id !== 'es-AR')].filter((id) => available.includes(id)).map((id) => <option key={id} value={id}>{names[id]}</option>)}
        </select>
      </div>
      <DictationControls dictation={dictation} languageName={dictationLanguageName[sourceId] ?? names[sourceId]} locale={voice[sourceId]} heardNote={heardNote ? 'Si alguna palabra no es la que dijiste, corregila antes de traducir.' : null} />
      <div className="tr-input">
        <textarea value={text} rows={3} lang={voice[sourceId]} placeholder="Escribí una frase y salen todos los idiomas…"
          onChange={(event) => { setText(event.target.value); reset() }}
          onKeyDown={(event) => { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); void submit() } }} />
        {IS_PUBLIC_DEMO && !text && <div className="mt-examples" aria-label="Frases de ejemplo">
          <span>Probá con un ejemplo:</span>
          {demoExamples.map((example) => <button type="button" key={example.source} onClick={() => { setText(example.source); void submit(false, example.source) }}>{example.source}</button>)}
        </div>}
        <div className="tr-input-tools">
          {text ? <button type="button" onClick={() => { setText(''); reset(); setHeardNote(false) }}>✕ Borrar</button> : <button type="button" onClick={() => void paste()}>⎘ Pegar</button>}
          {thread.length > 0 && <button type="button" onClick={() => { setThread([]); setText(''); reset() }} title="Olvida las frases anteriores">↺ Nueva conversación</button>}
          <small>{thread.length > 0 ? `Contexto: ${thread.length} ${thread.length === 1 ? 'frase' : 'frases'}` : `${`${text.length} caracteres`}`}</small>
        </div>
      </div>
      <button type="button" className="tr-submit" onClick={() => void submit()} disabled={!text.trim() || busy || dictation.listening || dictation.transcribing}>{slow ? 'Traduciendo…' : 'Traducir'} <span aria-hidden="true">→</span></button>

      <div ref={resultRef} className="mt-result" aria-live="polite">
        {message && <p className="tr-placeholder">{message}</p>}
        {translations && <>
          <div className="mt-tabs" role="tablist" aria-label="Idioma de la traducción">
            {targets.map((id) => {
              const ready = registers.filter((register) => translations[id]?.[register]?.text).length
              return <button type="button" role="tab" key={id} aria-selected={activeTab === id} className={'mt-tab' + (ready === 0 ? ' is-pending' : '')} onClick={() => chooseTab(id)}>{code[id]}{busy && ready > 0 && ready < registers.length && <i aria-hidden="true">…</i>}</button>
            })}
          </div>
          <h3 className="mt-language">{names[activeTab]}</h3>
          <div className="mt-variants">
            {registers.map((register) => {
              const variant = current?.[register]
              const phonetic = variant ? phoneticFor(activeTab, variant.text, variant.phonetic) : undefined
              return <article key={register} className={'mt-variant' + (variant ? '' : ' is-empty')}>
                <header><span className={'mt-register is-' + register}>{registerLabels[register]}</span>
                  {variant && <span className="mt-actions">
                    <button type="button" onClick={() => speak(variant.text, activeTab)} aria-label={'Escuchar ' + registerLabels[register]}>♫</button>
                    <button type="button" className="mt-copy" onClick={() => void copy(variant.text)}>{copied === variant.text ? '✓ Copiado' : '⎘ Copiar'}</button>
                  </span>}
                </header>
                {variant ? <>
                  <p className="mt-text" lang={voice[activeTab]}>{variant.text}</p>
                  {phonetic && <button type="button" className="mt-phonetic" onClick={() => void copy(phonetic)} title="Tocá para copiar la pronunciación">{copied === phonetic ? '✓ Copiada' : phonetic}</button>}
                </> : <p className="mt-text is-waiting">{busy ? '…' : '—'}</p>}
              </article>
            })}
          </div>
          {!busy && origin === 'memory' && <p className="mt-origin"><span>⚡ De tu memoria, sin consultar a Claude.</span><button type="button" onClick={() => void submit(true)}>Traducir de nuevo</button></p>}
          {!busy && origin === 'recorded' && <p className="mt-origin"><span>● Respuesta real de Claude, grabada para la demo: ahora no se pudo consultar en vivo.</span></p>}
          {!busy && origin === 'claude' && <p className="mt-origin"><span>{elapsed ? `${(elapsed / 1000).toFixed(1)} s` : ''}{saved === 'artifact' ? ' · Guardada en tu memoria' : saved === 'device' ? ' · Guardada en este dispositivo' : ''}</span></p>}
        </>}
        {!translations && !message && <p className="tr-placeholder">{slow ? 'Traduciendo…' : 'Una frase → todos tus idiomas, con cuatro registros y pronunciación. Elegís el idioma con los botones.'}</p>}
      </div>
      <p className="tr-status"><i className={'status-dot' + (claudeReady ? '' : ' is-off')} /> {status}{count > 0 ? ` · ${count} ${count === 1 ? 'frase guardada' : 'frases guardadas'}` : ''}</p>
      {claudeReady === false && <button type="button" className="claude-connect" onClick={openClaudeConnection}>Conectar con Claude</button>}
    </section>

    {recent.length > 0 && <section className="tr-history" aria-label="Tu memoria">
      <div className="tr-history-head"><h3>Tu memoria · recientes</h3></div>
      {recent.map((entry) => <button type="button" key={entry.key} className="tr-history-item" onClick={() => restore(entry)}>
        <small>{code[entry.sourceLanguageId]} → {order.filter((id) => entry.translations[id]).map((id) => code[id]).join(' · ')}</small>
        <span>{entry.source}</span>
        <span className="tr-history-translation">{entry.translations.it?.chat?.text ?? Object.values(entry.translations)[0]?.chat?.text ?? ''}</span>
      </button>)}
    </section>}
  </div>
}
