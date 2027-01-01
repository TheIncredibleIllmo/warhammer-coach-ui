import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import axios from 'axios'
import { useState } from 'react'
import { api, type Problem } from '@/api/client'
import { armyListQuery, armyQuery, lessonsQuery, planQuery, stratagemsQuery, swapsQuery } from '@/api/queries'
import { Button } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'
import { ListForm } from './ListForm'
import { SwapIdeas } from './SwapIdeas'

/** Why the API refused the text. Nothing for any other failure, such as no connection. */
function refusal(error: unknown): string | undefined {
  if (!axios.isAxiosError<Problem>(error) || error.response?.status !== 400) return undefined
  const { errors, title } = error.response.data
  return Object.values(errors ?? {})[0]?.[0] ?? title ?? undefined
}

export function ListPage() {
  const armyList = useQuery(armyListQuery)
  const swaps = useQuery(swapsQuery)
  const { list: texts } = useTexts()
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState<string>()
  const [confirming, setConfirming] = useState(false)

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries(swapsQuery),
      queryClient.invalidateQueries(armyListQuery),
      queryClient.invalidateQueries(armyQuery),
      queryClient.invalidateQueries({ queryKey: ['unit'] }),
      queryClient.invalidateQueries(lessonsQuery),
      queryClient.invalidateQueries(planQuery),
      queryClient.invalidateQueries(stratagemsQuery),
    ])

  const save = useMutation({
    mutationFn: api.saveArmyList,
    onSuccess: async (data) => {
      setServerError(undefined)
      queryClient.setQueryData(armyListQuery.queryKey, data)
      await refresh()
    },
  })

  const forget = useMutation({
    mutationFn: api.forgetArmyList,
    onSuccess: async () => {
      setConfirming(false)
      setServerError(undefined)
      await refresh()
    },
  })

  const handleSave = async (text: string) => {
    setServerError(undefined)
    try {
      await save.mutateAsync(text)
      return true
    } catch (error) {
      setServerError(refusal(error))
      return false
    }
  }

  if (armyList.isPending) return <p role="status">{texts.loading}</p>
  if (armyList.isError) return <Notice message={texts.failed} onRetry={() => armyList.refetch()} />

  const current = armyList.data
  const seen = new Map<string, number>()
  const unitRows = current.units.map((unit) => {
    const base = unit.id ?? `${unit.name}-${unit.points ?? ''}`
    const count = (seen.get(base) ?? 0) + 1
    seen.set(base, count)
    return { unit, key: count === 1 ? base : `${base}-${count}` }
  })
  const pointsText =
    current.points != null && current.limit != null
      ? texts.pointsOf(current.points, current.limit)
      : current.points != null
        ? texts.points(current.points)
        : null

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold leading-tight">{texts.title}</h1>
        <p className="max-w-prose text-lg">{texts.intro}</p>
      </section>

      <section className="flex flex-col gap-2 rounded-lg border border-line bg-panel p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">{current.name}</h2>
          <span className="text-sm text-soft">{texts.source[current.source]}</span>
        </div>
        {pointsText ? <p className="font-gauge text-lg tracking-wide text-bright">{pointsText}</p> : null}
        {current.detachments ? <p className="text-soft">{current.detachments}</p> : null}
        {!current.inUse ? (
          <p role="status" className="mt-2 rounded-lg border border-line bg-raised p-3 text-bright">
            {texts.notInUse}
          </p>
        ) : null}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">{texts.units}</h2>
        <ul className="flex flex-col gap-2">
          {unitRows.map(({ unit, key }) => (
            <li key={key}>
              {unit.id ? (
                <Link
                  to="/units/$id"
                  params={{ id: unit.id }}
                  className="flex min-h-12 items-center justify-between gap-4 rounded-lg border border-line bg-panel px-4 py-3 hover:border-accent"
                >
                  <span className="font-semibold">{unit.name}</span>
                  {unit.points != null ? (
                    <span className="font-gauge text-lg text-soft">{texts.points(unit.points)}</span>
                  ) : null}
                </Link>
              ) : (
                <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-line bg-panel px-4 py-3">
                  <span className="font-semibold">{unit.name}</span>
                  <div className="flex items-center gap-3 text-sm text-soft">
                    <span>{texts.noDatasheet}</span>
                    {unit.points != null ? (
                      <span className="font-gauge text-lg">{texts.points(unit.points)}</span>
                    ) : null}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {swaps.isError ? <Notice message={texts.ideas.failed} onRetry={() => swaps.refetch()} /> : null}
      {swaps.isSuccess ? <SwapIdeas ideas={swaps.data} /> : null}

      <section className="flex flex-col gap-3">
        <ListForm onSave={handleSave} serverError={serverError} />
        {save.isError && !serverError ? <Notice message={texts.notSaved} /> : null}
      </section>

      {current.source === 'Saved' ? (
        <section className="flex flex-col gap-3">
          {!confirming ? (
            <Button look="quiet" className="self-start" onClick={() => setConfirming(true)}>
              {texts.stop}
            </Button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-semibold">{texts.confirmStop}</p>
              <Button look="quiet" disabled={forget.isPending} onClick={() => forget.mutate()}>
                {texts.yes}
              </Button>
              <Button look="quiet" disabled={forget.isPending} onClick={() => setConfirming(false)}>
                {texts.no}
              </Button>
            </div>
          )}
          {forget.isError ? <Notice message={texts.stopFailed} /> : null}
        </section>
      ) : null}
    </div>
  )
}
