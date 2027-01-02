import type { Matchup } from '@/api/client'
import { AbilityExample } from '@/features/units/AbilityExample'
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

      <AbilityExample example={example} />

      {tables.length > 0 ? <h3 className="text-xl font-semibold">{texts.tables}</h3> : null}
      {tables.map((table, index) => (
        <TableCard key={table.map} table={table} number={index + 1} />
      ))}
    </section>
  )
}
