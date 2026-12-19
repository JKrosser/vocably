import { useMemo, useState } from 'react'
import type { LanguageId, LanguageWorkspace } from '../languages/types.ts'
import { displayLanguageName } from '../languages/storage.ts'
import { hasPhonetics, phonetics, phoneticsHint } from '../languages/phonetics.ts'
import { frequentWordsFor } from './frequentWords.ts'

type Props = {
  workspace: LanguageWorkspace
  workspaces: LanguageWorkspace[]
  translateTo: LanguageId
  onTranslateTo: (languageId: LanguageId) => void
  onUpdateVocabulary: (languageId: LanguageId, vocabulary: LanguageWorkspace['gameProgress']['vocabulary']) => void
}
type Filter = 'all' | 'new' | 'known'
const BLOCK = 100

export function FrequentWordsView({ workspace, workspaces, translateTo, onTranslateTo, onUpdateVocabulary }: Props) {
  const progress = workspace.gameProgress.vocabulary
  const all = useMemo(() => frequentWordsFor(workspace.id), [workspace.id])
  const [block, setBlock] = useState(0)
  const [filter, setFilter] = useState<Filter>('all')
  const [showTranslations, setShowTranslations] = useState(true)
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set())
  const known = useMemo(() => new Set(progress.knownWordIds), [progress.knownWordIds])
  const target = workspaces.find((item) => item.id === translateTo)
  const showPhonetics = hasPhonetics(workspace.id, translateTo)
  const knownCount = all.filter((item) => known.has(item.id)).length
  const alreadyInApp = all.filter((item) => item.inApp).length
  const blocks = Math.ceil(all.length / BLOCK)

  const list = useMemo(() => all.slice(block * BLOCK, (block + 1) * BLOCK)
    .filter((item) => filter === 'all' || (filter === 'known') === known.has(item.id)), [all, block, filter, known])

  if (!all.length) return <div className="words-empty"><strong>Todavía no hay ranking para este idioma.</strong></div>

  function speak(text: string) {
    if (!('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text.replace(/\s*\(.*?\)/gu, ''))
    utterance.lang = workspace.variantId; utterance.rate = 0.85
    window.speechSynthesis.speak(utterance)
  }
  function toggleKnown(id: string) {
    const ids = progress.knownWordIds
    onUpdateVocabulary(workspace.id, { ...progress, knownWordIds: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] })
  }

  return <section className="frequent-view" aria-label={`Las ${all.length} más usadas`}>
    <header className="frequent-head">
      <h2>{`Las ${all.length} más usadas · ${displayLanguageName(workspace)}`}</h2>
      <p>Ordenadas por cuánto aparecen en los subtítulos de películas y series: son las que más vas a escuchar, así que conviene aprenderlas primero.</p>
      <div className="frequent-meter" role="progressbar" aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={knownCount} aria-label="Palabras que ya sabés">
        <span style={{ width: `${(knownCount / all.length) * 100}%` }} />
      </div>
      <p className="words-stats"><span>{`${knownCount} de ${all.length} ya las sabés`}</span><span>{`${alreadyInApp} ya estaban en otras partes de Palabras`}</span></p>
    </header>

    <div className="frequent-blocks" role="group" aria-label="Tramo del ranking">
      {Array.from({ length: blocks }, (_, index) => {
        const slice = all.slice(index * BLOCK, (index + 1) * BLOCK)
        const done = slice.filter((item) => known.has(item.id)).length
        return <button type="button" key={index} aria-pressed={block === index} onClick={() => setBlock(index)}>
          {index * BLOCK + 1}–{index * BLOCK + slice.length}{done > 0 && <small>{done === slice.length ? '✓' : done}</small>}
        </button>
      })}
    </div>

    <div className="words-toolbar">
      <div className="words-selects is-single">
        <label>Traducir al<select value={translateTo} onChange={(event) => onTranslateTo(event.target.value as LanguageId)}>{workspaces.filter((item) => item.id !== workspace.id).map((item) => <option key={item.id} value={item.id}>{displayLanguageName(item)}</option>)}</select></label>
      </div>
      <div className="words-filters" role="group" aria-label="Qué palabras ver">
        {([['all', 'Todas'], ['new', 'Por aprender'], ['known', 'Ya las sé']] as const).map(([id, label]) =>
          <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
        <button type="button" aria-pressed={!showTranslations} onClick={() => { setShowTranslations(!showTranslations); setRevealed(new Set()) }}>
          Ocultar traducciones
        </button>
      </div>
    </div>

    {list.length === 0 ? <div className="words-empty" role="status">
      <strong>{filter === 'known' ? 'Todavía no marcaste palabras de este tramo.' : '¡Ya sabés todas las palabras de este tramo!'}</strong>
      <p>{filter === 'known' ? 'Tocá ✓ en las que ya sepas.' : 'Pasá al tramo siguiente.'}</p>
    </div>
      : <ol className="frequent-list" start={list[0]!.rank}>
        {list.map((item) => {
          const open = showTranslations || revealed.has(item.id)
          const isKnown = known.has(item.id)
          return <li key={item.id} className={'frequent-row' + (isKnown ? ' is-known' : '')}>
            <span className="frequent-rank" aria-hidden="true">{item.rank}</span>
            <div className="frequent-word">
              <strong lang={workspace.variantId}>{item.word}</strong>
              {showPhonetics && <small className="frequent-phonetics" title={phoneticsHint(translateTo)}>[{phonetics(workspace.id, item.word.replace(/\s*\(.*?\)/gu, '').split(' / ')[0] ?? item.word, translateTo)}]</small>}
              {open
                ? <span className="frequent-translation" lang={target?.variantId}>{item.translations[translateTo]}</span>
                : <button type="button" className="frequent-reveal" onClick={() => setRevealed((previous) => new Set(previous).add(item.id))}>Ver traducción</button>}
            </div>
            <button type="button" className="frequent-listen" onClick={() => speak(item.word)} aria-label={'Escuchar ' + item.word}>♫</button>
            <button type="button" className={'frequent-check' + (isKnown ? ' is-on' : '')} aria-pressed={isKnown} onClick={() => toggleKnown(item.id)} aria-label={(isKnown ? 'Desmarcar ' : 'Ya sé ') + item.word}>✓</button>
          </li>
        })}
      </ol>}
  </section>
}
