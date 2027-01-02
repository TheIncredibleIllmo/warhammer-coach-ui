import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { battlefieldQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'
import { MatchupCard } from './MatchupCard'
import { ScoreList } from './ScoreList'

export function BattlefieldPage() {
  const battlefield = useQuery(battlefieldQuery)
  const { battlefield: texts, units } = useTexts()
  const [opponent, setOpponent] = useState<string | null>(null)

  if (battlefield.isPending) return <p role="status">{texts.loading}</p>
  if (battlefield.isError) return <Notice message={texts.failed} onRetry={() => battlefield.refetch()} />

  const { disposition, matchups, secondaries } = battlefield.data
  const matchup = matchups.find((item) => item.opponent === opponent)

  if (matchups.length === 0 && secondaries.length === 0) {
    return (
      <section className="flex flex-col gap-3">
        <Link
          to="/units"
          className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright"
        >
          {units.all}
        </Link>
        <h1 className="text-3xl font-semibold leading-tight">{texts.title}</h1>
        <p className="max-w-prose text-soft">{texts.empty}</p>
      </section>
    )
  }

  return (
    <div className="flex flex-col gap-8 wrap-anywhere">
      <section className="flex flex-col gap-3">
        <Link
          to="/units"
          className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright"
        >
          {units.all}
        </Link>
        <h1 className="text-3xl font-semibold leading-tight">{texts.title}</h1>
        <p className="max-w-prose text-sm text-soft">{texts.source}</p>
        <p className="max-w-prose">{texts.territory}</p>
      </section>

      {matchups.length > 0 ? (
        <div className="flex flex-col gap-3">
          {disposition !== null ? <p className="text-lg font-semibold">{texts.plays(disposition)}</p> : null}
          <p className="max-w-prose text-soft">{texts.pick}</p>
          <div className="flex flex-wrap gap-2">
            {matchups.map(({ opponent: name }) => (
              <button
                key={name}
                type="button"
                aria-pressed={opponent === name}
                onClick={() => setOpponent(name)}
                className="min-h-11 max-w-full rounded-lg border border-line bg-panel px-3 py-2 hover:border-accent aria-pressed:border-2 aria-pressed:border-accent aria-pressed:font-semibold"
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="max-w-prose text-soft">{texts.unknown}</p>
      )}

      {matchup ? <MatchupCard key={matchup.opponent} matchup={matchup} /> : null}

      {secondaries.length > 0 ? (
        <details className="rounded-lg border border-line bg-panel p-4">
          <summary className="cursor-pointer">
            <h2 className="inline text-xl font-semibold">{texts.secondaries}</h2>
          </summary>
          <div className="mt-3 flex flex-col gap-3">
            <p className="max-w-prose">{texts.secondariesSkip}</p>
            <p className="max-w-prose text-sm text-soft">{texts.secondariesNote}</p>
            {secondaries.map((secondary) => (
              <details key={secondary.name} className="rounded-lg border border-line bg-panel p-4">
                <summary className="cursor-pointer text-lg font-semibold leading-tight">
                  {secondary.name}
                </summary>
                <div className="mt-3 flex flex-col gap-3">
                  <p>{secondary.means}</p>
                  <ScoreList scoring={secondary.scoring} />
                </div>
              </details>
            ))}
          </div>
        </details>
      ) : null}
    </div>
  )
}
