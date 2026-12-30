import type { Question } from '@/api/client'
import { AnswerList } from '@/components/AnswerList'
import { FactList } from '@/components/FactList'

type Props = {
  question: Question
  /** Set once the answer is known. */
  result?: { choice: string; answer: string }
  busy?: boolean
  onPick: (choice: string) => void
}

export function QuestionCard({ question, result, busy, onPick }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-5 rounded-xl border border-line bg-panel p-5">
        <FactList facts={question.facts} />
        <h1 className="text-xl font-semibold leading-snug">{question.text}</h1>
      </div>
      <AnswerList options={question.options} result={result} busy={busy} onPick={onPick} />
    </div>
  )
}
