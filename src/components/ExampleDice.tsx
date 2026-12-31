import { DieFace } from './DieFace'

export type ExampleDie = { value: number; works: boolean; note: string }

type Props = { dice: ExampleDie[] }

export function ExampleDice({ dice }: Props) {
  return (
    <ul className="flex flex-wrap gap-2">
      {dice.map((die) => (
        <li
          key={`${die.value}-${die.works}-${die.note}`}
          aria-label={`${die.value}: ${die.note}`}
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
            die.works ? 'border-hit bg-raised' : 'border-dashed border-miss bg-panel'
          }`}
        >
          <DieFace value={die.value} className="size-8 shrink-0" />
          <span className={`text-sm font-semibold ${die.works ? 'text-hit' : 'text-miss'}`}>
            {die.works ? '✓' : '✕'}
          </span>
          <span className="text-sm">{die.note}</span>
        </li>
      ))}
    </ul>
  )
}
