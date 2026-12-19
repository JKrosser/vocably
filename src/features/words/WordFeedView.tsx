import { scrollBehavior } from '../../lib/motion'
import { useMemo, useRef, useState } from 'react'
import type { LanguageId, LanguageWorkspace } from '../languages/types.ts'
import { displayLanguageName } from '../languages/storage.ts'
import { languageKey, vocabularyV39, type V39Lexeme } from '../game/v39/content.ts'
import { germanArticle } from '../languages/engines/de/correction.ts'
import { hasRioplatensePhonetics, rioplatensePhonetics } from '../languages/phonetics.ts'
import { TopicsView } from './TopicsView.tsx'
import { ExpressionsView } from './ExpressionsView.tsx'
import { FrequentWordsView } from './FrequentWordsView.tsx'
import './words.css'

type Props = {
  workspace: LanguageWorkspace
  workspaces: LanguageWorkspace[]
  onUpdateVocabulary: (languageId: LanguageId, vocabulary: LanguageWorkspace['gameProgress']['vocabulary']) => void
}
type Filter = 'new' | 'saved' | 'all'

const levelNames = ['Todos', 'Básico', 'Inicial', 'Intermedio', 'Avanzado', 'Experto'] as const

/** Mezcla estable para una sesión: cada vez que entrás a «Palabras» el orden cambia. */
function shuffled<T>(items: readonly T[], seed: number): T[] {
  const result = [...items]
  let state = seed
  const random = () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296 }
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other]!, result[index]!]
  }
  return result
}

export function WordFeedView({ workspace, workspaces, onUpdateVocabulary }: Props) {
  const progress = workspace.gameProgress.vocabulary
  const key = languageKey[workspace.id]
  const fallbackTarget = workspace.id === 'es-AR' ? 'en' : 'es-AR'
  const [targetId, setTargetId] = useState<LanguageId>(progress.translationTargetLanguageId !== workspace.id ? progress.translationTargetLanguageId : fallbackTarget)
  const [tab, setTab] = useState<'feed' | 'frequent' | 'topics' | 'expressions'>('feed')
  const [filter, setFilter] = useState<Filter>('new')
  // Nivel inicial según el nivel de estudio del espacio (A1 → básico … C1/C2 → experto).
  const [level, setLevel] = useState(() => ({ A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 5 } as Record<string, number>)[workspace.studyLevel] ?? 0)
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1_000_000))
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set())
  const [current, setCurrent] = useState(0)
  const feedRef = useRef<HTMLDivElement>(null)
  const known = useMemo(() => new Set(progress.knownWordIds), [progress.knownWordIds])
  const saved = useMemo(() => new Set(progress.savedWordIds), [progress.savedWordIds])

  // La lista se arma al cambiar el filtro o el nivel; marcar palabras no la reordena mientras deslizás.
  const [snapshot, setSnapshot] = useState(() => ({ known: new Set(progress.knownWordIds), saved: new Set(progress.savedWordIds) }))
  const words = useMemo(() => {
    const pool = vocabularyV39.filter((item) => (level === 0 || item.difficulty === level)
      && (filter === 'all' || (filter === 'new' ? !snapshot.known.has(item.id) : snapshot.saved.has(item.id))))
    return shuffled(pool, seed)
  }, [filter, level, seed, snapshot])

  function refreshList(next: () => void) {
    next()
    setSnapshot({ known: new Set(progress.knownWordIds), saved: new Set(progress.savedWordIds) })
    setCurrent(0)
    feedRef.current?.scrollTo({ top: 0 })
  }
  function toggle(list: 'knownWordIds' | 'savedWordIds', id: string) {
    const ids = progress[list]
    onUpdateVocabulary(workspace.id, { ...progress, [list]: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] })
  }
  function markKnown(item: V39Lexeme, index: number) {
    const wasKnown = known.has(item.id)
    toggle('knownWordIds', item.id)
    if (!wasKnown) goTo(index + 1)
  }
  function goTo(index: number) {
    const feed = feedRef.current
    const card = feed?.children[index] as HTMLElement | undefined
    if (feed && card) feed.scrollTo({ top: card.offsetTop - feed.offsetTop, behavior: scrollBehavior() })
  }
  function onScroll() {
    const feed = feedRef.current
    if (!feed || !feed.clientHeight) return
    setCurrent(Math.min(words.length - 1, Math.round(feed.scrollTop / feed.clientHeight)))
  }
  function speak(text: string) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = workspace.variantId
    utterance.rate = 0.85
    window.speechSynthesis.speak(utterance)
  }
  function reveal(id: string) { setRevealed((previous) => new Set(previous).add(id)) }

  // La fonética se escribe con la ortografía rioplatense: se muestra cuando la traducción es al español.
  const showPhonetics = targetId === 'es-AR' && hasRioplatensePhonetics(workspace.id)
  const targetKey = languageKey[targetId]
  const target = workspaces.find((item) => item.id === targetId)
  const learnedCount = progress.knownWordIds.length
  const tabs = <div className="words-tabs has-four" role="tablist" aria-label="Forma de aprender">
    <button type="button" role="tab" aria-selected={tab === 'feed'} onClick={() => setTab('feed')}>≋ Deslizar</button>
    <button type="button" role="tab" aria-selected={tab === 'frequent'} onClick={() => setTab('frequent')}>🔝 Top 1000</button>
    <button type="button" role="tab" aria-selected={tab === 'topics'} onClick={() => setTab('topics')}>▦ Temas</button>
    <button type="button" role="tab" aria-selected={tab === 'expressions'} onClick={() => setTab('expressions')}>💬 Expresiones</button>
  </div>
  if (tab === 'expressions') return <div className="content-view words-view">{tabs}<ExpressionsView workspace={workspace} onUpdateVocabulary={onUpdateVocabulary} /></div>
  if (tab === 'frequent') return <div className="content-view words-view">{tabs}<FrequentWordsView workspace={workspace} workspaces={workspaces} translateTo={targetId} onTranslateTo={setTargetId} onUpdateVocabulary={onUpdateVocabulary} /></div>
  if (tab === 'topics') return <div className="content-view words-view">{tabs}<TopicsView workspace={workspace} translateTo={targetId} /></div>
  return <div className="content-view words-view">
    {tabs}
    <section className="words-toolbar" aria-label="Opciones">
      <div className="words-filters" role="group" aria-label="Qué palabras ver">
        {([['new', 'Nuevas'], ['saved', `Guardadas · ${progress.savedWordIds.length}`], ['all', 'Todas']] as const).map(([id, label]) =>
          <button type="button" key={id} aria-pressed={filter === id} onClick={() => refreshList(() => setFilter(id))}>{label}</button>)}
      </div>
      <div className="words-selects">
        <label>Nivel<select value={level} onChange={(event) => { const value = Number(event.target.value); refreshList(() => setLevel(value)) }}>{levelNames.map((name, index) => <option key={name} value={index}>{name}</option>)}</select></label>
        <label>Traducir al<select value={targetId} onChange={(event) => setTargetId(event.target.value as LanguageId)}>{workspaces.filter((item) => item.id !== workspace.id).map((item) => <option key={item.id} value={item.id}>{displayLanguageName(item)}</option>)}</select></label>
      </div>
      <p className="words-stats"><span>{words.length ? `${current + 1} de ${words.length}` : 'Sin palabras'}</span><span>{learnedCount} aprendidas en {displayLanguageName(workspace)}</span></p>
    </section>

    {words.length === 0 ? <div className="words-empty" role="status">
      <strong>{filter === 'saved' ? 'Todavía no guardaste palabras.' : 'Ya marcaste todas las palabras de este nivel.'}</strong>
      <p>{filter === 'saved' ? 'Tocá ☆ Guardar en una palabra para repasarla después.' : 'Probá con otro nivel o mirá «Todas».'}</p>
    </div>
      : <div className="words-feed" ref={feedRef} onScroll={onScroll} tabIndex={0} aria-label="Palabras para deslizar">
        {words.map((item, index) => {
          const entry = item[key], translation = item[targetKey], isOpen = revealed.has(item.id)
          return <article className="word-card" key={item.id} aria-label={entry.word}>
            <div className="word-card-top"><span className="word-level">{levelNames[item.difficulty]}</span>{known.has(item.id) && <span className="word-known">✓ La sabés</span>}</div>
            <div className="word-main">
              <h2 lang={workspace.variantId}>{workspace.id === 'de' && germanArticle(entry.word) && <span className="word-article">{germanArticle(entry.word)} </span>}{entry.word}</h2>
              {showPhonetics && <p className="word-phonetics" title="Cómo se lee, con la ortografía del español rioplatense (la tilde marca la sílaba tónica)">[{rioplatensePhonetics(workspace.id, (workspace.id === 'de' && germanArticle(entry.word) ? germanArticle(entry.word) + ' ' : '') + entry.word)}]</p>}
              <button type="button" className="word-listen" onClick={() => speak(entry.word)} aria-label={'Escuchar ' + entry.word}>♫ Escuchar</button>
              <button type="button" className={'word-translation' + (isOpen ? ' is-open' : '')} onClick={() => reveal(item.id)} aria-expanded={isOpen}>
                {isOpen ? <span lang={target?.variantId}>{translation.word}</span> : <span>Tocá para ver la traducción</span>}
              </button>
            </div>
            <div className="word-details" lang={workspace.variantId}>
              <p className="word-definition">{entry.definition}</p>
              {isOpen && <p className="word-example-translation" lang={target?.variantId}><small>Significado en {target ? displayLanguageName(target).toLocaleLowerCase('es') : ''}:</small> {translation.definition}</p>}
              <p className="word-example">«{entry.example}»<button type="button" onClick={() => speak(entry.example)} aria-label="Escuchar el ejemplo">♫</button></p>
              {isOpen && <p className="word-example-translation" lang={target?.variantId}><small>En {target ? displayLanguageName(target).toLocaleLowerCase('es') : ''}:</small> {translation.example}</p>}
              <div className="word-relations">
                {entry.synonym && <span><small>Sinónimo</small>{entry.synonym}</span>}
                {entry.antonym && <span><small>Antónimo</small>{entry.antonym}</span>}
              </div>
            </div>
            <div className="word-actions">
              <button type="button" className={saved.has(item.id) ? 'is-on' : ''} aria-pressed={saved.has(item.id)} onClick={() => toggle('savedWordIds', item.id)}>{saved.has(item.id) ? '★ Guardada' : '☆ Guardar'}</button>
              <button type="button" className={'primary' + (known.has(item.id) ? ' is-on' : '')} aria-pressed={known.has(item.id)} onClick={() => markKnown(item, index)}>{known.has(item.id) ? '✓ La sé' : 'Ya la sé'}</button>
            </div>
            {index === words.length - 1 && <button type="button" className="word-more" onClick={() => refreshList(() => setSeed(seed + 1))}>Mezclar de nuevo ↻</button>}
          </article>
        })}
      </div>}
  </div>
}
