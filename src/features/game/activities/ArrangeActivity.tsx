import { SortableWords } from '../../../components/SortableWords'
type Props = { prompt: string; items: readonly string[]; value: string; disabled: boolean; onChange: (value: string) => void; onSubmit: (answer: string) => void }
export function ArrangeActivity({ prompt, items, value, disabled, onChange, onSubmit }: Props) {
  const order = value ? value.split('\u001f') : [...items]
  return <div className="game-arrange"><p>{prompt}</p><SortableWords label="Palabras para ordenar" items={order} disabled={disabled} onChange={(next) => onChange(next.join('\u001f'))} /><button className="button button-primary" disabled={disabled} onClick={() => onSubmit(order.join('\u001f'))}>Comprobar frase <span>→</span></button></div>
}
