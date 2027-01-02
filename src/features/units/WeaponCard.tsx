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
  const { useMode: modeRecommendation } = texts
  const titleId = useId()
  const [first] = modes
  if (!first) return null

  const hasModes = modes.length > 1
  const TargetHeading = hasModes ? 'h5' : 'h4'
  const notCounted = [...new Set(modes.flatMap((mode) => mode.notCounted))]
  const choices = hasModes
    ? modes.flatMap((mode) => mode.against.map((entry) => ({ ...entry, mode: mode.mode })))
    : []
  const targets = [...new Set(choices.map((choice) => choice.target))]
  const recommendations = targets.flatMap((target) => {
    const options = choices.filter((choice) => choice.target === target)
    if (options.every((option) => option.strength === 'None')) return []

    const [winner, runnerUp] = options.sort((left, right) => right.share - left.share)
    if (!winner?.mode || winner.share === runnerUp?.share) return []
    return [{ target, mode: winner.mode }]
  })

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
      {hasModes ? (
        <div className="flex flex-col gap-1">
          <p className="text-sm text-soft">{texts.pickMode}</p>
          {recommendations.length > 0 ? (
            <ul className="text-sm">
              {recommendations.map(({ target, mode }) => (
                <li key={target}>{modeRecommendation(target, mode)}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {modes.map((mode) => (
        <div key={mode.name} className="flex flex-col gap-3">
          {hasModes ? <h4 className="border-t border-line pt-3 text-lg font-semibold">{mode.mode}</h4> : null}
          <p>{mode.inWords}</p>

          {mode.stats.length > 0 ? (
            <div className="flex flex-col gap-1">
              <dl className="grid max-w-md grid-cols-3 gap-1 sm:grid-flow-col sm:auto-cols-fr sm:grid-cols-none">
                {mode.stats.map((stat) => (
                  <div key={stat.label} className="rounded-md bg-raised px-1 py-2 text-center">
                    <dt className="text-xs font-semibold text-soft">{stat.label}</dt>
                    <dd className="font-gauge text-xl font-semibold leading-tight">{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <details className="text-sm text-soft">
                <summary className="underline underline-offset-4">{texts.numbers}</summary>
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
                {mode.against.map((entry) => {
                  const best = !hasModes && entry.best
                  return (
                    <li key={entry.target} className={best ? 'border-s-2 border-accent ps-2' : 'ps-2.5'}>
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span>{entry.target}</span>
                        <span className="text-sm text-bright">{texts.strength[entry.strength]}</span>
                        {best ? (
                          <span className="text-sm font-semibold text-accent">{texts.best}</span>
                        ) : null}
                      </p>
                      <p>
                        <strong>{entry.result}</strong>
                      </p>
                    </li>
                  )
                })}
              </ul>
            </section>
          ) : null}
        </div>
      ))}

      {notCounted.length > 0 ? (
        <p className="text-sm text-soft">{texts.notCounted(notCounted.join(', '))}</p>
      ) : null}
    </article>
  )
}
