import type { Actor } from '@/api/client'
import { Figure } from '@/components/Figure'
import { useTexts } from '@/i18n'

type Props = {
  unit: Actor
  enemy?: boolean
  /** Models that are out of the battle. */
  fallen?: number
  /** On a phone, show only the count and the lit numbers: three units leave little room for the step. */
  compact?: boolean
  /** Labels of the numbers this step is about. */
  lit?: string[]
}

/** A unit on the table: its models and the numbers of its datasheet. */
export function UnitCard({ unit, enemy, fallen = 0, compact, lit = [] }: Props) {
  const { unit: texts } = useTexts()
  const models = Array.from({ length: unit.models }, (_, index) => ({ id: index, out: index < fallen }))
  const left = unit.models - fallen

  return (
    <section
      aria-label={enemy ? texts.theirs(unit.name) : texts.yours(unit.name)}
      className={`flex min-w-0 flex-1 flex-col gap-1.5 rounded-lg border bg-panel p-3 ${enemy ? 'border-dashed border-line' : 'border-line'}`}
    >
      <p className="flex justify-between gap-2 text-sm text-soft">
        <span>{enemy ? texts.enemy : texts.you}</span>
        <span>{fallen > 0 ? texts.left(left, unit.models) : texts.models(unit.models)}</span>
      </p>
      <p className="font-semibold leading-tight">{unit.name}</p>
      <div
        data-testid="figures"
        className={`flex min-h-9 flex-wrap items-end gap-1 ${compact ? 'max-sm:hidden' : ''}`}
      >
        {models.map(({ id, out }) => (
          <span key={id} className="relative">
            <Figure
              kind={unit.kind}
              className={`${unit.models === 1 ? 'h-10' : 'h-7'} ${out ? 'fill-line' : enemy ? '-scale-x-100 fill-soft' : 'fill-bright'}`}
            />
            {out ? (
              <span
                aria-hidden="true"
                className="absolute inset-0 grid place-items-center font-bold text-miss"
              >
                ✕
              </span>
            ) : null}
          </span>
        ))}
      </div>
      <dl className="grid grid-cols-4 gap-1 text-center sm:grid-cols-7">
        {unit.stats.map(({ label, value }) => (
          <div
            key={label}
            className={`rounded border py-1 ${compact && !lit.includes(label) ? 'max-sm:hidden' : ''} ${lit.includes(label) ? 'border-accent bg-raised' : 'border-transparent'}`}
          >
            <dt className={`text-xs ${lit.includes(label) ? 'text-accent' : 'text-soft'}`}>{label}</dt>
            <dd className="font-gauge text-lg font-bold leading-tight">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
