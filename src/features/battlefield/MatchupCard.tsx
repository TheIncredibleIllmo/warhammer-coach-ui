import type { Matchup } from '@/api/client'
import { DistanceLine } from '@/components/DistanceLine'
import { ExampleBars } from '@/components/ExampleBars'
import { ExampleDice } from '@/components/ExampleDice'
import { useTexts } from '@/i18n'
import { ScoreList } from './ScoreList'
import { TableCard } from './TableCard'

type Props = { matchup: Matchup }

export function MatchupCard({ matchup }: Props) {
  const { battlefield: texts } = useTexts()
  const { mission, scoring, example, tables } = matchup

  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-soft">{texts.mission}</p>
        <h2 className="text-2xl font-semibold leading-tight">{mission}</h2>
      </header>
      <h3 className="text-xl font-semibold">{texts.scoring}</h3>
      <ScoreList scoring={scoring} />

      {example ? (
        <div className="flex flex-col gap-3 rounded-lg border border-line bg-raised p-3">
          <p className="text-xs font-semibold text-soft">{texts.example}</p>
          <p className="text-sm">{example.text}</p>
          {example.dice ? <ExampleDice dice={example.dice} /> : null}
          {example.bars ? <ExampleBars bars={example.bars} /> : null}
          {example.distance ? <DistanceLine {...example.distance} /> : null}
        </div>
      ) : null}

      {tables.length > 0 ? <h3 className="text-xl font-semibold">{texts.tables}</h3> : null}
      {tables.map((table, index) => (
        <TableCard key={table.map} table={table} number={index + 1} />
      ))}
    </section>
  )
}
