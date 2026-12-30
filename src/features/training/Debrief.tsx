import { Link } from '@tanstack/react-router'
import { Button, buttonClass } from '@/components/Button'
import type { DrillState } from './drillSlice'

type Props = { outcomes: DrillState['outcomes']; onRestart: () => void }

export function Debrief({ outcomes, onRestart }: Props) {
  const missed = outcomes.filter((o) => !o.reveal.correct)
  const xp = outcomes.reduce((sum, o) => sum + o.reveal.xpEarned, 0)

  return (
    <section className="flex flex-col gap-8">
      <h1 className="flex flex-wrap items-baseline gap-x-4 font-gauge font-bold">
        <span className="text-8xl leading-none tabular-nums">
          {outcomes.length - missed.length}/{outcomes.length}
        </span>
        <span className="text-3xl">right, {xp} XP earned</span>
      </h1>
      {missed.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h2 className="font-gauge text-2xl font-bold">These come back first next time</h2>
          <ul className="flex flex-col gap-3">
            {missed.map(({ question, reveal }) => (
              <li
                key={question.key}
                className="rounded-xl border-2 border-dashed border-miss bg-mat-deep p-4"
              >
                <p className="font-semibold">
                  {question.facts.map((f) => `${f.label}: ${f.value}`).join(', ')}
                </p>
                <p>{reveal.why}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-lg">A clean sweep. The cards will wait longer before they return.</p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button onClick={onRestart}>Train again</Button>
        <Link to="/" className={buttonClass('quiet')}>
          See my army
        </Link>
      </div>
    </section>
  )
}
