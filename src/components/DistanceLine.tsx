import { useTexts } from '@/i18n'

type Props = { mark: number; end: number; near: string; far: string }

export function DistanceLine({ mark, end, near, far }: Props) {
  const { units: texts } = useTexts()
  const nearPct = end > 0 ? Math.min(Math.max((mark / end) * 100, 0), 100) : 0
  const ticks: number[] = []
  for (let d = 6; d < end; d += 6) {
    ticks.push((d / end) * 100)
  }

  return (
    <fieldset
      aria-label={texts.distanceName({ mark, end, near, far })}
      className="w-full rounded-lg border border-line bg-panel px-4 py-3 font-body"
    >
      <div className="relative h-5 font-gauge text-sm leading-none">
        <span className="absolute left-0 text-soft">0&quot;</span>
        {mark > 0 && mark < end ? (
          <span style={{ left: `${nearPct}%` }} className="absolute -translate-x-1/2 font-bold text-accent">
            {mark}&quot;
          </span>
        ) : null}
        <span className="absolute right-0 text-soft">{end}&quot;</span>
      </div>

      <div className="relative flex h-7 items-center">
        <svg
          viewBox="0 0 16 16"
          width="16"
          height="16"
          aria-hidden="true"
          className="absolute top-1/2 left-0 z-10 -translate-x-1/2 -translate-y-1/2"
        >
          <circle cx="8" cy="8" r="7" strokeWidth="1.5" className="fill-bright stroke-panel" />
        </svg>

        {ticks.map((pct) => (
          <span
            key={pct}
            aria-hidden="true"
            style={{ left: `${pct}%` }}
            className="absolute bottom-1 h-2 w-px -translate-x-1/2 bg-soft/60"
          />
        ))}

        <div className="flex w-full items-center">
          <div data-near="" style={{ width: `${nearPct}%` }} className="h-1.5 bg-accent" />
          <div className="h-0 flex-1 border-t-2 border-dashed border-soft" />
        </div>

        <span
          aria-hidden="true"
          style={{ left: `${nearPct}%` }}
          className="absolute top-0.5 bottom-0.5 w-0.5 -translate-x-1/2 bg-bright"
        />
        <span aria-hidden="true" className="absolute top-1.5 right-0 bottom-1.5 w-0.5 bg-soft" />
      </div>

      <div className="mt-1.5 flex items-start justify-between gap-4">
        <span
          style={{ flex: `${nearPct} 1 0%` }}
          className="min-w-20 text-left text-sm font-semibold text-bright"
        >
          {near}
        </span>
        <span style={{ flex: `${100 - nearPct} 1 0%` }} className="min-w-20 text-right text-sm text-soft">
          {far}
        </span>
      </div>
    </fieldset>
  )
}
