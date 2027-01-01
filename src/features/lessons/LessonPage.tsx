import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { type Attack, api, isMissing, type Place } from '@/api/client'
import { lessonQuery, lessonsQuery, progressQuery } from '@/api/queries'
import { Button } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'
import { AttackPicker } from './AttackPicker'
import { LessonDone } from './LessonDone'
import { LessonPlayer } from './LessonPlayer'

export function LessonPage({ id, attack }: { id: string; attack: Attack }) {
  const lesson = useQuery(lessonQuery(id, attack))
  const { lesson: texts } = useTexts()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [placeLost, setPlaceLost] = useState(false)
  const [resetFailed, setResetFailed] = useState(false)
  const savePlace = useMutation({
    scope: { id: 'lesson' },
    mutationFn: (place: Place) => {
      const choice = lesson.data?.choice
      const chosen: Attack = choice ? { unit: choice.unit, weapon: choice.weapon, target: choice.target } : {}
      return api.savePlace({ id, attack: chosen, place })
    },
    onSuccess: () => {
      setPlaceLost(false)
      return queryClient.invalidateQueries(lessonsQuery)
    },
    onError: () => setPlaceLost(true),
  })
  const finish = useMutation({
    scope: { id: 'lesson' },
    mutationFn: () => api.finishLesson(id),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries(lessonsQuery),
        queryClient.invalidateQueries(progressQuery),
      ]),
  })
  const startOver = useMutation({
    scope: { id: 'lesson' },
    mutationFn: () => api.forgetPlace(id),
    onSuccess: () => {
      setPlaceLost(false)
      setResetFailed(false)
      return lesson.refetch()
    },
    onError: () => setResetFailed(true),
  })

  if (lesson.isFetching) return <p role="status">{texts.loading}</p>
  if (lesson.isError && isMissing(lesson.error)) {
    return (
      <div className="flex flex-col gap-3">
        <Notice message={texts.missing} />
        <Link to="/" className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright">
          {texts.all}
        </Link>
      </div>
    )
  }
  if (!lesson.data) return <Notice message={texts.failed} onRetry={() => lesson.refetch()} />

  const { choice } = lesson.data
  // The player moves on by itself, so the last place it reported counts, unless a newer lesson came in.
  const moved = savePlace.submittedAt >= lesson.dataUpdatedAt ? savePlace.variables : undefined
  const place = moved ?? lesson.data.place
  const hasStarted = place.step > 0 || place.picks.some((pick) => pick >= 0) || place.rolled.length > 0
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
      {/* A fast answer can skip the loading text, so every load gets a new player. */}
      {/* While the lesson is being reset or finished, any click would save the old place again. */}
      <div inert={startOver.isPending || finish.isPending}>
        <LessonPlayer
          key={lesson.dataUpdatedAt}
          lesson={lesson.data}
          saving={finish.isPending}
          onMove={savePlace.mutate}
          onFinish={finish.mutate}
        />
      </div>
      {placeLost ? <Notice message={texts.placeNotSaved} /> : null}
      {finish.isError ? <Notice message={texts.notSaved} /> : null}
      {resetFailed ? <Notice message={texts.resetFailed} /> : null}
      {hasStarted ? (
        <Button
          look="quiet"
          className="self-start"
          disabled={startOver.isPending}
          onClick={() => startOver.mutate()}
        >
          {texts.startOver}
        </Button>
      ) : null}
      {picker}
      <Link to="/" className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright">
        {texts.all}
      </Link>
    </div>
  )
}
