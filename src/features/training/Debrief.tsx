import { Link } from '@tanstack/react-router'
import { Button, buttonClass } from '@/components/Button'
import type { DrillState } from './drillSlice'

type Props = { outcomes: DrillState['outcomes']; onRestart: () => void }

export function Debrief({ outcomes, onRestart }: Props) {
  const missed = outcomes.filter((o) => !o.reveal.correct)
  const xp = outcomes.reduce((sum, o) => sum + o.reveal.xpEarned, 0)

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">
        {outcomes.length - missed.length} of {outcomes.length} right, {xp} XP earned
      </h1>
      {missed.length > 0 ? (
        <div className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">These come back first next time</h2>
          <ul className="flex flex-col gap-2">
            {missed.map(({ question, reveal }) => (
              <li key={question.key} className="rounded-lg border border-line bg-panel p-4">
                <p className="text-soft">{question.facts.map((f) => `${f.label}: ${f.value}`).join(', ')}</p>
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
        <Link to="/practice" className={buttonClass('quiet')}>
          All subjects
        </Link>
      </div>
    </section>
  )
}
