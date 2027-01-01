import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import axios from 'axios'
import { opponentQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'
import { EnemyCard } from './EnemyCard'

export function EnemyPage({ id }: { id: string }) {
  const opponent = useQuery(opponentQuery(id))
  const { enemies: texts } = useTexts()

  if (opponent.isPending) return <p role="status">{texts.loading}</p>
  if (opponent.isError) {
    // An unknown army is not an outage, so it does not offer to try again.
    const missing = axios.isAxiosError(opponent.error) && opponent.error.response?.status === 404
    if (!missing) return <Notice message={texts.failed} onRetry={() => opponent.refetch()} />
    return (
      <div className="flex flex-col gap-3">
        <Notice message={texts.missing} />
        <Link
          to="/enemies"
          className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright"
        >
          {texts.all}
        </Link>
      </div>
    )
  }

  const data = opponent.data

  return (
    <div className="flex flex-col gap-6 wrap-anywhere">
      <section className="flex flex-col gap-3">
        <Link
          to="/enemies"
          className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright"
        >
          {texts.all}
        </Link>
        <h1 className="text-3xl font-semibold leading-tight">{data.name}</h1>
        <p className="max-w-prose text-lg">{data.plays}</p>
        <p className="max-w-prose text-sm text-soft">{data.isReal ? texts.source : texts.invented}</p>
        <p className="max-w-prose text-sm text-soft">{texts.average}</p>
      </section>

      <div className="flex flex-col gap-4">
        {data.units.map((enemy) => (
          <EnemyCard key={enemy.id} enemy={enemy} />
        ))}
      </div>
    </div>
  )
}
