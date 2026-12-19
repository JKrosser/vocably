import { useMemo, useState } from 'react'
import type { LanguageId, LanguageWorkspace } from '../languages/types.ts'
import { articleGuides, articleReason, definiteArticles, hasArticles, indefiniteArticle, joinArticle, readArticle, splitArticle, type ArticleLanguage } from '../languages/articles.ts'
import { topics } from '../words/topics.ts'
import { getBaseLanguage } from '../onboarding/baseLanguage.ts'
import '../tense-lab/tense-lab.css'
import './article-lab.css'

type Props = { workspace: LanguageWorkspace }
type Noun = Readonly<{ id: string; emoji: string; article: string; noun: string; plural: boolean; hint: string }>

const ROUND = 10
const genderName = { m: 'masculino', f: 'femenino', n: 'neutro' } as const
const fold = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim()

/** Sustantivos de «Temas» con su artículo, para el idioma que se estudia. */
function nounsFor(languageId: ArticleLanguage): readonly Noun[] {
  const base = getBaseLanguage()
  const hintId: LanguageId = base && base !== languageId ? base : languageId === 'es-AR' ? 'en' : 'es-AR'
  const seen = new Set<string>(), list: Noun[] = []
  for (const topic of topics) for (const word of topic.words) {
    const { article, noun } = splitArticle(languageId, word.words[languageId])
    if (!article || seen.has(noun.toLocaleLowerCase())) continue
    seen.add(noun.toLocaleLowerCase())
    // El plural alemán («die Bohnen») se reconoce por el artículo plural del español.
    const plural = /^(los|las) /u.test(word.words['es-AR'])
    list.push({ id: word.id, emoji: word.emoji, article, noun, plural, hint: word.words[hintId] })
  }
  return list
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j]!, copy[i]!] }
  return copy
}

export function ArticleLabView({ workspace }: Props) {
  if (!hasArticles(workspace.id)) return <div className="content-view tense-lab">
    <section className="tense-lab-card"><h3>El inglés no tiene género</h3><p className="tense-note">Siempre es «the», y «a» o «an» según el sonido con que empieza la palabra: a banana, an apple, an hour. Elegí alemán, italiano, portugués, francés o español para usar el taller.</p></section>
  </div>
  return <ArticleLab key={workspace.id} languageId={workspace.id} variant={workspace.variantId} />
}

function ArticleLab({ languageId, variant }: { languageId: ArticleLanguage; variant: string }) {
  const guide = articleGuides[languageId]
  const nouns = useMemo(() => nounsFor(languageId), [languageId])
  const [query, setQuery] = useState('')
  const found = query.trim() ? nouns.find((item) => fold(item.noun) === fold(splitArticle(languageId, query).noun)) : undefined
  return <div className="content-view tense-lab article-lab">
    <section className="tense-lab-intro"><div><span className="eyebrow">TALLER DE ARTÍCULOS · {variant.toUpperCase()}</span><h2>{guide.title}:<br /><span>cada palabra con el suyo.</span></h2><p>Mirá las tablas, aprendé las reglas que ayudan a adivinar y practicá con {nouns.length} palabras de «Temas». En la Aventura las palabras básicas se responden con su artículo.</p></div><div className="tense-lab-mark" aria-hidden="true">{definiteArticles[languageId][0]}<span>?</span></div></section>

    <ArticleQuiz languageId={languageId} variant={variant} nouns={nouns} />

    <section className="tense-lab-card" aria-labelledby="article-search-heading">
      <div className="tense-lab-card-head"><div><span className="field-caption">BUSCAR</span><h3 id="article-search-heading">¿Qué artículo lleva?</h3></div></div>
      <div className="tense-input-row"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={'Probá ' + nouns.slice(0, 3).map((item) => item.noun).join(', ')} autoComplete="off" autoCapitalize="none" spellCheck={false} lang={variant} aria-label="Palabra" /></div>
      {query.trim() && (found ? <NounCard languageId={languageId} variant={variant} noun={found} nouns={nouns} />
        : <div className="tense-empty" role="status"><strong>«{query.trim()}» todavía no está en «Temas».</strong><p>Probá con objetos cotidianos: comida, casa, ropa, animales.</p></div>)}
    </section>

    {guide.tables.map((table) => <section key={table.caption} className="tense-lab-card">
      <span className="field-caption">TABLA</span><h3 className="article-table-title">{table.caption}</h3>
      <div className="tense-table-wrap"><table className="tense-table article-table"><thead><tr>{table.columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr></thead>
        <tbody>{table.rows.map((row) => <tr key={row.join('|')}>{row.map((cell, index) => index === 0 ? <th key={index} scope="row">{cell}</th> : <td key={index} lang={variant}>{cell}</td>)}</tr>)}</tbody></table></div>
    </section>)}

    <section className="tense-lab-card" aria-labelledby="article-rules-heading">
      <span className="field-caption">REGLAS QUE AYUDAN</span><h3 id="article-rules-heading" className="article-table-title">Cómo adivinar el artículo</h3>
      <div className="article-rules">{guide.rules.map((rule) => <article key={rule.title} className="article-rule"><strong>{rule.title}</strong><p>{rule.text}</p><p className="article-examples" lang={variant}>{rule.examples}</p></article>)}</div>
    </section>
  </div>
}

function NounCard({ languageId, variant, noun, nouns }: { languageId: ArticleLanguage; variant: string; noun: Noun; nouns: readonly Noun[] }) {
  const reading = readArticle(languageId, noun.article, noun.noun, noun.plural)
  const indefinite = reading ? indefiniteArticle(languageId, reading.gender, reading.plural, noun.noun) : ''
  const reason = articleReason(languageId, noun.article, noun.noun, noun.plural, nouns)
  return <div className="article-noun" role="status">
    <span className="article-noun-emoji" aria-hidden="true">{noun.emoji}</span>
    <div>
      <strong lang={variant}>{joinArticle(noun.article, noun.noun)}</strong>
      <small>{noun.hint}{reading && <> · {genderName[reading.gender]}{reading.plural ? ', plural' : ''}</>}{indefinite && <> · <span lang={variant}>{joinArticle(indefinite, noun.noun)}</span></>}</small>
      {languageId === 'de' && reading && !reading.plural && <p className="article-cases" lang={variant}>{germanCases[reading.gender].map((article, index) => <span key={index}><b>{caseNames[index]}</b> {article}</span>)}</p>}
      {reason && <p className="article-reason">{reason}</p>}
    </div>
  </div>
}

const caseNames = ['Nom.', 'Akk.', 'Dat.', 'Gen.']
const germanCases = { m: ['der', 'den', 'dem', 'des'], f: ['die', 'die', 'der', 'der'], n: ['das', 'das', 'dem', 'des'] } as const

/** Practicar: se muestra el objeto y el sustantivo sin artículo, y hay que elegir el que va. */
function ArticleQuiz({ languageId, variant, nouns }: { languageId: ArticleLanguage; variant: string; nouns: readonly Noun[] }) {
  const [queue, setQueue] = useState(() => shuffle(nouns).slice(0, ROUND))
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const restart = () => { setQueue(shuffle(nouns).slice(0, ROUND)); setIndex(0); setScore(0); setPicked(null) }
  const current = queue[index]
  const options = definiteArticles[languageId]
  function choose(article: string) {
    if (picked || !current) return
    setPicked(article)
    if (article === current.article) setScore((value) => value + 1)
  }
  return <section className="tense-lab-card article-quiz" aria-labelledby="article-quiz-heading">
    <div className="tense-lab-card-head"><div><span className="field-caption">PRACTICAR</span><h3 id="article-quiz-heading">Elegí el artículo</h3></div><span className="coverage-pill">{Math.min(index + 1, queue.length)} / {queue.length} · {score} ✓</span></div>
    {!current ? <div className="topic-end"><strong>{score} de {queue.length}</strong><p>{score === queue.length ? '¡Perfecto!' : score >= queue.length * 0.7 ? 'Muy bien.' : 'Mirá las reglas de abajo y repetí la ronda.'}</p><button type="button" className="tr-submit" onClick={restart}>Otra ronda ↻</button></div> : <>
      <div className="article-prompt"><span aria-hidden="true">{current.emoji}</span><div><strong lang={variant}>{picked ? joinArticle(current.article, current.noun) : '___ ' + current.noun}</strong><small>{current.hint}</small></div></div>
      <div className={'article-options' + (options.length > 4 ? ' is-many' : '')} role="group" aria-label="Artículos">
        {options.map((article) => {
          const state = picked ? (article === current.article ? ' is-right' : article === picked ? ' is-wrong' : '') : ''
          return <button type="button" key={article} lang={variant} className={'article-option' + state} disabled={Boolean(picked)} onClick={() => choose(article)}>{article}</button>
        })}
      </div>
      {picked && <div className={'topic-feedback ' + (picked === current.article ? 'is-ok' : 'is-bad')} aria-live="polite">
        <p>{picked === current.article ? '¡Bien!' : <>Es <strong lang={variant}>{joinArticle(current.article, current.noun)}</strong>.</>} {articleReason(languageId, current.article, current.noun, current.plural, nouns)}</p>
      </div>}
      {picked && <button type="button" className="tr-submit" onClick={() => { setIndex((value) => value + 1); setPicked(null) }}>{index + 1 < queue.length ? 'Siguiente →' : 'Ver resultado'}</button>}
    </>}
  </section>
}
