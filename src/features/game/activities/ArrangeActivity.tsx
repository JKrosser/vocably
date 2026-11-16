type Props = { prompt: string; items: readonly string[]; value: string; disabled: boolean; onChange: (value: string) => void; onSubmit: (answer: string) => void }
export function ArrangeActivity({ prompt, items, value, disabled, onChange, onSubmit }: Props) {
  const order = value ? value.split('\u001f') : [...items]
  function move(index: number, direction: -1 | 1) { const next = [...order]; [next[index + direction], next[index]] = [next[index]!, next[index + direction]!]; onChange(next.join('\u001f')) }
  return <div className="game-arrange"><p>{prompt}</p><ol>{order.map((item, index) => <li key={`${item}-${index}`}><strong>{item}</strong><span><button type="button" aria-label={`Mover ${item} arriba`} disabled={disabled || index === 0} onClick={() => move(index, -1)}>↑</button><button type="button" aria-label={`Mover ${item} abajo`} disabled={disabled || index === order.length - 1} onClick={() => move(index, 1)}>↓</button></span></li>)}</ol><button className="button button-primary" disabled={disabled} onClick={() => onSubmit(order.join('\u001f'))}>Comprobar frase <span>→</span></button></div>
}
