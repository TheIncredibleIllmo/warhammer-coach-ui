import { usePreferences } from '@/app/preferences'
import { useTexts } from '@/i18n'

export type ExampleBar = { label: string; value: number; best: boolean }

type Props = { bars: ExampleBar[] }

export function ExampleBars({ bars }: Props) {
  const { units: texts } = useTexts()
  const language = usePreferences((state) => state.language)
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 1 })
  const longest = Math.max(1, ...bars.map((bar) => bar.value))

  return (
    <ul className="flex flex-col gap-2">
      {bars.map((bar) => (
        <li key={bar.label} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className={bar.best ? 'font-semibold' : undefined}>
              {bar.label}
              {bar.best ? <span className="ml-2 text-sm text-accent">{texts.bestMark}</span> : null}
            </span>
            <span className="font-gauge text-lg font-semibold">{format.format(bar.value)}</span>
          </div>
          <div aria-hidden="true" className="h-3 overflow-hidden rounded-full bg-line">
            <div
              data-length=""
              style={{ width: `${(bar.value / longest) * 100}%` }}
              className={`h-full rounded-full ${bar.best ? 'bg-accent ring-2 ring-inset ring-bright' : 'bg-soft'}`}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
