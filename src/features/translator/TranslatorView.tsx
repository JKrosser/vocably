import { useState } from 'react'
import type { LanguageWorkspace } from '../languages/types.ts'
import { getEngineForVariant } from '../languages/engines/registry.ts'
import { translateText } from '../languages/services/translationService.ts'
import { displayLanguageName } from '../languages/storage.ts'

type Props = { workspaces: LanguageWorkspace[]; activeLanguageId: LanguageWorkspace['id'] }

export function TranslatorView({ workspaces, activeLanguageId }: Props) {
  const [text, setText] = useState('')
  const [sourceId, setSourceId] = useState(activeLanguageId)
  const [targetId, setTargetId] = useState(() => workspaces.find((item) => item.id !== activeLanguageId)?.id ?? activeLanguageId)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const source = workspaces.find((item) => item.id === sourceId) ?? workspaces[0]
  const target = workspaces.find((item) => item.id === targetId) ?? workspaces[1]
  const translationReady = getEngineForVariant(target.variantId).getCapabilities(target.variantId).translation

  function changeSource(id: LanguageWorkspace['id']) {
    setSourceId(id)
    if (id === targetId) setTargetId(workspaces.find((item) => item.id !== id)?.id ?? id)
    setNotice('')
  }

  async function submit() {
    if (!translationReady || !text.trim()) return
    setBusy(true)
    const result = await translateText({ sourceLanguageId: sourceId, sourceVariantId: source.variantId, targetLanguageId: targetId, targetVariantId: target.variantId, text })
    setBusy(false)
    setNotice(result.status === 'not-configured' ? `La traducción hacia ${displayLanguageName(target)} (${target.variantId}) todavía no está disponible.` : result.value.text)
  }

  const targetOptions = workspaces.filter((item) => item.id !== sourceId)
  const sourceOptions = workspaces.filter((item) => item.id !== targetId)
  return <div className="content-view"><div className="tool-intro"><div className="tool-symbol lilac">⇄</div><div><div className="eyebrow">HERRAMIENTA DE TEXTO</div><h2>Traductor</h2><p>Elegí espacios y variantes de origen y destino.</p></div></div><section className="translator-card"><div className="translation-toolbar"><label>Desde<select value={sourceId} onChange={(event) => changeSource(event.target.value as LanguageWorkspace['id'])}>{sourceOptions.map((item) => <option value={item.id} key={item.id}>{displayLanguageName(item)} · {item.variantId}</option>)}</select></label><span className="swap-mark" aria-hidden="true">⇄</span><label>Hacia<select value={targetId} onChange={(event) => { setTargetId(event.target.value as LanguageWorkspace['id']); setNotice('') }}>{targetOptions.map((item) => <option value={item.id} key={item.id}>{displayLanguageName(item)} · {item.variantId}</option>)}</select></label></div><div className="translation-panels"><label className="text-panel"><span>Texto original · {source.variantId}</span><textarea value={text} onChange={(event) => { setText(event.target.value); setNotice('') }} placeholder="Escribe o pega un texto aquí…" /><small>{text.length} caracteres</small></label><div className="translation-output"><span>Resultado · {target.variantId}</span><div className="output-placeholder"><span className="output-icon">✳</span><p>{notice || (translationReady ? <>La traducción aparecerá aquí<br />al consultar el motor.</> : <>El motor de traducción para<br />este destino está pendiente.</>)}</p></div><small>{notice ? 'Respuesta del motor' : translationReady ? 'Esperando texto' : 'No se generan traducciones de muestra'}</small></div></div><div className="tool-footer"><span><i className="status-dot" /> {translationReady ? 'Motor disponible' : `Traducción no configurada · ${target.variantId}`}</span><button className="button button-primary" onClick={() => void submit()} disabled={!text.trim() || busy || !translationReady}>{busy ? 'Consultando…' : 'Traducir'} <span>→</span></button></div></section><p className="honesty-note"><span>ⓘ</span> Las variantes regionales se configuran en cada espacio y se transmiten al motor. Ninguno de los motores de traducción está configurado todavía.</p></div>
}
