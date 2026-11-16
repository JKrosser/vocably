type Props = { prompt: string; value: string; disabled: boolean; onChange: (value: string) => void; onSubmit: () => void }
export function GrammarActivity({ prompt, value, disabled, onChange, onSubmit }: Props) {
  return <div className="game-grammar"><div className="grammar-sigil" aria-hidden="true">✷</div><p>{prompt}</p><label className="game-answer-field"><span>Forma verbal</span><input value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} autoComplete="off" /></label><button className="button button-primary" onClick={onSubmit} disabled={disabled || !value.trim()}>Abrir el sello <span>→</span></button></div>
}
