import { useRef } from 'react'
import { useModalFocus } from '../../lib/motion'
import type { LanguageWorkspace, RegionalVariantId } from './types.ts'
import { getLanguageProfile, getLanguageVariant } from './catalog.ts'
import { getLanguageEngine } from './engines/registry.ts'
import { displayLanguageName } from './storage.ts'
type Props = { workspace: LanguageWorkspace; onClose: () => void; onSelectVariant: (languageId: LanguageWorkspace['id'], variantId: RegionalVariantId) => void }
export function LanguageSettings({ workspace, onClose, onSelectVariant }: Props) {
  const modalRef = useRef<HTMLElement>(null)
  useModalFocus(modalRef, true, onClose)
  const profile = getLanguageProfile(workspace.id)
  const engine = getLanguageEngine(workspace.id)
  const capabilities = engine.getCapabilities(workspace.variantId)
  const selectedVariant = getLanguageVariant(workspace.variantId)
  const engineStatus = workspace.id === 'it'
    ? 'Italiano: cursos de A1 a B2, corrector por reglas con revisión de Claude, seis tiempos verbales, expresiones y traductor.'
    : workspace.id === 'de'
      ? 'Alemán: cursos de A1 a B2, corrector por reglas con revisión de Claude, seis tiempos verbales, expresiones y traductor.'
      : workspace.id === 'pt-BR'
        ? 'Portugués de Brasil: cursos de A1 a B2, corrector por reglas con revisión de Claude, seis tiempos verbales, expresiones y traductor.'
        : workspace.id === 'fr'
          ? 'Francés: cursos de A1 a B2, corrector por reglas con revisión de Claude, seis tiempos verbales, artículos, expresiones y traductor.'
        : workspace.id === 'en'
          ? 'Inglés: cursos de A1 a B2, corrector por reglas con revisión de Claude, seis tiempos verbales, expresiones y traductor.'
          : workspace.id === 'es-AR'
            ? 'Español rioplatense: es el idioma de las explicaciones. Tiene una lección de A1, corrector acotado y vocabulario.'
            : 'Este espacio tiene identidad y variante regional definidas; sus capacidades lingüísticas están pendientes.'
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section ref={modalRef} tabIndex={-1} className="modal" role="dialog" aria-modal="true" aria-labelledby="language-settings-title"><button className="modal-close icon-button" onClick={onClose} aria-label="Cerrar">×</button><div className="eyebrow">ESPACIO {String(profile.slot).padStart(2, '0')}</div><h2 id="language-settings-title">{profile.name}</h2><p className="modal-copy">Espacio independiente. El idioma y la variante se guardan localmente.</p><label className="variant-select-label" htmlFor="language-variant">Configuración regional</label><select id="language-variant" value={workspace.variantId} onChange={(event) => onSelectVariant(workspace.id, event.target.value as RegionalVariantId)}>{profile.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.label} · {variant.locale}</option>)}</select><dl className="language-details"><div><dt>Nombre nativo</dt><dd>{profile.nativeName}</dd></div><div><dt>Identidad</dt><dd><code>{profile.id}</code></dd></div><div><dt>Variante activa</dt><dd><code>{selectedVariant.locale}</code></dd></div><div><dt>Capacidades del motor</dt><dd>{Object.entries(capabilities).map(([key, ready]) => `${key}: ${ready ? 'disponible' : 'pendiente'}`).join(' · ')}</dd></div>{workspace.alias && <div><dt>Nombre anterior conservado</dt><dd>{workspace.alias}</dd></div>}{workspace.previousLocale && <div><dt>Variante anterior conservada</dt><dd>{workspace.previousLocale}</dd></div>}</dl><p className="honesty-note"><span>ⓘ</span> {engineStatus}</p><div className="modal-actions"><button className="button button-primary" onClick={onClose}>Listo <span>→</span></button></div><span className="sr-only">{displayLanguageName(workspace)}</span></section></div>
}
