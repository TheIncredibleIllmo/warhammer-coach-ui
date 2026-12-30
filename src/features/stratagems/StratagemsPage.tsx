import { useQuery } from '@tanstack/react-query'
import type { StratagemAdvice } from '@/api/client'
import { stratagemsQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { StratagemItem } from './StratagemItem'

const core = 'Core'
const levels = ['Start with these', 'Learn these next', 'For later']

/** The coach's order for the ones every army has, then one group for each detachment. */
function groups(all: StratagemAdvice[]) {
  return Map.groupBy(all, ({ stratagem: { source, level } }) =>
    !source || source === core ? (levels[level - 1] ?? 'For later') : source,
  )
}

export function StratagemsPage() {
  const stratagems = useQuery(stratagemsQuery)

  if (stratagems.isPending) return <p role="status">Sorting the tricks…</p>
  if (stratagems.isError)
    return (
      <Notice
        message="The stratagems did not load. Check that the API is running."
        onRetry={() => stratagems.refetch()}
      />
    )

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold leading-tight">Stratagems</h1>
        <p className="max-w-prose text-lg">
          Special tricks you pay for with Command Points (CP). Three are enough for your first matches. Open
          one to see when to use it.
        </p>
      </section>
      {[...groups(stratagems.data)].map(([title, items]) => (
        <section key={title} className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">{title}</h2>
          <ul className="flex flex-col gap-2">
            {items.map((advice) => (
              <StratagemItem key={advice.stratagem.id} advice={advice} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
