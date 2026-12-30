import { useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect } from 'react'
import { progressQuery } from '@/api/queries'
import { useAppDispatch, useAppSelector } from '@/app/createApp'
import { usePreferences } from '@/app/preferences'
import { Button } from '@/components/Button'
import { Notice } from '@/components/Notice'
import { RuleRef } from '@/components/RuleRef'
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
      if (question) dispatch(answerCard({ cardKey: question.key, choice }))
    },
    [dispatch, question],
  )

  useEffect(start, [start])

  // Answers change the army, so the practice page must not show old points.
  useEffect(() => {
    if (outcomes.length > 0) queryClient.invalidateQueries(progressQuery)
  }, [outcomes.length, queryClient])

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
      <div className="flex flex-wrap items-center justify-between gap-3 text-soft">
        <p>
          Card {index + 1} of {questions.length}
        </p>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={autoAdvance}
            onChange={toggleAutoAdvance}
            className="size-5 accent-accent"
          />
          Skip ahead when I am right
        </label>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.key}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.2 }}
        >
          <QuestionCard question={question} result={reveal} busy={status === 'checking'} onPick={pick} />
        </motion.div>
      </AnimatePresence>

      {reveal ? null : (
        <details key={`help-${question.key}`} className="rounded-lg border border-line p-3">
          <summary className="font-semibold">Help me</summary>
          <p className="mt-2">{question.help}</p>
          <Link
            to="/lesson/$id"
            params={{ id: question.lesson }}
            className="mt-2 inline-block py-2 text-accent underline underline-offset-4"
          >
            Open the lesson
          </Link>
        </details>
      )}

      {answerFailed ? <Notice message="That answer was not saved. Pick it again." /> : null}

      <div aria-live="polite">
        {reveal ? (
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-line bg-panel p-5">
            <div className="flex flex-1 basis-72 flex-col gap-1">
              <p className={`text-lg font-semibold ${reveal.correct ? 'text-hit' : 'text-miss'}`}>
                {reveal.correct ? `Right. Streak ${reveal.streak}` : `Not this time. It is ${reveal.answer}`}
              </p>
              <p className="text-lg">{reveal.why}</p>
              <RuleRef rule={reveal.rule} />
              {reveal.correct ? null : (
                <Link
                  to="/lesson/$id"
                  params={{ id: question.lesson }}
                  className="self-start py-2 text-accent underline underline-offset-4"
                >
                  See it step by step
                </Link>
              )}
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
