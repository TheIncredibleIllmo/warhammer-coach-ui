import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { api } from '@/api/client'
import { duelQuery, progressQuery } from '@/api/queries'
import { Button } from '@/components/Button'
import { FactList } from '@/components/FactList'
import { Notice } from '@/components/Notice'
import { DiceStep } from './DiceStep'

/** The button just pressed is gone, so keyboard and screen reader users continue here. */
const takeFocus = (element: HTMLElement | null) => element?.focus()

export function DuelPage() {
  const afterRef = useRef<string | undefined>(undefined)
  const [guess, setGuess] = useState(0)
  const queryClient = useQueryClient()
  const duel = useQuery(duelQuery(() => afterRef.current))
  const roll = useMutation({
    mutationFn: ({ key, value }: { key: string; value: number }) => api.rollDuel(key, value),
    onSuccess: () => queryClient.invalidateQueries(progressQuery),
  })

  if (duel.isPending || duel.isFetching) return <p role="status">Setting up a duel…</p>
  if (duel.isError)
    return (
      <Notice
        message="The duel did not load. Check that the API is running."
        onRetry={() => duel.refetch()}
      />
    )

  const result = roll.data

  function submitRoll(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!duel.data) return
    roll.mutate({ key: duel.data.key, value: guess })
  }

  function nextDuel() {
    afterRef.current = duel.data?.key
    setGuess(0)
    roll.reset()
    void duel.refetch()
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-6 rounded-2xl bg-bone p-6 text-ink sm:p-8">
        <h1 className="font-gauge text-3xl font-bold sm:text-4xl">How many wounds get through?</h1>
        <FactList facts={duel.data.facts} />
      </section>

      <form onSubmit={submitRoll} className="flex flex-col gap-4 rounded-2xl bg-mat-deep p-6">
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="duel-guess" className="font-semibold text-bone">
            Your guess
          </label>
          <output htmlFor="duel-guess" className="font-gauge text-6xl font-bold leading-none text-bone">
            {guess}
          </output>
        </div>
        <input
          id="duel-guess"
          ref={takeFocus}
          type="range"
          min={0}
          max={duel.data.attacks}
          value={guess}
          disabled={roll.isPending || Boolean(result)}
          onChange={(event) => setGuess(Number(event.target.value))}
          className="min-h-11 w-full accent-tape"
        />
        {result ? null : (
          <div>
            <Button type="submit" disabled={roll.isPending}>
              {roll.isPending ? 'Rolling…' : 'Roll the dice'}
            </Button>
          </div>
        )}
      </form>

      {roll.isError ? (
        <Notice
          message="The dice did not roll. Try again."
          onRetry={() => roll.mutate({ key: duel.data.key, value: guess })}
        />
      ) : null}

      {result ? (
        <motion.section
          ref={takeFocus}
          tabIndex={-1}
          aria-label="Result"
          initial={{ y: 12 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex flex-col gap-4"
        >
          {result.steps.map((step) => (
            <DiceStep key={step.name} step={step} />
          ))}
          <section className="flex flex-col items-start gap-3 rounded-xl bg-mat-deep p-6">
            <p className="font-gauge text-3xl font-bold text-bone">
              {result.through} got through. The average is {result.average}.
            </p>
            <p className="font-semibold text-bone">
              {result.close
                ? `Close call! ${result.xpEarned} XP`
                : `Not close this time. ${result.xpEarned} XP`}
            </p>
            <Button onClick={nextDuel}>Next duel</Button>
          </section>
        </motion.section>
      ) : null}
    </div>
  )
}
