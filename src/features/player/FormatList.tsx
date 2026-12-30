import type { GameFormat } from '@/api/client'
import { useTexts } from '@/i18n'

/** Match sizes. Only playable ones train today; the rest show where the road leads. */
export function FormatList({ formats }: { formats: GameFormat[] }) {
  const { settings } = useTexts()

  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {formats.map((format) => (
        <li
          key={format.id}
          className={`rounded-lg border p-4 ${format.playable ? 'border-accent bg-panel' : 'border-dashed border-line'}`}
        >
          <p className="text-lg font-semibold">{format.name}</p>
          <p className="text-soft">
            {settings.points(format.points)}, {format.table}
          </p>
          <p className="mt-2 font-semibold">{format.playable ? settings.now : settings.later}</p>
        </li>
      ))}
    </ul>
  )
}
