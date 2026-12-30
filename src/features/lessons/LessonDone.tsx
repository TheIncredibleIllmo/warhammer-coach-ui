import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import type { Lesson, LessonDone as Reward } from '@/api/client'
import { lessonsQuery } from '@/api/queries'
import { Button, buttonClass } from '@/components/Button'
import { useTexts } from '@/i18n'

type Props = { lesson: Lesson; reward: Reward; onAgain: () => void }

/** After a lesson: the next one, or cards to make this one stick. */
export function LessonDone({ lesson, reward, onAgain }: Props) {
  const { lesson: texts } = useTexts()
  const { data: lessons = [] } = useQuery(lessonsQuery)
  const here = lessons.findIndex(({ id }) => id === lesson.id)
  const open = lessons.filter(({ id, done }) => !done && id !== lesson.id)
  const next = open.find((candidate) => lessons.indexOf(candidate) > here) ?? open[0]

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{texts.done(lesson.title)}</h1>
        <p className="text-lg text-soft">
          {reward.firstTime ? texts.earned(reward.xpEarned) : texts.earnedAgain(reward.xpEarned)}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {next ? (
          <Link to="/lesson/$id" params={{ id: next.id }} className={buttonClass()}>
            {texts.next(next.title)}
          </Link>
        ) : (
          <Link to="/" className={buttonClass()}>
            {texts.all}
          </Link>
        )}
        {lesson.drill ? (
          <Link to="/train" search={{ skill: lesson.drill }} className={buttonClass('quiet')}>
            {texts.cards}
          </Link>
        ) : null}
        <Button look="quiet" onClick={onAgain}>
          {texts.again}
        </Button>
      </div>
    </section>
  )
}
