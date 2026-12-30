import type { StratagemAdvice } from '@/api/client'
import { CoachTip } from '@/components/CoachTip'
import { RuleRef } from '@/components/RuleRef'

/** One stratagem: what it does at a glance, and when to use it once it is open. */
export function StratagemItem({ advice }: { advice: StratagemAdvice }) {
  const { stratagem, usable, units } = advice

  return (
    <li>
      <details className="group rounded-lg border border-line bg-panel">
        <summary className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 p-4 marker:content-none">
          <span className="text-lg font-semibold leading-tight">{stratagem.name}</span>
          <span className="font-semibold text-accent">{stratagem.cost} CP</span>
          <span className="col-span-2 text-soft">
            {stratagem.turn}, {stratagem.phase === 'Any' ? 'any' : stratagem.phase} phase
          </span>
          <span className="col-span-2">{stratagem.does}</span>
          <span className="col-span-2 text-sm text-soft underline underline-offset-4 group-open:hidden">
            When to use it
          </span>
        </summary>
        <div className="flex flex-col gap-3 border-t border-line p-4">
          <p>
            <span className="font-semibold">Good moment: </span>
            {stratagem.moment}.
          </p>
          <p>
            <span className="font-semibold">In your army: </span>
            {usable ? (units.length > 0 ? units.join(', ') : 'every unit') : 'no unit can use it'}.
          </p>
          <CoachTip tip={stratagem.tip} />
          <RuleRef rule={stratagem.rule} />
        </div>
      </details>
    </li>
  )
}
