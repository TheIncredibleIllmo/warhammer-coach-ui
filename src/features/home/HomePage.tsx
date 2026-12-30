import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { formatsQuery, progressQuery } from '@/api/queries'
import { buttonClass } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { TapeMeasure } from '@/components/TapeMeasure'
import { FormatList } from './FormatList'
import { SkillRow } from './SkillRow'

export function HomePage() {
  const progress = useQuery(progressQuery)
  const formats = useQuery(formatsQuery)

  if (progress.isPending) return <p role="status">Unrolling the mat…</p>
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
    <div className="flex flex-col gap-12">
      <section className="flex flex-col gap-6 pt-4">
        <h1 className="flex flex-wrap items-baseline gap-x-4 font-gauge font-bold">
          <span className="text-8xl leading-none tabular-nums sm:text-9xl">{armyPoints}</span>
          <span className="text-3xl">of {goalPoints} points fielded</span>
        </h1>
        <TapeMeasure value={armyPoints} goal={goalPoints} label="Army points" />
        <p className="max-w-prose text-lg">
          Every rule you master adds points to your army. Field all {goalPoints} and you are ready for a full
          match.
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link to="/train" className={buttonClass()}>
            {due > 0 ? `Train, ${due} to repeat` : 'Train'}
          </Link>
          <p className="text-bone-dim">
            Streak {streak}, best {bestStreak}, {xp} XP
          </p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-gauge text-3xl font-bold">Pick a drill</h2>
        <ul className="flex flex-col gap-3">
          {skills.map((skill) => (
            <SkillRow key={skill.id} skill={skill} />
          ))}
        </ul>
      </section>

      {formats.isPending ? null : (
        <section className="flex flex-col gap-4">
          <h2 className="font-gauge text-3xl font-bold">Match size</h2>
          {formats.isError ? (
            <Notice
              message="The match sizes did not load. Check that the API is running."
              onRetry={() => formats.refetch()}
            />
          ) : (
            <FormatList formats={formats.data} />
          )}
        </section>
      )}
    </div>
  )
}
