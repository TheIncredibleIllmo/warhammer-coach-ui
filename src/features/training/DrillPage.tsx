import { useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect } from 'react'
import { progressQuery } from '@/api/queries'
import { useAppDispatch, useAppSelector } from '@/app/createApp'
import { usePreferences } from '@/app/preferences'
import { Button } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { Debrief } from './Debrief'
import { answerCard, nextCard, startDrill } from './drillSlice'
import { QuestionCard } from './QuestionCard'

const AUTO_ADVANCE_MS = 1200

export function DrillPage({ skill }: { skill?: string }) {
  const { status, questions, index, outcomes, answerFailed } = useAppSelector((state) => state.drill)
  const { autoAdvance, toggleAutoAdvance } = usePreferences()
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()

  const question = questions[index]
  const reveal = status === 'revealed' ? outcomes.at(-1)?.reveal : undefined

  const start = useCallback(() => void dispatch(startDrill(skill)), [dispatch, skill])
  const pick = useCallback(
    (choice: string) => {
      if (question && status === 'asking') dispatch(answerCard({ cardKey: question.key, choice }))
    },
    [dispatch, question, status],
  )

  useEffect(start, [start])

  // Answers change the army, so the home screen must not show old points.
  useEffect(() => {
    if (outcomes.length > 0) queryClient.invalidateQueries(progressQuery)
  }, [outcomes.length, queryClient])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const option = question?.options[Number(event.key) - 1]
      if (option) pick(option)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [question, pick])

  useEffect(() => {
    if (!autoAdvance || !reveal?.correct) return
    const timer = setTimeout(() => dispatch(nextCard()), AUTO_ADVANCE_MS)
    return () => clearTimeout(timer)
  }, [autoAdvance, reveal, dispatch])

  if (status === 'loading') return <p role="status">Shuffling the cards…</p>
  if (status === 'failed')
    return <Notice message="The cards did not load. Check that the API is running." onRetry={start} />
  if (status === 'finished' || !question) return <Debrief outcomes={outcomes} onRestart={start} />

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-bone-dim">
        <p className="font-gauge text-xl">
          Card {index + 1} of {questions.length}
        </p>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={autoAdvance}
            onChange={toggleAutoAdvance}
            className="size-5 accent-tape"
          />
          Skip ahead when I am right
        </label>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.key}
          initial={{ opacity: 0, x: 60, rotate: 1.5 }}
          animate={{ opacity: 1, x: 0, rotate: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.2 }}
        >
          <QuestionCard question={question} result={reveal} busy={status === 'checking'} onPick={pick} />
        </motion.div>
      </AnimatePresence>

      {answerFailed ? <Notice message="That answer was not saved. Pick it again." /> : null}

      <div aria-live="polite">
        {reveal ? (
          <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-mat-deep p-6">
            <div className="flex-1 basis-72">
              <p className="font-gauge text-2xl font-bold">
                {reveal.correct ? `Right. Streak ${reveal.streak}` : `Not this time. It is ${reveal.answer}`}
              </p>
              <p className="text-lg">{reveal.why}</p>
              <p className="text-bone-dim">Rulebook section {reveal.rule}</p>
            </div>
            <Button autoFocus onClick={() => dispatch(nextCard())}>
              {index + 1 < questions.length ? 'Next card' : 'See results'}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
