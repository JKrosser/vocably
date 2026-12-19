import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion, usePauseOffscreen } from '../../../lib/motion'
import type { CharacterCosmetics, LanguageId, VocabularyGameProgress } from '../../languages/types.ts'
import { isBossLevel, worldNames } from './content.ts'
import { V39_LEVEL_COUNT } from './progression.ts'
import { GameCharacter } from './characters.tsx'
import { Punto, worldCopyFor } from './companion.tsx'
import { gameUi } from './ui.ts'

type Props = {
  languageId: LanguageId
  progress: VocabularyGameProgress
  cosmetics: CharacterCosmetics
  onStart: (level: number) => void
  /** Solo en la vista previa: todas las casillas se pueden jugar. */
  unlockAll?: boolean
}

/** Dónde quedó parado el personaje la última vez que se vio el mapa, por idioma. `pit`: cayó en la casilla de un jefe. */
const stand = new Map<string, { level: number; pit: boolean }>()
const HOP_MS = 420, CLIMB_MS = 560, SHAKE_MS = 340, FALL_MS = 520

export function V39Board({ languageId, progress, cosmetics, onStart, unlockAll = false }: Props) {
  const ui = gameUi(languageId)
  const unlocked = Math.min(V39_LEVEL_COUNT, progress.highestCompletedLevel + 1)
  const activeLevel = progress.activeRun?.status === 'in-progress' && progress.activeRun.level ? progress.activeRun.level : unlocked
  const boardRef = useRef<HTMLDivElement>(null)
  usePauseOffscreen(boardRef)
  const hopRef = useRef<HTMLDivElement>(null)
  const [breaking, setBreaking] = useState<number | null>(null)

  // Al volver al mapa, el personaje sale del pozo (si venía de un jefe) y salta casilla a casilla hasta la actual.
  useEffect(() => {
    const board = boardRef.current, hop = hopRef.current
    const previous = stand.get(languageId)
    stand.set(languageId, { level: activeLevel, pit: false })
    if (!board || !hop || !previous || prefersReducedMotion() || typeof hop.animate !== 'function') return
    const steps = activeLevel - previous.level
    if ((steps === 0 && !previous.pit) || steps < 0 || steps > 3) return
    const tile = (level: number) => board.querySelector<HTMLElement>(`[data-level="${level}"]`)
    const here = tile(activeLevel)?.getBoundingClientRect()
    const offsets: { x: number; y: number }[] = []
    for (let level = previous.level; level <= activeLevel; level++) {
      const rect = tile(level)?.getBoundingClientRect()
      if (!rect || !here) return
      offsets.push({ x: rect.left - here.left, y: rect.top - here.top })
    }
    tile(previous.level)?.scrollIntoView({ block: 'center' })
    const total = (previous.pit ? CLIMB_MS : 0) + steps * HOP_MS
    const at = (ms: number) => Math.min(1, ms / total)
    const move = (point: { x: number; y: number }, lift = 0) => `translate(${point.x}px, ${point.y - lift}px)`
    const up = 'cubic-bezier(.2,.7,.4,1)', down = 'cubic-bezier(.6,0,.9,.4)'
    const frames: Keyframe[] = []
    let clock = 0
    const pitTile = previous.pit ? tile(previous.level)?.querySelector('.v39-level-tile') : null
    if (previous.pit) {
      // Sale del pozo de un salto: aparece desde adentro, sube y cae parado al borde.
      pitTile?.classList.add('is-pit')
      frames.push({ offset: 0, transform: move({ x: offsets[0]!.x - 26, y: offsets[0]!.y + 40 }) + ' scale(.25)', opacity: 0, easing: up })
      frames.push({ offset: at(CLIMB_MS * 0.55), transform: move(offsets[0]!, 40) + ' scale(1.05,1.1)', opacity: 1, easing: down })
      frames.push({ offset: at(CLIMB_MS * 0.88), transform: move(offsets[0]!) + ' scale(1.1,.88)', opacity: 1 })
      clock = CLIMB_MS
    }
    for (let index = 0; index < steps; index++) {
      const from = offsets[index]!, to = offsets[index + 1]!
      frames.push({ offset: at(clock), transform: move(from) + ' scale(1)', opacity: 1, easing: up })
      frames.push({ offset: at(clock + HOP_MS * 0.5), transform: move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }, 34) + ' scale(.96,1.08)', easing: down })
      frames.push({ offset: at(clock + HOP_MS * 0.86), transform: move(to) + ' scale(1.1,.88)' })
      clock += HOP_MS
    }
    frames.push({ offset: 1, transform: move(offsets[offsets.length - 1]!) + ' scale(1)', opacity: 1 })
    const animation = hop.animate(frames, { duration: total, fill: 'backwards' })
    const clearPit = window.setTimeout(() => pitTile?.classList.remove('is-pit'), previous.pit ? CLIMB_MS : 0)
    return () => { animation.cancel(); window.clearTimeout(clearPit); pitTile?.classList.remove('is-pit') }
  }, [languageId, activeLevel])

  /** Casilla de jefe: tiembla, se rompe, el personaje cae adentro y recién entonces empieza el nivel. */
  function enter(level: number, boss: boolean, current: boolean) {
    if (breaking !== null) return
    if (!boss || prefersReducedMotion()) { onStart(level); return }
    setBreaking(level)
    stand.set(languageId, { level: activeLevel, pit: current })
    window.setTimeout(() => {
      boardRef.current?.querySelector(`[data-level="${level}"] .v39-level-tile`)?.classList.add('is-pit')
      if (current) hopRef.current?.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1, easing: 'cubic-bezier(.2,.7,.4,1)' },
        { offset: 0.3, transform: 'translate(-8px,-16px) scale(1.04)', opacity: 1, easing: 'cubic-bezier(.6,0,.9,.4)' },
        { transform: 'translate(-26px,44px) scale(.2) rotate(-25deg)', opacity: 0 },
      ], { duration: FALL_MS, fill: 'forwards' })
    }, SHAKE_MS)
    window.setTimeout(() => { setBreaking(null); onStart(level) }, SHAKE_MS + FALL_MS + 120)
  }
  return <div className="v39-worlds" ref={boardRef}>
    {worldNames.map((world) => {
      const levelNumbers = Array.from({ length: world.levelEnd - world.levelStart + 1 }, (_, i) => world.levelStart + i)
      return <section className={'v39-world world-' + world.id} key={world.id} aria-labelledby={'world-' + world.id}>
        <header className="v39-world-heading">
          <div><span className="v39-eyebrow">{ui.world} {String(Math.floor((world.levelStart - 1) / 12) + 1).padStart(2, '0')}</span><h2 id={'world-' + world.id}>{worldCopyFor(languageId, world.id)?.[0] ?? world.title}</h2><p>{worldCopyFor(languageId, world.id)?.[1]} · {ui.level} {world.levelStart}—{world.levelEnd}</p></div>
          <span className="v39-world-icon" aria-hidden="true">{world.icon}</span>
        </header>
        <div className="v39-level-path" aria-label={world.title}>
          <svg className="v39-path-lines" viewBox="0 0 900 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M150 26 H750 C850 26 850 101 750 101 H150 C50 101 50 176 150 176 H750 C850 176 850 251 750 251 H150" />
          </svg>
          {levelNumbers.map((level, index) => {
            const complete = progress.completedLevels.includes(level)
            const current = level === activeLevel && !complete
            const open = unlockAll || level <= unlocked || complete || current
            const boss = isBossLevel(level)
            const starCount = progress.bestStarsByLevel[String(level)] ?? 0
            const row = Math.floor(index / 3), col = index % 3
            const directionCol = row % 2 === 0 ? col : 2 - col
            return <div key={level} data-level={level} className={'v39-level-position pos-r' + row + '-c' + directionCol}>
              {current && <div className="v39-map-player" aria-label="Vira"><div className="v39-map-hop" ref={hopRef}><GameCharacter cosmetics={cosmetics} /><Punto className="v39-map-punto" /></div></div>}
              <button type="button" className={'v39-level-tile ' + (complete ? 'is-complete ' : current ? 'is-current ' : open ? 'is-open ' : 'is-locked ') + (boss ? 'is-boss' : '') + (breaking === level ? ' is-breaking' : '')} disabled={!open} onClick={() => enter(level, boss, current)} aria-label={ui.level + ' ' + level + ', ' + (complete ? ui.completed : open ? ui.available : ui.locked)}>
                <span className="v39-tile-glyph">{complete ? '★' : boss ? '♜' : open ? '◆' : '▣'}</span><strong>{level}</strong>{boss && <span className="v39-shards" aria-hidden="true"><i /><i /><i /><i /></span>}
              </button>
              <div className="v39-level-caption">
                <strong>{boss ? ui.boss + ' · ' : ''}{ui.level} {level}</strong>
                <small>{complete ? '★'.repeat(starCount) : open ? ui.available : ui.locked}</small>
              </div>
            </div>
          })}
        </div>
      </section>
    })}
  </div>
}
