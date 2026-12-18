import { useMemo, useState } from 'react'
import type { LanguageWorkspace } from '../languages/types.ts'
import { availableVerbs, conjugatePresent, personLabels } from '../languages/conjugation.ts'
import { tenseSystem } from '../languages/tenses.ts'
import './tense-lab.css'

type Props = { workspace: LanguageWorkspace }
const labels = {
  'es-AR': { title: 'Presente del indicativo · voseo rioplatense', sample: 'cantar', placeholder: 'Probá cantar, tener o volver' },
  en: { title: 'Present simple', sample: 'work', placeholder: 'Try work, have or go' },
  de: { title: 'Präsens', sample: 'lernen', placeholder: 'Probiere lernen, fahren oder sein' },
  it: { title: 'Presente indicativo', sample: 'parlare', placeholder: 'Prova parlare, capire o essere' },
  'pt-BR': { title: 'Presente do indicativo', sample: 'falar', placeholder: 'Tente falar, ter ou fazer' },
  fr: { title: 'Présent de l’indicatif', sample: 'parler', placeholder: 'Essaie parler, finir ou être' },
} as const

export function TenseLabView({ workspace }: Props) {
  const copy = labels[workspace.id]
  const [lemma, setLemma] = useState<string>(copy.sample)
  const system = tenseSystem(workspace.id)
  const [chosenTense, setTense] = useState<string>('')
  const tenseInfo = system ? system.tenses.find((entry) => entry.id === chosenTense) ?? system.tenses[0]! : undefined
  const tense = tenseInfo?.id ?? ''
  const forms = useMemo(() => system ? system.conjugate(lemma, tense) : conjugatePresent(workspace.id, lemma), [system, workspace.id, lemma, tense])
  const prefix = system?.prefix?.(tense) ?? ''
  const verbs = useMemo(() => [...availableVerbs(workspace.id)].sort((a, b) => a.localeCompare(b, workspace.variantId)), [workspace.id, workspace.variantId])
  const persons = personLabels[workspace.id]
  return <div className="content-view tense-lab">
    <section className="tense-lab-intro"><div><span className="eyebrow">LABORATORIO · {workspace.variantId.toUpperCase()}</span><h2>Una forma por vez,<br /><span>con su contexto.</span></h2><p>Escribí un infinitivo o elegí uno de la lista para ver sus formas. Los mismos verbos aparecen en el minijuego «Conjugá el verbo» de la Aventura.</p></div><div className="tense-lab-mark" aria-hidden="true">Aa<span>↗</span></div></section>
    <section className="tense-lab-card" aria-labelledby="tense-lab-heading">
      <div className="tense-lab-card-head"><div><span className="field-caption">TIEMPO DISPONIBLE</span><h3 id="tense-lab-heading">{tenseInfo ? tenseInfo.label : copy.title}</h3></div><span className="coverage-pill">{verbs.length} VERBOS</span></div>
      {system && <div className="tense-chooser" role="group" aria-label="Tiempo verbal">{system.tenses.map((entry) => <button type="button" key={entry.id} aria-pressed={entry.id === tense} onClick={() => setTense(entry.id)}>{entry.label}</button>)}</div>}
      {tenseInfo && <p className="tense-note">{tenseInfo.note}</p>}
      <label className="field-caption" htmlFor="tense-lemma">Infinitivo</label>
      <div className="tense-input-row"><input id="tense-lemma" value={lemma} onChange={(event) => setLemma(event.target.value)} placeholder={copy.placeholder} autoComplete="off" autoCapitalize="none" lang={workspace.variantId} /><button type="button" className="button button-quiet" onClick={() => setLemma(copy.sample)}>Ver ejemplo</button></div>
      {forms ? <div className="tense-table-wrap"><table className="tense-table"><thead><tr><th>Persona</th><th>Forma</th></tr></thead><tbody>{forms.map((form, index) => <tr key={persons[index]}><th scope="row">{persons[index]}</th><td lang={workspace.variantId}>{prefix}{form}</td></tr>)}</tbody></table></div>
        : <div className="tense-empty" role="status"><strong>«{lemma || '…'}» todavía no está en la lista de verbos.</strong><p>Elegí uno de los verbos disponibles de abajo.</p></div>}
      <details className="tense-verb-list"><summary>Ver los {verbs.length} verbos disponibles</summary><div className="tense-verb-chips">{verbs.map((verb) => <button type="button" key={verb} lang={workspace.variantId} aria-pressed={verb === lemma.trim().toLocaleLowerCase()} onClick={() => setLemma(verb)}>{verb}</button>)}</div></details>
      <p className="tense-lab-note">Los verbos regulares se conjugan con las reglas de cada idioma y los irregulares están cargados forma por forma.</p>
    </section>
  </div>
}
