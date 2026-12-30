import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { progressQuery } from '@/api/queries'
import { buttonClass } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { ProgressBar } from '@/components/ProgressBar'
import { useTexts } from '@/i18n'
import { SkillRow } from './SkillRow'

export function PracticePage() {
  const progress = useQuery(progressQuery)
  const { app, practice } = useTexts()

  if (progress.isPending) return <p role="status">{practice.loading}</p>
  if (progress.isError) return <Notice message={practice.failed} onRetry={() => progress.refetch()} />

  const { armyPoints, goalPoints, streak, bestStreak, xp, skills } = progress.data
  const due = skills.reduce((sum, skill) => sum + skill.due, 0)

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold leading-tight">{app.practice}</h1>
        <p className="max-w-prose text-lg">{practice.intro}</p>
        <p className="mt-2 text-soft">
          <strong className="font-gauge text-2xl text-bright">{armyPoints}</strong>{' '}
          {practice.goal(goalPoints)}
        </p>
        <ProgressBar value={armyPoints} goal={goalPoints} label={practice.points} />
        <p className="text-soft">{practice.streak(streak, bestStreak, xp)}</p>
        <Link to="/train" className={`${buttonClass()} self-start`}>
          {due > 0 ? practice.mixedDue(due) : practice.mixed}
        </Link>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">{practice.subjects}</h2>
        <ul className="flex flex-col">
          {skills.map((skill) => (
            <SkillRow key={skill.id} skill={skill} />
          ))}
        </ul>
      </section>
    </div>
  )
}
