import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { type Attack, api } from '@/api/client'
import { lessonQuery, lessonsQuery, progressQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { AttackPicker } from './AttackPicker'
import { LessonDone } from './LessonDone'
import { LessonPlayer } from './LessonPlayer'

export function LessonPage({ id, attack }: { id: string; attack: Attack }) {
  const lesson = useQuery(lessonQuery(id, attack))
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const finish = useMutation({
    mutationFn: () => api.finishLesson(id),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries(lessonsQuery),
        queryClient.invalidateQueries(progressQuery),
      ]),
  })

  if (lesson.isFetching) return <p role="status">Setting up the table…</p>
  if (!lesson.data)
    return (
      <Notice
        message="This lesson did not load. Check that the API is running."
        onRetry={() => lesson.refetch()}
      />
    )

  const { choice } = lesson.data
  const picker = choice ? (
    <AttackPicker
      choice={choice}
      onStart={(search) => navigate({ to: '/lesson/$id', params: { id }, search })}
    />
  ) : null

  if (finish.data)
    return (
      <>
        <LessonDone
          lesson={lesson.data}
          reward={finish.data}
          onAgain={() => {
            finish.reset()
            lesson.refetch()
          }}
        />
        <div className="mt-6">{picker}</div>
      </>
    )

  return (
    <div className="flex flex-col gap-5">
      <LessonPlayer lesson={lesson.data} saving={finish.isPending} onFinish={finish.mutate} />
      {finish.isError ? <Notice message="Your lesson was not saved. Press Finish lesson again." /> : null}
      {picker}
      <Link to="/" className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright">
        All lessons
      </Link>
    </div>
  )
}
