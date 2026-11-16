type Props = { prompt: string; value: string; disabled: boolean; onChange: (value: string) => void; onSubmit: () => void }
export function DefinitionActivity({ prompt, value, disabled, onChange, onSubmit }: Props) {
  return <div className="game-definition"><div className="game-scroll-card" aria-hidden="true">❝</div><p>{prompt}</p><label className="game-answer-field"><span>Tu respuesta</span><input value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} autoComplete="off" /></label><button className="button button-primary" onClick={onSubmit} disabled={disabled || !value.trim()}>Descubrir <span>→</span></button></div>
}
