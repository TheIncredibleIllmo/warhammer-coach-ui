import type { WeaponProfile } from '@/api/client'
import { usePreferences } from '@/app/preferences'
import { RuleRef } from '@/components/RuleRef'
import { useTexts } from '@/i18n'

type Props = { weapon: WeaponProfile }

export function WeaponCard({ weapon }: Props) {
  const { units: texts } = useTexts()
  const language = usePreferences((state) => state.language)
  const format = new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const maxDamage = Math.max(0, ...weapon.against.map((entry) => entry.damage))

  return (
    <article className="flex flex-col gap-4 rounded-lg border border-line bg-panel p-4">
      <header className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-xl font-semibold leading-tight">{weapon.name}</h3>
          {weapon.count > 0 ? <span className="text-sm text-soft">{texts.carried(weapon.count)}</span> : null}
        </div>
        <p>{weapon.inWords}</p>
      </header>

      <dl className="flex max-w-md gap-1">
        {weapon.stats.map((stat) => (
          <div
            key={stat.label}
            className="min-w-0 flex-1 rounded-md border border-line bg-raised px-1 py-2 text-center"
          >
            <dt className="text-xs font-semibold text-soft">{stat.label}</dt>
            <dd className="font-gauge text-xl font-semibold leading-tight">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {weapon.keywords.length > 0 ? (
        <ul className="flex flex-col gap-1 text-sm">
          {weapon.keywords.map((keyword) => (
            <li key={keyword.name}>
              <strong className="font-semibold">{keyword.name}</strong> {keyword.means}
              {keyword.rule ? <RuleRef rule={keyword.rule} /> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {weapon.against.length > 0 ? (
        <section className="flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <h4 className="text-sm font-semibold">{texts.against}</h4>
            <p className="text-sm text-soft">{weapon.count > 1 ? texts.againstAll : texts.againstOne}</p>
          </div>
          <ul className="flex flex-col gap-2">
            {weapon.against.map((entry) => (
              <li key={entry.target} className="flex flex-col gap-1">
                <div className="flex items-end justify-between gap-3">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span>{entry.target}</span>
                    {entry.best ? (
                      <span className="text-xs font-semibold text-accent">{texts.best}</span>
                    ) : null}
                  </span>
                  <span className="font-gauge text-lg font-semibold">{format.format(entry.damage)}</span>
                </div>
                {maxDamage > 0 ? (
                  <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-line">
                    <div
                      className={entry.best ? 'h-full rounded-full bg-accent' : 'h-full rounded-full bg-soft'}
                      style={{ width: `${(entry.damage / maxDamage) * 100}%` }}
                    />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {weapon.notCounted.length > 0 ? (
        <p className="text-sm text-soft">{texts.notCounted(weapon.notCounted.join(', '))}</p>
      ) : null}

      {weapon.stats.length > 0 ? (
        <details className="text-sm text-soft">
          <summary className="cursor-pointer underline underline-offset-4">{texts.numbers}</summary>
          <dl className="mt-2 flex flex-col gap-1">
            {weapon.stats.map((stat) => (
              <div key={stat.label} className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-bright">{stat.label}</dt>
                <dd>{stat.means}</dd>
              </div>
            ))}
          </dl>
        </details>
      ) : null}
    </article>
  )
}
