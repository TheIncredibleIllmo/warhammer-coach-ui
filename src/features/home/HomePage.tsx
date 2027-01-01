import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { lessonsQuery } from '@/api/queries'
import { buttonClass } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { ProgressBar } from '@/components/ProgressBar'
import { useTexts } from '@/i18n'
import { LessonRow } from './LessonRow'

export function HomePage() {
  const lessons = useQuery(lessonsQuery)
  const { home, lesson: texts } = useTexts()

  if (lessons.isPending) return <p role="status">{home.loading}</p>
  if (lessons.isError) return <Notice message={home.failed} onRetry={() => lessons.refetch()} />

  const done = lessons.data.filter((lesson) => lesson.done).length
  const next = lessons.data.find((lesson) => !lesson.done)
  const featured = lessons.data.find((lesson) => lesson.halfway) ?? next
  const halfway = featured?.halfway
  const label = featured
    ? halfway
      ? home.inProgress
      : done === 0
        ? home.startHere
        : home.next
    : home.allDone

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-5">
        <p className="text-soft">{label}</p>
        <h1 className="text-3xl font-semibold leading-tight">{featured?.title ?? home.doneTitle}</h1>
        <p className="text-lg">{featured?.pitch ?? home.doneText}</p>
        {featured ? (
          <>
            {halfway ? (
              <p className="text-soft">
                {halfway.atMost == null
                  ? home.halfway(halfway.step, halfway.steps)
                  : texts.stepAtMost(halfway.step, halfway.atMost)}
              </p>
            ) : null}
            <Link to="/lesson/$id" params={{ id: featured.id }} className={`${buttonClass()} self-start`}>
              {halfway ? home.goOn : home.start}
            </Link>
          </>
        ) : (
          <Link to="/practice" className={`${buttonClass()} self-start`}>
            {home.cards}
          </Link>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">{home.path}</h2>
          <p className="text-soft">{home.count(done, lessons.data.length)}</p>
        </div>
        <ProgressBar value={done} goal={lessons.data.length} label={home.progress} />
        <ol className="flex flex-col">
          {lessons.data.map((lesson, index) => (
            <LessonRow key={lesson.id} lesson={lesson} number={index + 1} next={lesson === next} />
          ))}
        </ol>
      </section>
    </div>
  )
}
