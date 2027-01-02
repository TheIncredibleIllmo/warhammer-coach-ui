import type { WeaponProfile } from '@/api/client'
import { useTexts } from '@/i18n'

type Props = { targets: WeaponProfile['against'] }

export function TargetGuide({ targets }: Props) {
  const { units: texts } = useTexts()

  return (
    <details className="rounded-lg border border-line bg-panel px-4">
      <summary className="font-semibold">{texts.targets}</summary>
      <ul className="flex flex-col gap-2">
        {targets.map(({ target, facts }) => (
          <li key={target}>
            <strong>{target}</strong>
            <p className="text-sm text-soft">{facts}</p>
          </li>
        ))}
      </ul>
      <p className="mt-3 pb-4 text-sm text-soft">{texts.usually}</p>
    </details>
  )
}
