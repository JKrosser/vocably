import { BASE_LANGUAGE_OPEN, baseLanguageCopy, getBaseLanguage } from '../onboarding/baseLanguage.ts'
import type { LanguageId, LanguageWorkspace, ViewId } from '../languages/types'
import { displayLanguageName } from '../languages/storage'
import { getLearningCourse } from '../learning/content/catalog.ts'
import { IS_PUBLIC_DEMO } from '../languages/services/claudeAssist.ts'
import { DemoIntro } from './DemoIntro'
import { hasArticles } from '../languages/articles.ts'
import { AssistCard } from '../assist/AssistCard.tsx'
import './home.css'
type Props = { workspaces: LanguageWorkspace[]; activeLanguageId: LanguageId; onSelectLanguage: (id: LanguageId) => void; onConfigureLanguage: (id: LanguageId) => void }
type FullProps = Props & { onNavigate: (view: ViewId) => void; onResumeLearning: (languageId: LanguageWorkspace['id']) => void }

const practice: { view: ViewId; icon: string; title: string; text: string }[] = [
  { view: 'words', icon: '≋', title: 'Repasar palabras', text: 'Deslizá, escuchá y repetí.' },
  { view: 'tense-lab', icon: '↗', title: 'Conjugar verbos', text: 'Cada tiempo verbal, con ejemplos.' },
  { view: 'article-lab', icon: 'Aa', title: 'Taller de artículos', text: 'Der, die, das; il, lo, la… con práctica.' },
  { view: 'library', icon: '▣', title: 'Mis recursos', text: 'Links y apuntes guardados.' },
]

/** Inicio: las dos herramientas de todos los días arriba, después seguir aprendiendo y el resto en una lista corta. */
export function Dashboard({ workspaces, activeLanguageId, onConfigureLanguage, onNavigate, onResumeLearning }: FullProps) {
  const base = getBaseLanguage()
  const active = workspaces.find((item) => item.id === activeLanguageId) ?? workspaces[0]
  const name = displayLanguageName(active)
  const inProgress = [...active.learningSessions].reverse().find((session) => session.status === 'in-progress')
  const gameInProgress = [...active.gameProgress.sessions].reverse().find((session) => session.status === 'in-progress')
  const hasAvailableCourse = Boolean(getLearningCourse(active.id, active.variantId, active.studyLevel))
  const completed = active.learningSessions.filter((session) => session.status === 'completed' && session.mode === 'full').length
  const next = gameInProgress ? { label: 'Retomar aventura', go: () => onNavigate('adventure') }
    : inProgress ? { label: 'Retomar lección', go: () => onResumeLearning(active.id) }
    : hasAvailableCourse ? { label: `Jugar la aventura · ${active.studyLevel}`, go: () => onNavigate('adventure') }
    : { label: 'Hacer el test de nivel', go: () => onNavigate('learning') }
  return <div className="dashboard-view">
    <section className="home-hero" aria-labelledby="home-title">
      <h1 id="home-title">¿Qué querés hacer?</h1>
      <div className="home-tools">
        <button type="button" className="home-tool is-main" onClick={() => onNavigate('translator')}>
          <span className="home-tool-icon" aria-hidden="true">⇄</span>
          <strong>Traducir una frase</strong>
          <span>Escribila o dictala y te la doy en 5 idiomas.</span>
        </button>
        <button type="button" className="home-tool" onClick={() => onNavigate('corrector')}>
          <span className="home-tool-icon" aria-hidden="true">✎</span>
          <strong>Corregir mi texto</strong>
          <span>Te marco qué cambiar y por qué.</span>
        </button>
      </div>
    </section>
    <AssistCard />
    <section className="home-learn" aria-labelledby="home-learn-title">
      <div className="home-learn-head">
        <div><h2 id="home-learn-title">Seguir con <span>{name}</span></h2><p>Nivel {active.studyLevel}{completed > 0 && <> · <span>{completed === 1 ? '1 lección completada' : `${completed} lecciones completadas`}</span></>}</p></div>
        <button type="button" className="home-link" onClick={() => onConfigureLanguage(active.id)}>Ajustes</button>
      </div>
      <button type="button" className="button home-next" onClick={next.go}>{next.label} <span aria-hidden="true">→</span></button>
      <button type="button" className="home-row" onClick={() => onNavigate('learning')}><span className="home-row-icon" aria-hidden="true">▤</span><span><strong>Lecciones y test de nivel</strong><small>Cursos de A1 a B2.</small></span><span className="home-row-go" aria-hidden="true">›</span></button>
    </section>
    <section className="home-more" aria-labelledby="home-more-title">
      <h2 id="home-more-title">Practicar</h2>
      <div className="home-list">{practice.filter((item) => item.view !== 'article-lab' || hasArticles(active.id)).map((item) => <button key={item.view} type="button" className="home-row" onClick={() => onNavigate(item.view)}><span className="home-row-icon" aria-hidden="true">{item.icon}</span><span><strong>{item.title}</strong><small>{item.text}</small></span><span className="home-row-go" aria-hidden="true">›</span></button>)}</div>
    </section>
    {base && <p className="base-language-line">Tu idioma base: <strong>{baseLanguageCopy[base].name}</strong><button type="button" onClick={() => window.dispatchEvent(new Event(BASE_LANGUAGE_OPEN))}>Cambiar</button></p>}
    {IS_PUBLIC_DEMO && <DemoIntro onNavigate={onNavigate} />}
  </div>
}
