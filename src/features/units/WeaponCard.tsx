import { useId } from 'react'
import type { WeaponProfile } from '@/api/client'
import { RuleRef } from '@/components/RuleRef'
import { SmallWindow } from '@/components/SmallWindow'
import { Words } from '@/components/Words'
import { useTexts } from '@/i18n'
import { AbilityExample } from './AbilityExample'

type Props = { modes: WeaponProfile[] }

export function WeaponCard({ modes }: Props) {
  const { units: texts } = useTexts()
  const titleId = useId()
  const [first] = modes
  if (!first) return null

  const hasModes = modes.length > 1
  const TargetHeading = hasModes ? 'h5' : 'h4'
  const notCounted = [...new Set(modes.flatMap((mode) => mode.notCounted))]

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-lg border border-line bg-panel p-4"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id={titleId} className="text-xl font-semibold leading-tight">
          {first.weapon}
        </h3>
        {first.count > 0 ? <span className="text-sm text-soft">{texts.carried(first.count)}</span> : null}
      </header>
      {hasModes ? <p className="text-sm text-soft">{texts.pickMode}</p> : null}

      {modes.map((mode) => (
        <div key={mode.name} className="flex flex-col gap-3">
          {hasModes ? <h4 className="border-t border-line pt-3 text-lg font-semibold">{mode.mode}</h4> : null}
          <p>{mode.inWords}</p>

          {mode.stats.length > 0 ? (
            <div className="flex flex-col gap-1">
              <dl className="flex max-w-md flex-wrap gap-1">
                {mode.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="min-w-12 flex-1 rounded-md bg-raised px-1 py-2 text-center"
                  >
                    <dt className="text-xs font-semibold text-soft">{stat.label}</dt>
                    <dd className="font-gauge text-xl font-semibold leading-tight">{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <details className="text-sm text-soft">
                <summary className="min-h-11 cursor-pointer py-3 underline underline-offset-4">
                  {texts.numbers}
                </summary>
                <dl className="flex flex-col gap-1">
                  {mode.stats.map((stat) => (
                    <div key={stat.label} className="flex flex-wrap gap-x-2">
                      <dt className="font-semibold text-bright">{stat.label}</dt>
                      <dd>{stat.means}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </div>
          ) : null}

          {mode.keywords.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-soft">{texts.weaponAbilities}</p>
              <div className="flex flex-wrap gap-2">
                {mode.keywords.map((keyword) => (
                  <SmallWindow key={keyword.name} title={keyword.name}>
                    <div className="flex flex-col gap-3">
                      <p>{keyword.means}</p>
                      <AbilityExample example={keyword.example} />
                      <Words words={keyword.words ?? []} inWindow />
                      {keyword.rule ? <RuleRef rule={keyword.rule} /> : null}
                    </div>
                  </SmallWindow>
                ))}
              </div>
            </div>
          ) : null}

          {mode.against.length > 0 ? (
            <section className="flex flex-col gap-2">
              <div className="flex flex-col gap-0.5">
                <TargetHeading className="font-semibold">
                  {mode.melee ? texts.whatToFight : texts.whatToShoot}
                </TargetHeading>
                <p className="text-sm text-soft">{texts.oneTurn(mode.count)}</p>
              </div>
              <ul className="flex flex-col gap-2">
                {mode.against.map((entry) => (
                  <li key={entry.target} className={entry.best ? 'border-s-2 border-accent ps-2' : 'ps-2.5'}>
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span>{entry.target}</span>
                      <span className="text-sm text-soft">{texts.strength[entry.strength]}</span>
                      {entry.best ? (
                        <span className="text-sm font-semibold text-accent">{texts.best}</span>
                      ) : null}
                    </p>
                    <p>
                      <strong>{entry.result}</strong>
                    </p>
                    <p className="text-sm text-soft">{entry.facts}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ))}

      {modes.some((mode) => mode.against.length > 0) ? (
        <p className="text-sm text-soft">{texts.usually}</p>
      ) : null}
      {notCounted.length > 0 ? (
        <p className="text-sm text-soft">{texts.notCounted(notCounted.join(', '))}</p>
      ) : null}
    </article>
  )
}
