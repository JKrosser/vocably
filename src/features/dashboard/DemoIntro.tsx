import type { ViewId } from '../languages/types'
import './demo-intro.css'

const REPO = 'https://github.com/JKrosser/vocably#readme'

const cards: { view: ViewId; icon: string; title: string; text: string }[] = [
  { view: 'translator', icon: '⇄', title: 'Traductor de 4 registros', text: 'Una frase en cinco idiomas, de la jerga al registro formal.' },
  { view: 'adventure', icon: '✦', title: 'Aventura', text: 'Un mapa con niveles y jefes para practicar vocabulario.' },
  { view: 'learning', icon: '▤', title: 'Test de nivel', text: 'Hasta 20 preguntas para ubicarte entre A1 y B2.' },
]

/** Portada de la demo pública: qué es Vocably en una frase y las tres partes para probar primero. */
export function DemoIntro({ onNavigate }: { onNavigate: (view: ViewId) => void }) {
  return <section className="demo-intro" aria-labelledby="demo-intro-title">
    <p className="demo-intro-kicker">Prototipo · probado con 5 testers</p>
    <h2 id="demo-intro-title">Practicá idiomas como se hablan de verdad.</h2>
    <p className="demo-intro-copy">Vocably es una app para hispanohablantes que estudian italiano, inglés, alemán, portugués o francés. La construí con Claude Code.</p>
    <div className="demo-intro-grid">
      {cards.map((card) => <button key={card.view} type="button" className="demo-intro-card" onClick={() => onNavigate(card.view)}>
        <span className="demo-intro-icon" aria-hidden="true">{card.icon}</span>
        <strong>{card.title}</strong>
        <span>{card.text}</span>
        <span className="demo-intro-go" aria-hidden="true">→</span>
      </button>)}
    </div>
    <p className="demo-intro-more">Más abajo y en el menú: cursos, palabras, tiempos verbales y corrector. <a href={REPO} target="_blank" rel="noopener noreferrer">Cómo lo construí →</a></p>
  </section>
}
