import type { GameFormat } from '@/api/client'

/** Match sizes. Only playable ones train today; the rest show where the road leads. */
export function FormatList({ formats }: { formats: GameFormat[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {formats.map((format) => (
        <li
          key={format.id}
          className={`rounded-xl border-2 p-4 ${format.playable ? 'border-tape bg-mat-deep' : 'border-dashed border-mat-line'}`}
        >
          <p className="font-gauge text-xl font-bold">{format.name}</p>
          <p className="text-bone-dim">
            {format.points > 0 ? `${format.points} points` : 'Boxed armies'}, {format.table}
          </p>
          <p className="mt-2 font-semibold">{format.playable ? 'Training now' : 'Coming later'}</p>
        </li>
      ))}
    </ul>
  )
}
