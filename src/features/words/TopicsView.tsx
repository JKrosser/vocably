import { useCallback, useEffect, useMemo, useState } from 'react'
import type { LanguageId, LanguageWorkspace } from '../languages/types.ts'
import { hasPhonetics, phonetics as spell } from '../languages/phonetics.ts'
import { bareWord, topics, withoutArticle, type Topic, type TopicWord } from './topics.ts'

type Props = { workspace: LanguageWorkspace; translateTo: LanguageId }
type Mode = 'explore' | 'listen' | 'speak' | 'write'
type SpeechResultEvent = { results: ArrayLike<ArrayLike<{ transcript: string }>> }
type Recognition = { lang: string; interimResults: boolean; maxAlternatives: number; onresult: ((event: SpeechResultEvent) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; stop: () => void }

const levelNames = ['Todos', 'Básico', 'Intermedio', 'Avanzado'] as const
const ROUND = 10

function speechRecognition(): (new () => Recognition) | undefined {
  const scope = globalThis as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition
}
const normalize = (value: string) => bareWord(value).normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/gu, 'ss').replace(/[^\p{L}\s]/gu, '').replace(/\s+/gu, ' ').trim()
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0]!; row[0] = i
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j]!
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1))
      previous = current
    }
  }
  return row[b.length]!
}
/** ¿Coincide lo dicho o escrito? Sin artículo, sin tildes y con una letra de margen en palabras largas. */
function matches(answer: string, expected: string): 'exact' | 'close' | 'no' {
  const a = normalize(answer), b = normalize(expected)
  if (!a) return 'no'
  if (a === b) return answer.trim().toLocaleLowerCase() === expected.toLocaleLowerCase() || bareWord(answer) === bareWord(expected) ? 'exact' : 'close'
  return b.length >= 5 && distance(a, b) <= 1 ? 'close' : 'no'
}
function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) { const other = Math.floor(Math.random() * (index + 1)); [result[index], result[other]] = [result[other]!, result[index]!] }
  return result
}

export function TopicsView({ workspace, translateTo }: Props) {
  const lang = workspace.id
  const [topic, setTopic] = useState<Topic | null>(null)
  const [mode, setMode] = useState<Mode>('explore')
  const [level, setLevel] = useState(0)
  const [selected, setSelected] = useState<TopicWord | null>(null)
  const Recognizer = speechRecognition()
  // La pronunciación se escribe con la ortografía del idioma en el que se lee la traducción.
  const phonetics = hasPhonetics(lang, translateTo)

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = workspace.variantId; utterance.rate = 0.85
    window.speechSynthesis.speak(utterance)
  }, [workspace.variantId])

  if (!topic) return <div className="topics-grid">
    {topics.map((item) => <button type="button" key={item.id} className="topic-card" onClick={() => { setTopic(item); setMode('explore'); setSelected(null) }}>
      <span className="topic-emoji" aria-hidden="true">{item.emoji}</span>
      <strong lang={workspace.variantId}>{item.names[lang]}</strong>
      <small>{item.names[translateTo]} · {item.words.length}</small>
    </button>)}
  </div>

  const words = topic.words.filter((item) => level === 0 || item.level === level)
  return <div className="topic-view">
    <div className="topic-head">
      <button type="button" className="topic-back" onClick={() => setTopic(null)}>← Temas</button>
      <h2><span aria-hidden="true">{topic.emoji}</span> {topic.names[lang]}</h2>
    </div>
    <div className="words-filters" role="tablist" aria-label="Modo">
      {([['explore', 'Explorar'], ['listen', 'Escuchar'], ...(Recognizer ? [['speak', 'Hablar']] : []), ['write', 'Escribir']] as [Mode, string][]).map(([id, label]) =>
        <button type="button" role="tab" key={id} aria-pressed={mode === id} aria-selected={mode === id} onClick={() => { setMode(id); setSelected(null) }}>{label}</button>)}
    </div>
    <div className="topic-levels" role="group" aria-label="Nivel">
      {levelNames.map((name, index) => <button type="button" key={name} aria-pressed={level === index} onClick={() => setLevel(index)}>{name}</button>)}
    </div>

    {mode === 'explore' && <>
      <p className="topic-hint">Tocá un objeto para escucharlo y ver cómo se escribe.</p>
      {selected && <div className="topic-detail" aria-live="polite">
        <span className="topic-detail-emoji" aria-hidden="true">{selected.emoji}</span>
        <div><strong lang={workspace.variantId}>{selected.words[lang]}</strong>
          {phonetics && <span className="word-phonetics">[{spell(lang, selected.words[lang], translateTo)}]</span>}
          <small>{selected.words[translateTo]}</small></div>
        <button type="button" className="word-listen" onClick={() => speak(selected.words[lang])} aria-label="Escuchar de nuevo">♫</button>
      </div>}
      <div className="topic-tiles">
        {words.map((item) => <button type="button" key={item.id} className={'topic-tile' + (selected?.id === item.id ? ' is-selected' : '')}
          onClick={() => { setSelected(item); speak(item.words[lang]) }} aria-label={item.words[lang]}>
          <span aria-hidden="true">{item.emoji}</span><small lang={workspace.variantId}>{withoutArticle(item.words[lang])}</small>
        </button>)}
      </div>
    </>}
    {mode === 'listen' && <ListenGame key={topic.id + level} words={words} lang={lang} translateTo={translateTo} speak={speak} />}
    {mode === 'speak' && Recognizer && <SpeakGame key={topic.id + level} words={words} lang={lang} variant={workspace.variantId} translateTo={translateTo} speak={speak} Recognizer={Recognizer} />}
    {mode === 'write' && <WriteGame key={topic.id + level} words={words} lang={lang} variant={workspace.variantId} translateTo={translateTo} speak={speak} />}
  </div>
}

type GameProps = { words: readonly TopicWord[]; lang: LanguageId; translateTo: LanguageId; speak: (text: string) => void }

function useRound(words: readonly TopicWord[]) {
  const [queue, setQueue] = useState(() => shuffle(words).slice(0, Math.min(ROUND, words.length)))
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const restart = () => { setQueue(shuffle(words).slice(0, Math.min(ROUND, words.length))); setIndex(0); setScore(0) }
  return { queue, index, score, current: queue[index], done: index >= queue.length, next: (correct: boolean) => { if (correct) setScore((value) => value + 1); setIndex((value) => value + 1) }, restart }
}
function RoundEnd({ score, total, restart }: { score: number; total: number; restart: () => void }) {
  return <div className="topic-end"><strong>{score} de {total}</strong><p>{score === total ? '¡Perfecto!' : score >= total * 0.7 ? 'Muy bien.' : 'Seguí practicando: repetí la ronda.'}</p><button type="button" className="tr-submit" onClick={restart}>Otra ronda ↻</button></div>
}

/** Escuchar: suena una palabra y hay que tocar el objeto correcto. */
function ListenGame({ words, lang, translateTo, speak }: GameProps) {
  const round = useRound(words)
  const [picked, setPicked] = useState<string | null>(null)
  const current0 = round.current
  const options = useMemo(() => current0 ? shuffle([current0, ...shuffle(words.filter((item) => item.id !== current0.id && item.emoji !== current0.emoji)).slice(0, 5)]) : [], [current0, words])
  if (words.length < 4) return <p className="topic-hint">Este nivel tiene pocas palabras para jugar: elegí «Todos».</p>
  if (round.done || !round.current) return <RoundEnd score={round.score} total={round.queue.length} restart={round.restart} />
  const current = round.current
  return <div className="topic-game">
    <p className="topic-progress">{round.index + 1} / {round.queue.length} · {round.score} aciertos</p>
    <button type="button" className="topic-play" onClick={() => speak(current.words[lang])}>♫ {picked ? current.words[lang] : 'Escuchar'}</button>
    <div className="topic-tiles is-options">
      {options.map((item) => {
        const state = picked ? (item.id === current.id ? ' is-right' : item.id === picked ? ' is-wrong' : '') : ''
        return <button type="button" key={item.id} className={'topic-tile' + state} disabled={Boolean(picked)} onClick={() => setPicked(item.id)} aria-label={item.words[translateTo]}><span aria-hidden="true">{item.emoji}</span>{picked && <small>{withoutArticle(item.words[lang])}</small>}</button>
      })}
    </div>
    {picked && <button type="button" className="tr-submit" onClick={() => { round.next(picked === current.id); setPicked(null); }}>{round.index + 1 < round.queue.length ? 'Siguiente →' : 'Ver resultado'}</button>}
    {!picked && <AutoPlay key={current.id} text={current.words[lang]} speak={speak} />}
  </div>
}
function AutoPlay({ text, speak }: { text: string; speak: (text: string) => void }) {
  // Se reproduce una vez al aparecer la pregunta.
  useEffect(() => { const timer = setTimeout(() => speak(text), 250); return () => clearTimeout(timer) }, [text, speak])
  return null
}

/** Hablar: se muestra el objeto y hay que decirlo en voz alta. */
function SpeakGame({ words, lang, variant, translateTo, speak, Recognizer }: GameProps & { variant: string; Recognizer: new () => Recognition }) {
  const round = useRound(words)
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState<{ text: string; verdict: 'exact' | 'close' | 'no' } | null>(null)
  const [tries, setTries] = useState(0)
  if (round.done || !round.current) return <RoundEnd score={round.score} total={round.queue.length} restart={round.restart} />
  const current = round.current
  function listen() {
    const recognition = new Recognizer()
    recognition.lang = variant; recognition.interimResults = false; recognition.maxAlternatives = 5
    recognition.onresult = (event) => {
      const alternatives = Array.from(event.results[0] ?? []).map((item) => item.transcript)
      const best = alternatives.map((text) => ({ text, verdict: matches(text, current.words[lang]) })).sort((a, b) => ['exact', 'close', 'no'].indexOf(a.verdict) - ['exact', 'close', 'no'].indexOf(b.verdict))[0]
      setHeard(best ?? { text: '', verdict: 'no' }); setTries((value) => value + 1)
    }
    recognition.onerror = () => { setListening(false); setHeard({ text: '', verdict: 'no' }) }
    recognition.onend = () => setListening(false)
    setHeard(null); setListening(true); recognition.start()
  }
  const solved = heard?.verdict === 'exact' || heard?.verdict === 'close'
  return <div className="topic-game">
    <p className="topic-progress">{round.index + 1} / {round.queue.length} · {round.score} aciertos</p>
    <div className="topic-big" aria-hidden="true">{current.emoji}</div>
    <p className="topic-question">¿Cómo se dice <strong>{current.words[translateTo]}</strong>?</p>
    <button type="button" className={'topic-mic' + (listening ? ' is-on' : '')} onClick={listen} disabled={listening}>{listening ? '● Escuchando…' : '🎤 Tocá y hablá'}</button>
    {heard && <div className={'topic-feedback ' + (solved ? 'is-ok' : 'is-bad')} aria-live="polite">
      <p>{heard.text ? <>Entendí: «{heard.text}»</> : 'No te escuché bien.'}</p>
      <p>{heard.verdict === 'exact' ? '¡Perfecto!' : heard.verdict === 'close' ? 'Casi: revisá la pronunciación.' : 'Probá de nuevo.'} La palabra es <strong>{current.words[lang]}</strong> <button type="button" className="word-listen" onClick={() => speak(current.words[lang])}>♫</button></p>
    </div>}
    {(solved || tries >= 2) && <button type="button" className="tr-submit" onClick={() => { round.next(solved); setHeard(null); setTries(0) }}>Siguiente →</button>}
  </div>
}

/** Escribir: se muestra el objeto y hay que escribir la palabra (el artículo suma). */
function WriteGame({ words, lang, variant, translateTo, speak }: GameProps & { variant: string }) {
  const round = useRound(words)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState<'exact' | 'close' | 'no' | null>(null)
  if (round.done || !round.current) return <RoundEnd score={round.score} total={round.queue.length} restart={round.restart} />
  const current = round.current
  const expected = current.words[lang]
  const needsArticle = expected !== bareWord(expected) && (lang === 'de' || lang === 'it')
  const articleMissing = needsArticle && checked && checked !== 'no' && normalize(answer) === normalize(expected) && !answer.trim().toLocaleLowerCase().startsWith(expected.split(/\s|'/u)[0]!.toLocaleLowerCase())
  function check() { const verdict = matches(answer, expected); setChecked(verdict); speak(expected) }
  return <div className="topic-game">
    <p className="topic-progress">{round.index + 1} / {round.queue.length} · {round.score} aciertos</p>
    <div className="topic-big" aria-hidden="true">{current.emoji}</div>
    <p className="topic-question"><strong>{current.words[translateTo]}</strong>{needsArticle ? ' · con artículo' : ''}</p>
    <form className="topic-write" onSubmit={(event) => { event.preventDefault(); if (checked) { round.next(checked !== 'no'); setAnswer(''); setChecked(null) } else if (answer.trim()) check() }}>
      <input value={answer} lang={variant} autoCapitalize="off" autoComplete="off" spellCheck={false} onChange={(event) => setAnswer(event.target.value)} disabled={Boolean(checked)} placeholder="Escribí la palabra…" aria-label="Tu respuesta" />
      <button type="submit" className="tr-submit" disabled={!answer.trim() && !checked}>{checked ? 'Siguiente →' : 'Comprobar'}</button>
    </form>
    {checked && <div className={'topic-feedback ' + (checked === 'no' ? 'is-bad' : 'is-ok')} aria-live="polite">
      <p>{checked === 'exact' && !articleMissing ? '¡Perfecto!' : checked === 'no' ? 'No es esa.' : articleMissing ? 'Bien, pero acordate del artículo.' : 'Casi: revisá la ortografía.'} <strong lang={variant}>{expected}</strong></p>
    </div>}
  </div>
}
