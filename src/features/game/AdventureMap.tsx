import { canEnterNode } from './progression.ts'
import type { GameNode, GameProgress, GameZone } from './types.ts'

type Props = { zones: readonly GameZone[]; nodes: readonly GameNode[]; progress: GameProgress; onEnter: (node: GameNode) => void }
function Guide({ moving = false }: { moving?: boolean }) {
  return <svg className={`game-guide ${moving ? 'guide-bob' : ''}`} viewBox="0 0 64 72" role="img" aria-label="Mara, guía de Vocably">
    <ellipse cx="32" cy="67" rx="21" ry="4" fill="#193b43" opacity=".18" />
    <path d="M9 63c1-14 9-22 23-22s22 8 23 22v2H9z" fill="#2f8582" stroke="#164f55" strokeWidth="2" />
    <path d="M11 31c0-15 8-25 21-25s21 10 21 25v8c-5-7-12-11-21-11S16 32 11 39z" fill="#f2b35e" stroke="#7a5534" strokeWidth="2" />
    <path d="M16 29c2-9 7-15 16-15s14 6 16 15c-5-4-10-6-16-6s-11 2-16 6" fill="#f7d184" />
    <ellipse cx="25" cy="33" rx="2" ry="2.8" fill="#263d42" /><ellipse cx="39" cy="33" rx="2" ry="2.8" fill="#263d42" />
    <path d="M27 40q5 5 10 0" fill="none" stroke="#a94e42" strokeWidth="2" strokeLinecap="round" />
    <path d="M17 52l-7 4m37-4 7 4" stroke="#f5c779" strokeWidth="4" strokeLinecap="round" />
    <path d="M47 49l8-8 5 2-2 7-8 6z" fill="#b6d5a1" stroke="#5d7d5b" strokeWidth="1.5" />
    <path d="M54 37v-5m-4 4 4-7 4 7" stroke="#fff1bc" strokeWidth="2" strokeLinecap="round" />
  </svg>
}

export function AdventureMap({ zones, nodes, progress, onEnter }: Props) {
  const active = [...progress.sessions].reverse().find((session) => session.status === 'in-progress')
  const frontier = nodes.find((node) => canEnterNode(node, progress) && !progress.completedNodeIds.includes(node.id))
  const characterNodeId = active?.nodeId ?? frontier?.id
  return <div className="adventure-worlds">
    {zones.map((zone) => <section key={zone.id} className={`adventure-zone zone-${zone.theme}`} aria-labelledby={`zone-${zone.id}`}>
      <div className="zone-heading"><div><span className="game-eyebrow">MUNDO · {zone.theme === 'harbor' ? '01' : '02'}</span><h2 id={`zone-${zone.id}`}>{zone.title}</h2><p>{zone.subtitle}</p></div><span className="zone-emblem" aria-hidden="true">{zone.theme === 'harbor' ? '⚓' : '✿'}</span></div>
      {zone.contentPending ? <div className="pending-world"><div className="pending-horizon" aria-hidden="true"><span>✦</span><span>◌</span><span>✦</span></div><div><span className="game-lock">◈</span><strong>Una nueva zona espera</strong><p>Se abrirá cuando haya contenido revisado para tu recorrido.</p></div><span className="status-pill pending">Contenido pendiente</span></div> : <div className="map-path">
        <svg className="map-thread" viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true"><path d="M80 92 C185 28 245 32 330 90 S470 148 580 78 S735 30 850 90" fill="none" stroke="rgba(250,239,197,.8)" strokeWidth="10" strokeLinecap="round" strokeDasharray="2 20" /><path d="M80 92 C185 28 245 32 330 90 S470 148 580 78 S735 30 850 90" fill="none" stroke="rgba(35,77,74,.38)" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 20" /></svg>
        {nodes.filter((node) => node.zoneId === zone.id).map((node, index) => {
          const session = [...progress.sessions].reverse().find((item) => item.nodeId === node.id && item.status === 'in-progress')
          const status = progress.completedNodeIds.includes(node.id) ? 'completed' : session ? 'in-progress' : canEnterNode(node, progress) ? 'available' : 'locked'
          return <div key={node.id} className={`map-node-position node-position-${index}`}>
            {characterNodeId === node.id && <div className="guide-at-node"><Guide moving /><span>Mara te espera</span></div>}
            <button type="button" className={`map-node node-${status} ${node.boss ? 'node-boss' : ''}`} onClick={() => status !== 'locked' && onEnter(node)} disabled={status === 'locked'} aria-label={`${node.title}, ${status === 'available' ? 'disponible' : status === 'in-progress' ? 'iniciado' : status === 'completed' ? 'completado' : 'bloqueado'}`}>
              <span className="node-icon">{status === 'completed' ? '✓' : status === 'locked' ? '⌑' : node.boss ? '✹' : index === 0 ? '✧' : '◇'}</span><strong>{node.levelNumber}</strong>
            </button>
            <div className="map-node-label"><strong>{node.title}</strong><span>{status === 'locked' ? node.boss ? 'Superá el nivel anterior' : 'Completá el desafío previo' : status === 'completed' ? `${progress.bestStarsByNode[node.id] ?? 0} estrellas · superado` : session ? `Retomar · ${session.lives} vidas` : node.boss ? 'Jefe · desafío especial' : node.subtitle}</span></div>
          </div>
        })}
      </div>}
    </section>)}
  </div>
}

export function MaraGuide({ moving = false }: { moving?: boolean }) { return <Guide moving={moving} /> }
