import type { LanguageWorkspace, RegionalVariantId } from './types.ts'
import { getLanguageProfile, getLanguageVariant } from './catalog.ts'
import { getLanguageEngine } from './engines/registry.ts'
import { displayLanguageName } from './storage.ts'
type Props = { workspace: LanguageWorkspace; onClose: () => void; onSelectVariant: (languageId: LanguageWorkspace['id'], variantId: RegionalVariantId) => void }
export function LanguageSettings({ workspace, onClose, onSelectVariant }: Props) {
  const profile = getLanguageProfile(workspace.id)
  const engine = getLanguageEngine(workspace.id)
  const capabilities = engine.getCapabilities(workspace.variantId)
  const selectedVariant = getLanguageVariant(workspace.variantId)
  const engineStatus = workspace.id === 'es-AR'
    ? 'es-AR cuenta con análisis, validación, explicaciones y corrección determinísticos de alcance acotado; aprendizaje y traducción siguen pendientes.'
    : workspace.id === 'it'
      ? 'it-IT analiza y valida un inventario acotado de formas nominales, artículos, concordancia y presente indicativo; también explica esos hallazgos. Traducción, corrección y ejercicios guiados siguen pendientes.'
      : workspace.id === 'en'
        ? 'en-US y en-GB comparten núcleo gramatical y seleccionan tablas regionales independientes. Inglés ofrece análisis, validación y explicaciones en un inventario acotado; corrección automática, aprendizaje y traducción siguen pendientes.'
        : workspace.id === 'pt-BR'
          ? 'pt-BR ofrece análisis, validación y explicaciones determinísticas para un inventario limitado de sustantivos, artículos, contracciones, pronombres y presente. Corrección automática, aprendizaje y traducción siguen pendientes.'
        : workspace.id === 'de'
          ? 'de-DE ofrece análisis, validación y explicaciones determinísticas para sustantivos registrados, artículos y pronombres en nominativo/acusativo, presentes registrados y algunos marcos de oración principal y pregunta. Dativo, traducción, corrección y aprendizaje siguen pendientes.'
        : 'Este espacio tiene identidad y variante regional definidas; sus capacidades lingüísticas están pendientes.'
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="language-settings-title"><button className="modal-close icon-button" onClick={onClose} aria-label="Cerrar">×</button><div className="eyebrow">ESPACIO {String(profile.slot).padStart(2, '0')}</div><h2 id="language-settings-title">{profile.name}</h2><p className="modal-copy">Espacio independiente. El idioma y la variante se guardan localmente.</p><label className="variant-select-label" htmlFor="language-variant">Configuración regional</label><select id="language-variant" value={workspace.variantId} onChange={(event) => onSelectVariant(workspace.id, event.target.value as RegionalVariantId)}>{profile.variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.label} · {variant.locale}</option>)}</select><dl className="language-details"><div><dt>Nombre nativo</dt><dd>{profile.nativeName}</dd></div><div><dt>Identidad</dt><dd><code>{profile.id}</code></dd></div><div><dt>Variante activa</dt><dd><code>{selectedVariant.locale}</code></dd></div><div><dt>Capacidades del motor</dt><dd>{Object.entries(capabilities).map(([key, ready]) => `${key}: ${ready ? 'disponible' : 'pendiente'}`).join(' · ')}</dd></div>{workspace.alias && <div><dt>Nombre anterior conservado</dt><dd>{workspace.alias}</dd></div>}{workspace.previousLocale && <div><dt>Variante anterior conservada</dt><dd>{workspace.previousLocale}</dd></div>}</dl><p className="honesty-note"><span>ⓘ</span> {engineStatus}</p><div className="modal-actions"><button className="button button-primary" onClick={onClose}>Listo <span>→</span></button></div><span className="sr-only">{displayLanguageName(workspace)}</span></section></div>
}
