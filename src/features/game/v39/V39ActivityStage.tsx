import { useEffect, useMemo, useRef, useState } from 'react'
import type { LanguageId, RegionalVariantId, VocabularyRun } from '../../languages/types.ts'
import { wordByText, wordById, languageKey } from './content.ts'
import type { V39Question } from './questions.ts'
import { dontKnowLabel, explainUnknownAnswer, gameUi } from './ui.ts'
import { languageOfAnswer, localizeTranslation, memoryRetryCopy, questionModeLabel } from './questions.ts'
import { getBaseLanguage } from '../../onboarding/baseLanguage.ts'
import { articleNote, toleranceNote } from './evaluation.ts'
import { translateSnippet } from '../../languages/services/snippetTranslation.ts'

const exampleLabel = { es: 'Ejemplo', en: 'Example', de: 'Beispiel', it: 'Esempio', pt: 'Exemplo', fr: 'Exemple' } as const

type Props = {
  question: V39Question
  run: VocabularyRun
  languageId: LanguageId
  variantId: RegionalVariantId
  translateTo: LanguageId
  skillHint: string
  onDraft: (draft: string[]) => void
  onSubmit: (response: string) => void
  onMemoryPair: (firstPairId: string, secondPairId: string) => void
  onNext: () => void
  /** «No la sé»: se rinde en esta pregunta. */
  onGiveUp: () => void
  onUseSkill: () => void
  /** La habilidad equipada no sirve en esta pregunta (p. ej. Libreta en una conversación). */
  skillDisabled?: boolean
}

/** Cada palabra se puede tocar: las del vocabulario se resaltan y se traducen al instante; el resto, con Claude. */
function ClickableText({ text, languageId, onLookup, allWords = false, uniform = false }: { text: string; languageId: LanguageId; onLookup: (word: string, context: string) => void; allWords?: boolean; uniform?: boolean }) {
  const chunks = text.split(/([\p{L}\p{M}'’\-]+)/gu)
  return <>{chunks.map((chunk, index) => {
    if (!/[\p{L}\p{M}]/u.test(chunk)) return <span key={index}>{chunk}</span>
    const known = Boolean(wordByText(languageId, chunk))
    if (!known && !allWords) return <span key={index}>{chunk}</span>
    return <span role="button" tabIndex={0} className={'v39-lookup-token' + (known || uniform ? '' : ' is-plain')} key={index} title="Consultar traducción"
      onClick={(event) => { event.stopPropagation(); onLookup(chunk, text) }}
      onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); onLookup(chunk, text) } }}>{chunk}</span>
  })}</>
}

const nativeName: Record<string, string> = { 'es-AR': 'Español', en: 'English', de: 'Deutsch', it: 'Italiano', 'pt-BR': 'Português', fr: 'Français' }

export function V39ActivityStage({ question, run, languageId, variantId, translateTo, skillHint, onDraft, onSubmit, onMemoryPair, onNext, onGiveUp, onUseSkill, skillDisabled = false }: Props) {
  const ui = gameUi(languageId)
  // Las ayudas (consultar y escuchar) van siempre en el idioma de la persona, no en el que estudia.
  const helpUi = gameUi(getBaseLanguage() ?? translateTo)
  const lastAnswer = [...run.answers].reverse().find((answer) => answer.itemId === question.itemId)
  const locked = lastAnswer?.status === 'correct' || (lastAnswer?.status === 'incorrect' && question.mode !== 'memory')
  // «Escuchá y escribí»: la palabra no se muestra hasta responder; se ve una casilla por letra.
  const secret = question.mode === 'listening' && !lastAnswer
  // Una palabra escrita que no se pudo evaluar: se dice por qué (otro idioma, o fuera del vocabulario del juego).
  const typedWord = lastAnswer?.status === 'not-evaluable' && !question.options.length && question.mode !== 'scramble' && question.mode !== 'order' && question.mode !== 'memory' ? lastAnswer.response.trim() : ''
  const unknownCopy = typedWord && !typedWord.includes(' ') ? explainUnknownAnswer(languageId, typedWord, languageOfAnswer(typedWord, languageId)) : ''
  const statusCopy = lastAnswer?.status === 'correct' ? ui.correct : lastAnswer?.status === 'incorrect' ? ui.incorrect : lastAnswer?.status === 'not-evaluable' ? (unknownCopy || ui.notEvaluable) : ''
  const [consultation, setConsultation] = useState<{ title: string; source: string; text?: string; message?: string } | null>(null)
  const [usedSkill, setUsedSkill] = useState(false)
  const [orderedIds, setOrderedIds] = useState<string[]>(run.draft)
  const [memorySelection, setMemorySelection] = useState<string[]>(run.draft)
  const [inputValue, setInputValue] = useState(run.draft[0] ?? '')
  // En las tarjetas no se traducen palabras sueltas: un toque sobre el texto abría la consulta en vez de elegir la tarjeta
  // (y la traducción es justo la respuesta del juego).
  const [memoryCards] = useState(() => {
    const cards = question.pairs.flatMap((pair) => [
      { id: pair.id + ':word', pairId: pair.id, text: pair.word },
      { id: pair.id + ':synonym', pairId: pair.id, text: pair.synonym },
    ])
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[cards[i], cards[j]] = [cards[j], cards[i]]
    }
    return cards
  })
  const keyLetters = useMemo(() => question.fragments.map((letter, index) => ({ id: String(index), text: letter })), [question])
  const lookupRequest = useRef(0)
const canAdvance = lastAnswer?.status === 'correct' || (lastAnswer?.status === 'incorrect' && question.mode !== 'memory')
  // Con la respuesta ya enviada, Enter también avanza. No cuenta la tecla mantenida (la misma pulsación que envió)
  // ni un Enter dado sobre otro botón, enlace o campo, que conserva su función.
  const advance = useRef(onNext)
  useEffect(() => { advance.current = onNext })
  useEffect(() => {
    if (!canAdvance) return
    // El Enter que envió la respuesta todavía está en curso cuando aparece el botón: se ignora ese y se escucha el siguiente.
    let armed = false
    const arm = window.setTimeout(() => { armed = true }, 200)
    const onKey = (event: KeyboardEvent) => {
      if (!armed || event.key !== 'Enter' || event.repeat || event.isComposing) return
      const target = event.target as HTMLElement | null
      if (target?.closest('button, a, select, textarea, [contenteditable], .modal')) return
      event.preventDefault()
      advance.current()
    }
    window.addEventListener('keydown', onKey)
    return () => { window.clearTimeout(arm); window.removeEventListener('keydown', onKey) }
  }, [canAdvance])

    async function lookup(word: string, context: string) {
    const request = ++lookupRequest.current
    const item = wordByText(languageId, word)
    if (item) {
      setConsultation({ title: helpUi.translation, source: item[languageKey[languageId]].word, text: localizeTranslation(item, translateTo) || undefined })
      return
    }
    setConsultation({ title: helpUi.translation, source: word, message: '…' })
    const result = await translateSnippet({ text: word, context, from: languageId, to: translateTo })
    if (request !== lookupRequest.current) return
    setConsultation(result.status === 'ready'
      ? { title: helpUi.translation, source: word, text: result.note ? result.text + ' · ' + result.note : result.text }
      : { title: helpUi.translation, source: word, message: result.message })
  }
  function checkText() {
    onSubmit(inputValue)
  }
  function speak(text: string) {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setConsultation({ title: helpUi.listen, source: text, message: helpUi.noVoice })
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = variantId
    utterance.rate = 0.82
    window.speechSynthesis.speak(utterance)
  }
  async function translatePrompt() {
    const request = ++lookupRequest.current
    // 1. La consigna sale de la propia ficha (definición, ejemplo, sinónimo…): se toma el mismo campo en el otro idioma.
    const item = wordById(question.itemId)
    const prompt = question.prompt.trim()
    if (item) {
      const source = item[languageKey[languageId]], target = item[languageKey[translateTo]]
      for (const field of ['definition', 'example', 'word', 'synonym', 'antonym'] as const) {
        if (source[field] && source[field].trim() === prompt && target[field]) {
          setConsultation({ title: helpUi.translation, source: question.prompt, text: target[field] })
          return
        }
      }
    }
    // 2. Si todas las palabras están en el vocabulario, se traduce palabra por palabra.
    const chunks = question.prompt.split(/([\p{L}\p{M}'’\-]+)/gu)
    let covered = true
    const translated = chunks.map((chunk) => {
      const match = wordByText(languageId, chunk)
      if (!match && /[\p{L}\p{M}]/u.test(chunk)) covered = false
      return match ? localizeTranslation(match, translateTo) : chunk
    }).join('')
    if (covered) { setConsultation({ title: helpUi.translation, source: question.prompt, text: translated }); return }
    // 3. Si no, Claude.
    setConsultation({ title: helpUi.translation, source: question.prompt, message: '…' })
    const result = await translateSnippet({ text: question.prompt, from: languageId, to: translateTo })
    if (request !== lookupRequest.current) return
    setConsultation(result.status === 'ready' ? { title: helpUi.translation, source: question.prompt, text: result.text } : { title: helpUi.translation, source: question.prompt, message: result.message })
  }
  function selectMemoryCard(cardId: string, pairId: string) {
    if (locked || run.matchedPairs.includes(pairId)) return
    if (memorySelection[0] === cardId) return
    if (!memorySelection.length) {
      setMemorySelection([cardId])
      onDraft([cardId])
      return
    }
    const first = memoryCards.find((card) => card.id === memorySelection[0])
    setMemorySelection([])
    onDraft([])
    if (!first) return
    onMemoryPair(first.pairId, pairId)
  }
  function chooseOrderPiece(id: string) {
    if (locked || orderedIds.includes(id)) return
    const next = [...orderedIds, id]
    setOrderedIds(next)
    onDraft(next)
  }
  function submitOrder() {
    const pieces = question.prompt.split('  /  ')
    onSubmit(orderedIds.map((id) => pieces[Number(id)]).join(' '))
  }
  function submitScramble() {
    onSubmit(run.draft.map((id) => keyLetters[Number(id)]?.text ?? '').join(''))
  }
  function chooseLetter(id: string) {
    if (locked || run.draft.includes(id)) return
    onDraft([...run.draft, id])
  }
  function clearLetters() {
    onDraft([])
  }
  /** Saca solo la última letra o pieza puesta, para corregir sin rearmar todo. */
  function undoLetter() {
    if (locked || !run.draft.length) return
    onDraft(run.draft.slice(0, -1))
  }
  function undoOrderPiece() {
    if (locked || !orderedIds.length) return
    const next = orderedIds.slice(0, -1)
    setOrderedIds(next)
    onDraft(next)
  }
  function clearOrder() {
    setOrderedIds([])
    onDraft([])
  }
  // Con el teclado abierto: se ocultan los controles secundarios y la consigna queda fija
  // arriba de la pantalla, con el campo de respuesta justo debajo.
  const articleRef = useRef<HTMLElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [typingQuestionId, setTypingQuestionId] = useState<string | null>(null)
  const typing = typingQuestionId === question.id
  useEffect(() => {
    if (!typing) return
    const pin = () => {
      const prompt = articleRef.current?.querySelector<HTMLElement>('.v39-prompt')
      const input = inputRef.current
      if (!prompt || !input) return
      prompt.scrollIntoView({ block: 'start', behavior: 'auto' })
      const viewport = window.visualViewport
      const visibleBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight
      const overflow = input.getBoundingClientRect().bottom - (visibleBottom - 12)
      if (overflow > 0) window.scrollBy(0, overflow)
    }
    // Espacio extra abajo para que la consigna pueda subir hasta el borde superior aunque la página sea corta.
    document.documentElement.classList.add('vb-typing')
    const started = Date.now()
    const onScroll = () => { if (Date.now() - started < 900) pin() }
    const timers = [0, 80, 250, 500, 800].map((delay) => window.setTimeout(pin, delay))
    window.visualViewport?.addEventListener('resize', pin)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      window.visualViewport?.removeEventListener('resize', pin)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.classList.remove('vb-typing')
      // Al cerrar el teclado, la consigna sigue arriba para ver la respuesta y la corrección.
      const article = articleRef.current
      if (article?.isConnected) window.requestAnimationFrame(() => article.querySelector<HTMLElement>('.v39-prompt')?.scrollIntoView({ block: 'start', behavior: 'auto' }))
    }
  }, [typing])
  // Con teclado físico, Retroceso también borra la última letra o pieza.
  const undoRef = useRef<() => void>(() => {})
  useEffect(() => { undoRef.current = question.mode === 'scramble' ? undoLetter : question.mode === 'order' ? undoOrderPiece : () => {} })
  useEffect(() => {
    if (question.mode !== 'scramble' && question.mode !== 'order') return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Backspace' || event.repeat) return
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable]')) return
      event.preventDefault()
      undoRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [question.mode])
  function leaveTyping() {
    window.setTimeout(() => { if (document.activeElement !== inputRef.current) setTypingQuestionId(null) }, 220)
  }

  function renderInput() {
    return <div className="v39-answer-form">
      <input ref={inputRef} onFocus={() => setTypingQuestionId(question.id)} onBlur={leaveTyping} className="v39-text-answer" value={inputValue} onChange={(event) => { setInputValue(event.target.value); onDraft([event.target.value]) }} disabled={locked} autoComplete="off" autoCapitalize="none" enterKeyHint="done" aria-label={ui.answer} onKeyDown={(event) => { if (event.key === 'Enter' && !locked) checkText() }} />
      <button className="v39-button primary" type="button" onClick={checkText} disabled={locked}>{ui.check} →</button>
    </div>
  }

  const typoNote = lastAnswer?.status === 'correct' ? toleranceNote(question, lastAnswer.response, languageId) : ''
  const missingArticle = lastAnswer?.status === 'incorrect' ? articleNote(question, lastAnswer.response, languageId) : ''
  const exampleSentence = question.mode === 'memory' || question.mode === 'conjugation' ? '' : wordById(question.itemId)?.[languageKey[languageId]].example ?? ''
  return <article ref={articleRef} className={'v39-question mode-' + question.mode + (typing ? ' is-typing' : '')}>
    <div className="v39-question-top"><span>{questionModeLabel(question.mode, languageId)}</span><button type="button" className="v39-skill-button" onClick={() => { onUseSkill(); setUsedSkill(true) }} disabled={run.perkUsed || usedSkill || question.mode === 'memory' || skillDisabled}>{run.perkUsed || usedSkill ? ui.skillUsed : ui.useSkill}</button></div>
    {question.mode === 'conversation' && (() => {
      // Tarjetas: el guardián con lo que dice ahora y, chiquita, la última respuesta de Vira para no perder el hilo.
      const [avatar = '', ...name] = (question.speaker ?? '').split(' '), last = question.transcript?.at(-1)
      return <div className="v39-talk">
        {last && <div className="v39-talk-last"><span>{name.join(' ')}:</span> {last.npc} <b>→ Vira:</b> {last.you}</div>}
        <div className="v39-talk-card"><span className="v39-talk-avatar" aria-hidden="true">{avatar}</span><div><strong>{name.join(' ')}</strong>
          <h2 className="v39-prompt"><ClickableText text={question.prompt} languageId={languageId} onLookup={(word, context) => void lookup(word, context)} allWords /></h2></div></div>
      </div>
    })()}
    {question.mode === 'conversation' ? null : secret
      ? <h2 className="v39-prompt v39-secret" aria-label="?">{[...question.prompt].map((char, index) => char === ' ' ? <i key={index} /> : <b key={index}>?</b>)}</h2>
      : <h2 className="v39-prompt"><ClickableText text={question.prompt} languageId={languageId} onLookup={(word, context) => void lookup(word, context)} allWords /></h2>}
    <p className="v39-hint">{question.hint}</p>
    <div className="v39-translation-controls">
      {!secret && <label>{ui.translateTo}<select value={translateTo} disabled><option value={translateTo}>{nativeName[translateTo] ?? translateTo}</option></select></label>}
      {!secret && <button type="button" className="v39-context-button" onClick={() => void translatePrompt()}>▤ {helpUi.translation}</button>}
      <button type="button" className="v39-context-button" onClick={() => speak(question.prompt)}>♫ {helpUi.listen}</button>
    </div>
    {question.mode === 'meaning' || question.mode === 'synonym' || question.mode === 'antonym' || question.mode === 'intruder' || question.mode === 'grammar' || question.mode === 'conversation' ? <div className="v39-options">
      {question.options.map((option) => <button type="button" key={option.id} className="v39-option" disabled={locked} onClick={() => onSubmit(option.text)}><ClickableText text={option.text} languageId={languageId} onLookup={(word, context) => void lookup(word, context)} allWords={question.mode !== 'meaning'} uniform /></button>)}
    </div> : null}
    {question.mode === 'immersion' || question.mode === 'complete' || question.mode === 'listening' || question.mode === 'conjugation' ? <div className="v39-answer-tools">
      {question.mode === 'listening' && <button type="button" className="v39-button secondary" onClick={() => speak(question.expected)}>♫ {helpUi.listen}</button>}
      {renderInput()}
      {!locked && <button type="button" className="v39-give-up" onClick={onGiveUp}>{dontKnowLabel(languageId)}</button>}
    </div> : null}
    {question.mode === 'scramble' ? <div className="v39-letter-game">
      <div className="v39-built-word" aria-live="polite">{run.draft.map((id) => keyLetters[Number(id)]?.text).join('')}</div>
      <div className="v39-tiles">{keyLetters.map((letter) => <button type="button" key={letter.id} className="v39-tile" disabled={locked || run.draft.includes(letter.id)} onClick={() => chooseLetter(letter.id)}>{letter.text}</button>)}</div>
      <div className="v39-actions"><button type="button" className="v39-button secondary" onClick={undoLetter} disabled={locked || !run.draft.length}>{ui.undoOne}</button><button type="button" className="v39-button secondary" onClick={clearLetters} disabled={locked || !run.draft.length}>{ui.clear}</button><button type="button" className="v39-button primary" onClick={submitScramble} disabled={locked || run.draft.length !== keyLetters.length}>{ui.check} →</button></div>
    </div> : null}
    {question.mode === 'memory' ? <div className="v39-memory">
      <div className="v39-memory-grid">{memoryCards.map((card) => {
        const matched = run.matchedPairs.includes(card.pairId)
        return <button type="button" key={card.id} className={'v39-memory-card ' + (matched ? 'matched ' : '') + (memorySelection.includes(card.id) ? 'selected' : '')} disabled={locked || matched} onClick={() => selectMemoryCard(card.id, card.pairId)}>{card.text}</button>
      })}</div>
      <p className="v39-memory-progress">{run.matchedPairs.length} / {question.pairs.length} {ui.completed}</p>
    </div> : null}
    {question.mode === 'order' ? <div className="v39-order-game">
      <p className="v39-fragment-prompt">{question.prompt}</p>
      <div className="v39-built-order">{orderedIds.map((id) => question.prompt.split('  /  ')[Number(id)]).join(' ')}</div>
      <div className="v39-tiles">{question.prompt.split('  /  ').map((fragment, index) => <button type="button" key={index} className="v39-tile fragment" disabled={locked || orderedIds.includes(String(index))} onClick={() => chooseOrderPiece(String(index))}><ClickableText text={fragment} languageId={languageId} onLookup={(word, context) => void lookup(word, context)} /></button>)}</div>
      <div className="v39-actions"><button type="button" className="v39-button secondary" onClick={undoOrderPiece} disabled={locked || !orderedIds.length}>{ui.undoOne}</button><button type="button" className="v39-button secondary" onClick={clearOrder} disabled={locked || !orderedIds.length}>{ui.clear}</button><button type="button" className="v39-button primary" onClick={submitOrder} disabled={locked || orderedIds.length !== question.fragments.length}>{ui.check} →</button></div>
    </div> : null}
    {skillHint && <p className="v39-skill-hint" role="status">{skillHint}</p>}
    {statusCopy && <div className={'v39-feedback ' + (lastAnswer?.status === 'correct' ? 'correct' : lastAnswer?.status === 'incorrect' ? 'incorrect' : 'note')} role="status">
      <strong>{statusCopy}</strong>
      {lastAnswer?.status === 'correct' && typoNote && <p className="v39-typo-note">{typoNote}</p>}
      {missingArticle && <p className="v39-typo-note">{missingArticle}</p>}
      {lastAnswer?.status === 'incorrect' && question.mode !== 'memory' && <p>{ui.explanation}: <span>{question.expected}</span></p>}
      {(lastAnswer?.status === 'correct' || lastAnswer?.status === 'incorrect') && <p>{question.mode === 'memory' && lastAnswer.status === 'incorrect' ? memoryRetryCopy(languageId) : question.explanation}</p>}
      {(lastAnswer?.status === 'correct' || lastAnswer?.status === 'incorrect') && exampleSentence && <p className="v39-example"><span>{exampleLabel[languageKey[languageId]]}:</span> {exampleSentence}</p>}
    </div>}
    <div className="v39-question-footer">
      <div className="v39-lookup-note">Tocá cualquier palabra de la consigna para traducirla.</div>
      {consultation && <div className="v39-context-card" role="dialog" aria-label={consultation.title}><div><span>{consultation.title}</span><strong>{consultation.source}</strong><p>{consultation.message ?? consultation.text ?? helpUi.translationPending}</p></div><div className="v39-context-actions"><button type="button" className="v39-context-button" onClick={() => speak(consultation.source)}>♫ {helpUi.listen}</button><button type="button" className="v39-translation-clear" aria-label="Cerrar consulta" onClick={() => setConsultation(null)}>×</button></div></div>}
      {canAdvance && <button type="button" className="v39-button primary" onClick={onNext}>{ui.next} →</button>}
    </div>
  </article>
}
