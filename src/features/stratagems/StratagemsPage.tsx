import { useQuery } from '@tanstack/react-query'
import type { StratagemAdvice } from '@/api/client'
import { stratagemsQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'
import { StratagemItem } from './StratagemItem'

const core = 'Core'

/** The coach's order for the ones every army has, then one group for each detachment. */
function groups(all: StratagemAdvice[], levels: string[]) {
  return Map.groupBy(all, ({ stratagem: { source, level } }) =>
    !source || source === core ? (levels[level - 1] ?? levels.at(-1)) : source,
  )
}

export function StratagemsPage() {
  const stratagems = useQuery(stratagemsQuery)
  const { app, stratagems: texts } = useTexts()

  if (stratagems.isPending) return <p role="status">{texts.loading}</p>
  if (stratagems.isError) return <Notice message={texts.failed} onRetry={() => stratagems.refetch()} />

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold leading-tight">{app.stratagems}</h1>
        <p className="max-w-prose text-lg">{texts.intro}</p>
      </section>
      {[...groups(stratagems.data, texts.levels)].map(([title, items]) => (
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
