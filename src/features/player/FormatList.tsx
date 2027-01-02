import type { GameFormat } from '@/api/client'
import { useTexts } from '@/i18n'

/** Match sizes. Only playable ones train today. */
export function FormatList({ formats }: { formats: GameFormat[] }) {
  const { settings } = useTexts()
  const playable = formats.filter((format) => format.playable)
  const hasOthers = playable.length < formats.length

  return (
    <div className="flex flex-col gap-3">
      <ul className="grid gap-3 sm:grid-cols-3">
        {playable.map((format) => (
          <li key={format.id} className="rounded-lg border border-line bg-panel p-4">
            <p className="text-lg font-semibold">{format.name}</p>
            <p className="text-soft">
              {settings.points(format.points)}, {format.table}
            </p>
            <p className="mt-2 font-semibold">{settings.now}</p>
          </li>
        ))}
      </ul>
      {hasOthers ? <p className="text-sm text-soft">{settings.moreSizes}</p> : null}
    </div>
  )
}
