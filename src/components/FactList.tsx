import type { Fact } from '@/api/client'
import { Figure } from './Figure'

/** The numbers on a question card, grouped by the weapon or unit they belong to. */
export function FactList({ facts }: { facts: Fact[] }) {
  const groups = [...Map.groupBy(facts, (fact) => fact.of ?? '')]

  return (
    <div className="flex flex-wrap items-end gap-x-10 gap-y-5">
      {groups.map(([owner, own]) => (
        <div key={owner} className="flex flex-col gap-2">
          {owner ? (
            <p className="flex items-center gap-2 text-soft">
              {own[0]?.kind ? <Figure kind={own[0].kind} className="h-6 fill-soft" /> : null}
              {owner}
            </p>
          ) : null}
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            {own.map((fact) => (
              <div key={fact.label} className="flex flex-col">
                <dt className="text-soft">{fact.label}</dt>
                <dd
                  className={
                    fact.value.length > 4 ? 'text-lg font-semibold' : 'font-gauge text-4xl font-bold'
                  }
                >
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
