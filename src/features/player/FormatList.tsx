import type { GameFormat } from '@/api/client'

/** Match sizes. Only playable ones train today; the rest show where the road leads. */
export function FormatList({ formats }: { formats: GameFormat[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {formats.map((format) => (
        <li
          key={format.id}
          className={`rounded-lg border p-4 ${format.playable ? 'border-accent bg-panel' : 'border-dashed border-line'}`}
        >
          <p className="text-lg font-semibold">{format.name}</p>
          <p className="text-soft">
            {format.points > 0 ? `${format.points} points` : 'Boxed armies'}, {format.table}
          </p>
          <p className="mt-2 font-semibold">{format.playable ? 'Training now' : 'Coming later'}</p>
        </li>
      ))}
    </ul>
  )
}
