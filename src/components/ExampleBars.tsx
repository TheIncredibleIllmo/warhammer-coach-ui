export type ExampleBar = { label: string; value: number; best: boolean }

type Props = { bars: ExampleBar[] }

export function ExampleBars({ bars }: Props) {
  const longest = Math.max(1, ...bars.map((bar) => bar.value))

  return (
    <ul className="flex flex-col gap-2">
      {bars.map((bar) => (
        <li key={bar.label} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span>{bar.label}</span>
            <span className="font-gauge text-lg font-semibold">{bar.value}</span>
          </div>
          <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-line">
            <div
              data-length=""
              style={{ width: `${(bar.value / longest) * 100}%` }}
              className={`h-full rounded-full ${bar.best ? 'bg-accent' : 'bg-soft'}`}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
