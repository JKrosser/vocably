import { useMemo, useState } from 'react'
import type { LanguageWorkspace, LibraryResource } from '../languages/types'
import { displayLanguageName } from '../languages/storage'

type Props = { workspace: LanguageWorkspace; onAddResource: (resource: LibraryResource) => void }

export function LibraryView({ workspace, onAddResource }: Props) {
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const visibleResources = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase()
    if (!normalizedQuery) return workspace.resources
    return workspace.resources.filter((resource) => `${resource.title} ${resource.url}`.toLocaleLowerCase().includes(normalizedQuery))
  }, [query, workspace.resources])

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const parsed = new URL(url)
      if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('protocol')
      if (!title.trim()) return
      onAddResource({ id: crypto.randomUUID(), languageId: workspace.id, title: title.trim(), url: parsed.href, createdAt: new Date().toISOString() })
      setTitle(''); setUrl(''); setError(''); setCreating(false); setQuery('')
    } catch {
      setError('Introduce un enlace válido que empiece por http:// o https://.')
    }
  }

  return <div className="content-view"><section className="feature-banner library-banner"><div><div className="eyebrow">BIBLIOTECA PERSONAL · {displayLanguageName(workspace).toUpperCase()}</div><h2>Guardá tus<br /><span>referencias.</span></h2><p>Los enlaces se guardan localmente y quedan separados por idioma.</p></div><div className="banner-symbol" aria-hidden="true">▣<span>✦</span></div></section><section className="section-block workspace-section"><div className="section-heading"><div><div className="eyebrow">{workspace.variantId} · ALMACENAMIENTO LOCAL</div><h2>Biblioteca de {displayLanguageName(workspace)}</h2><p>{workspace.resources.length} {workspace.resources.length === 1 ? 'recurso guardado' : 'recursos guardados'} en este espacio.</p></div><button className="button button-primary" onClick={() => setCreating((value) => !value)}>＋ Añadir recurso</button></div>{creating && <form className="resource-form" onSubmit={submit}><label>Título<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Nombre de la referencia" maxLength={100} /></label><label>Enlace<input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://…" type="url" /></label>{error && <p className="form-error" role="alert">{error}</p>}<div><button className="button button-primary" disabled={!title.trim() || !url.trim()}>Guardar recurso <span>→</span></button><button className="button button-quiet" type="button" onClick={() => { setCreating(false); setError('') }}>Cancelar</button></div></form>}{workspace.resources.length === 0 ? <div className="empty-panel"><div className="empty-illustration book">▣</div><strong>Tu biblioteca está lista</strong><p>Añade enlaces de referencia y volverán a aparecer cuando regreses a este espacio.</p><button className="text-button" onClick={() => setCreating(true)}>Añadir primer recurso <span>→</span></button></div> : <><label className="library-search" htmlFor="library-search-input"><span>Buscar por título o enlace</span><input id="library-search-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filtrar recursos…" /></label>{visibleResources.length === 0 ? <div className="empty-panel library-no-results"><strong>No hay coincidencias</strong><p>Probá con otra palabra del título o del enlace.</p></div> : <div className="resource-list">{visibleResources.map((resource) => <article className="resource-row" key={resource.id}><span className="resource-icon" aria-hidden="true">↗</span><div><strong>{resource.title}</strong><a href={resource.url} target="_blank" rel="noreferrer">{resource.url}</a><small>Guardado el {new Date(resource.createdAt).toLocaleDateString('es-AR')}</small></div><span className="resource-language">{resource.languageId}</span></article>)}</div>}</>}</section></div>
}
