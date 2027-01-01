import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { opponentsQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'

export function EnemiesPage() {
  const opponents = useQuery(opponentsQuery)
  const { enemies: texts } = useTexts()

  if (opponents.isPending) return <p role="status">{texts.loading}</p>
  if (opponents.isError) return <Notice message={texts.failed} onRetry={() => opponents.refetch()} />

  return (
    <div className="flex flex-col gap-6 wrap-anywhere">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold leading-tight">{texts.title}</h1>
        <p className="max-w-prose text-lg">{texts.intro}</p>
      </section>

      <ul className="flex flex-col gap-2">
        {opponents.data.map((army) => (
          <li key={army.id}>
            <Link
              to="/enemies/$id"
              params={{ id: army.id }}
              className="flex min-h-14 flex-col gap-1 rounded-lg border border-line bg-panel p-4 hover:border-accent"
            >
              <span className="text-lg font-semibold leading-tight">{army.name}</span>
              <span className="text-bright">{army.plays}</span>
              <span className="text-sm text-soft">{texts.size(army.units.length)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
