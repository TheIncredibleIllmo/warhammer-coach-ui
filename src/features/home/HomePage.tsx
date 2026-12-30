import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { lessonsQuery } from '@/api/queries'
import { buttonClass } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { ProgressBar } from '@/components/ProgressBar'
import { LessonRow } from './LessonRow'

export function HomePage() {
  const lessons = useQuery(lessonsQuery)

  if (lessons.isPending) return <p role="status">Opening your lessons…</p>
  if (lessons.isError)
    return (
      <Notice
        message="Your lessons did not load. Check that the API is running."
        onRetry={() => lessons.refetch()}
      />
    )

  const done = lessons.data.filter((lesson) => lesson.done).length
  const next = lessons.data.find((lesson) => !lesson.done)

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-panel p-5">
        <p className="text-soft">
          {next ? (done === 0 ? 'Start here' : 'Your next lesson') : 'All lessons done'}
        </p>
        <h1 className="text-3xl font-semibold leading-tight">
          {next?.title ?? 'You know how a match works'}
        </h1>
        <p className="text-lg">
          {next?.pitch ?? 'Keep it fresh with cards, or play any lesson again with other units.'}
        </p>
        {next ? (
          <Link to="/lesson/$id" params={{ id: next.id }} className={`${buttonClass()} self-start`}>
            Start lesson
          </Link>
        ) : (
          <Link to="/practice" className={`${buttonClass()} self-start`}>
            Practise with cards
          </Link>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">Your path to the first match</h2>
          <p className="text-soft">
            {done} of {lessons.data.length}
          </p>
        </div>
        <ProgressBar value={done} goal={lessons.data.length} label="Lessons done" />
        <ol className="flex flex-col">
          {lessons.data.map((lesson, index) => (
            <LessonRow key={lesson.id} lesson={lesson} number={index + 1} next={lesson === next} />
          ))}
        </ol>
      </section>
    </div>
  )
}
