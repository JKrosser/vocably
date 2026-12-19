import './demo-intro.css'

const REPO = 'https://github.com/JKrosser/vocably#readme'

/** Demo pública: un link discreto al final del inicio que lleva al README (qué es y cómo se construyó). */
export function DemoIntro() {
  return <p className="demo-link"><a href={REPO} target="_blank" rel="noopener noreferrer">Sobre este prototipo: cómo lo construí con Claude Code →</a></p>
}
