import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import type { Lesson, LessonDone as Reward } from '@/api/client'
import { lessonsQuery } from '@/api/queries'
import { Button, buttonClass } from '@/components/Button'

type Props = { lesson: Lesson; reward: Reward; onAgain: () => void }

/** After a lesson: the next one, or cards to make this one stick. */
export function LessonDone({ lesson, reward, onAgain }: Props) {
  const { data: lessons = [] } = useQuery(lessonsQuery)
  const here = lessons.findIndex(({ id }) => id === lesson.id)
  const open = lessons.filter(({ id, done }) => !done && id !== lesson.id)
  const next = open.find((candidate) => lessons.indexOf(candidate) > here) ?? open[0]

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Lesson done: {lesson.title}</h1>
        <p className="text-lg text-soft">
          {reward.xpEarned} XP earned{reward.firstTime ? '' : ' for repeating it'}.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {next ? (
          <Link to="/lesson/$id" params={{ id: next.id }} className={buttonClass()}>
            Next: {next.title}
          </Link>
        ) : (
          <Link to="/" className={buttonClass()}>
            All lessons
          </Link>
        )}
        {lesson.drill ? (
          <Link to="/train" search={{ skill: lesson.drill }} className={buttonClass('quiet')}>
            Practise this with cards
          </Link>
        ) : null}
        <Button look="quiet" onClick={onAgain}>
          Play it again
        </Button>
      </div>
    </section>
  )
}
