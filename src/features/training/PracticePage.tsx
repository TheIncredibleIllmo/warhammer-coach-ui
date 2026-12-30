import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { progressQuery } from '@/api/queries'
import { buttonClass } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { ProgressBar } from '@/components/ProgressBar'
import { SkillRow } from './SkillRow'

export function PracticePage() {
  const progress = useQuery(progressQuery)

  if (progress.isPending) return <p role="status">Counting your points…</p>
  if (progress.isError)
    return (
      <Notice
        message="Your progress did not load. Check that the API is running."
        onRetry={() => progress.refetch()}
      />
    )

  const { armyPoints, goalPoints, streak, bestStreak, xp, skills } = progress.data
  const due = skills.reduce((sum, skill) => sum + skill.due, 0)

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold leading-tight">Practice</h1>
        <p className="max-w-prose text-lg">
          Short cards make a rule stick. The ones you miss come back sooner, and every rule you master adds
          points to your army.
        </p>
        <p className="mt-2 text-soft">
          <strong className="font-gauge text-2xl text-bright">{armyPoints}</strong> of {goalPoints} points
        </p>
        <ProgressBar value={armyPoints} goal={goalPoints} label="Army points" />
        <p className="text-soft">
          Streak {streak}, best {bestStreak}, {xp} XP
        </p>
        <Link to="/train" className={`${buttonClass()} self-start`}>
          {due > 0 ? `Mixed cards, ${due} to repeat` : 'Mixed cards'}
        </Link>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Or pick one subject</h2>
        <ul className="flex flex-col">
          {skills.map((skill) => (
            <SkillRow key={skill.id} skill={skill} />
          ))}
        </ul>
      </section>
    </div>
  )
}
