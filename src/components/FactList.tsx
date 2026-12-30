import type { Fact } from '@/api/client'

/** The numbers printed on a question card. Short values are set large, sentences are not. */
export function FactList({ facts }: { facts: Fact[] }) {
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-4">
      {facts.map((fact) => (
        <div key={fact.label} className="flex flex-col">
          <dt className="font-semibold text-ink-dim">{fact.label}</dt>
          <dd
            className={`font-gauge font-bold leading-none ${fact.value.length > 4 ? 'text-3xl' : 'text-7xl'}`}
          >
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
