import type { Score } from '@/api/client'
import { useTexts } from '@/i18n'

type Props = { scoring: Score[] }

export function ScoreList({ scoring }: Props) {
  const { battlefield: texts } = useTexts()

  return (
    <ul className="list-disc space-y-2 pl-5">
      {scoring.map(({ when, what, points }) => (
        <li key={`${when}-${what}`}>
          <p className="font-semibold">{when}</p>
          <p>{what}</p>
          <p className="text-sm font-semibold text-soft">{texts.points(points)}</p>
        </li>
      ))}
    </ul>
  )
}
