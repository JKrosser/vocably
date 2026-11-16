import { useState } from 'react'
import type { LanguageWorkspace } from '../languages/types.ts'
import { getLanguageEngine } from '../languages/engines/registry.ts'
import { correctText } from '../languages/services/correctionService.ts'
import { displayLanguageName } from '../languages/storage.ts'

type Props = { workspace: LanguageWorkspace }

export function CorrectorView({ workspace }: Props) {
  const [text, setText] = useState('')
  const [notice, setNotice] = useState('')
  const [detail, setDetail] = useState('')
  const [busy, setBusy] = useState(false)
  const engine = getLanguageEngine(workspace.id)
  const capabilities = engine.getCapabilities(workspace.variantId)
  const canReview = capabilities.correction || capabilities.validation

  async function submit() {
    setBusy(true)
    try {
      if (capabilities.correction) {
        const result = await correctText(workspace.id, workspace.variantId, { text })
        if (result.status === 'not-configured') {
          setNotice(`El motor de ${displayLanguageName(workspace)} aún no está configurado.`)
          setDetail('')
          return
        }
        const { correctedText, changes } = result.value
        setNotice(correctedText)
        setDetail(changes.length ? `${changes.length} corrección automática${changes.length === 1 ? '' : 'es'} aplicada${changes.length === 1 ? '' : 's'}.` : 'No se aplicaron cambios automáticos.')
        return
      }

      const result = await engine.validate({ text, variantId: workspace.variantId })
      if (result.status === 'not-configured') {
        setNotice(`El motor de ${displayLanguageName(workspace)} aún no está configurado.`)
        setDetail('')
        return
      }
      if (result.value.issues.length === 0) {
        setNotice('No se encontraron problemas dentro de las reglas implementadas.')
        setDetail('La validación de este idioma tiene cobertura acotada; no confirma la corrección total del texto.')
        return
      }
      const explanations = await Promise.all(result.value.issues.map(async (issue) => {
        const explanation = await engine.explain({ text, variantId: workspace.variantId, issueCode: issue.code })
        return explanation.status === 'ready' ? explanation.value.explanation : ''
      }))
      setNotice(`${result.value.issues.length} hallazgo${result.value.issues.length === 1 ? '' : 's'} en el texto.`)
      setDetail(result.value.issues.map((issue, index) => `${issue.message}${issue.suggestion ? ` Sugerencia: ${issue.suggestion}.` : ''}${explanations[index] ? ` ${explanations[index]}` : ''}`).join(' '))
    } finally {
      setBusy(false)
    }
  }

  return <div className="content-view"><div className="tool-intro"><div className="tool-symbol peach">✎</div><div><div className="eyebrow">HERRAMIENTA DE TEXTO</div><h2>Corrector</h2><p>Revisa textos en el espacio de {displayLanguageName(workspace)}.</p></div></div><section className="corrector-card"><div className="corrector-toolbar"><div><span className="field-caption">IDIOMA ACTIVO</span><strong>{displayLanguageName(workspace)}</strong></div><span className="mode-badge"><i /> {capabilities.correction ? 'Corrección segura limitada' : capabilities.validation ? 'Validación determinística limitada' : 'Motor pendiente'}</span></div><label className="corrector-input"><span>Tu texto</span><textarea value={text} onChange={(event) => { setText(event.target.value); setNotice(''); setDetail('') }} placeholder="Pega aquí el texto que quieras revisar…" /><small>{text.length} caracteres</small></label><div className="corrector-result"><span className="result-icon">✳</span><div><strong>{notice || (capabilities.correction ? 'Corrección pendiente' : 'Validación pendiente')}</strong><p>{detail || (capabilities.correction ? 'Corrige solo los casos inequívocos cubiertos por las reglas documentadas.' : capabilities.validation ? 'Comprueba las reglas cubiertas; no confirma la corrección total del texto.' : 'No hay criterios configurados para este idioma.')}</p></div><button className="button button-primary" onClick={() => void submit()} disabled={!text.trim() || busy || !canReview}>{busy ? 'Consultando…' : capabilities.correction ? 'Revisar texto' : 'Validar texto'} <span>→</span></button></div></section><p className="honesty-note"><span>ⓘ</span> {capabilities.correction ? 'La revisión de es-AR tiene alcance acotado; no evalúa sintaxis general ni reescribe preferencias de estilo.' : capabilities.validation ? 'Este motor muestra hallazgos cubiertos y sus explicaciones; no modifica el texto.' : 'Los criterios se definirán cuando se conecte un motor y se decidan las reglas de cada idioma.'}</p></div>
}
