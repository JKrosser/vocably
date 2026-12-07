import { useRef } from 'react'
import { usePauseOffscreen } from '../../../lib/motion'
import type { CharacterCosmetics, LanguageId, VocabularyGameProgress } from '../../languages/types.ts'
import { isBossLevel, worldNames } from './content.ts'
import { V39_LEVEL_COUNT } from './progression.ts'
import { GameCharacter } from './characters.tsx'
import { gameUi } from './ui.ts'

type Props = {
  languageId: LanguageId
  progress: VocabularyGameProgress
  cosmetics: CharacterCosmetics
  onStart: (level: number) => void
}

export function V39Board({ languageId, progress, cosmetics, onStart }: Props) {
  const ui = gameUi(languageId)
  const unlocked = Math.min(V39_LEVEL_COUNT, progress.highestCompletedLevel + 1)
  const activeLevel = progress.activeRun?.status === 'in-progress' && progress.activeRun.level ? progress.activeRun.level : unlocked
  const boardRef = useRef<HTMLDivElement>(null)
  usePauseOffscreen(boardRef)
  return <div className="v39-worlds" ref={boardRef}>
    {worldNames.map((world) => {
      const levelNumbers = Array.from({ length: world.levelEnd - world.levelStart + 1 }, (_, i) => world.levelStart + i)
      return <section className={'v39-world world-' + world.id} key={world.id} aria-labelledby={'world-' + world.id}>
        <header className="v39-world-heading">
          <div><span className="v39-eyebrow">{ui.world} {String(Math.floor((world.levelStart - 1) / 12) + 1).padStart(2, '0')}</span><h2 id={'world-' + world.id}>{world.title}</h2><p>{ui.level} {world.levelStart}—{world.levelEnd}</p></div>
          <span className="v39-world-icon" aria-hidden="true">{world.icon}</span>
        </header>
        <div className="v39-level-path" aria-label={world.title}>
          <svg className="v39-path-lines" viewBox="0 0 900 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M150 26 H750 C850 26 850 101 750 101 H150 C50 101 50 176 150 176 H750 C850 176 850 251 750 251 H150" />
          </svg>
          {levelNumbers.map((level, index) => {
            const complete = progress.completedLevels.includes(level)
            const current = level === activeLevel && !complete
            const open = level <= unlocked || complete || current
            const boss = isBossLevel(level)
            const starCount = progress.bestStarsByLevel[String(level)] ?? 0
            const row = Math.floor(index / 3), col = index % 3
            const directionCol = row % 2 === 0 ? col : 2 - col
            return <div key={level} className={'v39-level-position pos-r' + row + '-c' + directionCol}>
              {current && <div className="v39-map-player" aria-label="Tu protagonista está acá"><GameCharacter cosmetics={cosmetics} /></div>}
              <button type="button" className={'v39-level-tile ' + (complete ? 'is-complete ' : current ? 'is-current ' : open ? 'is-open ' : 'is-locked ') + (boss ? 'is-boss' : '')} disabled={!open} onClick={() => onStart(level)} aria-label={ui.level + ' ' + level + ', ' + (complete ? ui.completed : open ? ui.available : ui.locked)}>
                <span className="v39-tile-glyph">{complete ? '★' : boss ? '♜' : open ? '◆' : '▣'}</span><strong>{level}</strong>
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
