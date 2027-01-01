import { useId, useState } from 'react'
import { type BattleTable, mapUrl } from '@/api/client'
import { useTexts } from '@/i18n'

type Props = { table: BattleTable; number: number }

export function TableCard({ table, number }: Props) {
  const { battlefield: texts } = useTexts()
  const headingId = useId()
  const [mapFailed, setMapFailed] = useState(false)
  const { deployment, map, homeDistance, reach } = table

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-lg border border-line bg-panel p-4"
    >
      <h4 id={headingId} className="text-lg font-semibold leading-tight">
        {texts.table(number, deployment)}
      </h4>
      {mapFailed ? (
        <p className="text-sm text-soft">{texts.noMap}</p>
      ) : (
        <img
          src={mapUrl(map)}
          alt={texts.map(deployment)}
          loading="lazy"
          className="w-full max-w-lg"
          onError={() => setMapFailed(true)}
        />
      )}

      {homeDistance !== null ? (
        <>
          <p>{texts.far(homeDistance)}</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {reach.map(({ unit, move, moves }) => (
              <li key={unit}>
                <span className="font-semibold">{unit}</span> · {texts.speed(move)} · {texts.moves(moves)}
              </li>
            ))}
          </ul>
          <p className="text-sm text-soft">{texts.straight}</p>
        </>
      ) : null}
    </section>
  )
}
