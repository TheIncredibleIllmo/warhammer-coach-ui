import { Link } from '@tanstack/react-router'
import type { LessonSummary } from '@/api/client'
import { useTexts } from '@/i18n'

type Props = { lesson: LessonSummary; number: number; next: boolean }

export function LessonRow({ lesson, number, next }: Props) {
  const { home, lesson: texts } = useTexts()
  const { halfway } = lesson
  const status = halfway
    ? halfway.atMost == null
      ? home.halfway(halfway.step, halfway.steps)
      : texts.stepAtMost(halfway.step, halfway.atMost)
    : lesson.done
      ? home.rowDone
      : next
        ? home.rowNext
        : ''

  return (
    <li className="border-b border-line">
      <Link
        to="/lesson/$id"
        params={{ id: lesson.id }}
        className="grid grid-cols-[2rem_1fr_auto] items-center gap-x-3 rounded py-3 hover:bg-panel"
      >
        <span
          aria-hidden="true"
          className={`row-span-2 grid size-8 place-items-center rounded-full border font-semibold ${next ? 'border-accent text-accent' : 'border-line text-soft'}`}
        >
          {lesson.done ? '✓' : number}
        </span>
        <span className="text-lg font-semibold leading-tight">{lesson.title}</span>
        <span className="text-sm text-soft">{status}</span>
        <span className="col-span-2 text-soft">{lesson.pitch}</span>
      </Link>
    </li>
  )
}
