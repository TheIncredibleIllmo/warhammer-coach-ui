import type { Question } from '@/api/client'
import { AnswerOption, type AnswerState } from '@/components/AnswerOption'
import { FactList } from '@/components/FactList'

type Props = {
  question: Question
  /** Set once the answer is known. */
  result?: { choice: string; answer: string }
  busy?: boolean
  onPick: (choice: string) => void
}

function stateOf(option: string, { result, busy }: Pick<Props, 'result' | 'busy'>): AnswerState {
  if (!result) return busy ? 'faded' : 'open'
  if (option === result.answer) return 'correct'
  return option === result.choice ? 'missed' : 'faded'
}

export function QuestionCard({ question, result, busy, onPick }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-6 rounded-2xl bg-bone p-7 text-ink shadow-[0_10px_0_var(--color-mat-deep)]">
        <FactList facts={question.facts} />
        <h1 className="border-t-2 border-dashed border-ink-dim/40 pt-5 text-2xl font-semibold">
          {question.text}
        </h1>
      </div>
      <div className="flex flex-wrap gap-3">
        {question.options.map((option, index) => (
          <AnswerOption
            key={option}
            label={option}
            shortcut={index + 1}
            state={stateOf(option, { result, busy })}
            onPick={() => onPick(option)}
          />
        ))}
      </div>
    </div>
  )
}
