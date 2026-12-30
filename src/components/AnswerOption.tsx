import { useTexts } from '@/i18n'
import { DieFace } from './DieFace'

export type AnswerState = 'open' | 'correct' | 'missed' | 'faded'

const looks: Record<AnswerState, string> = {
  open: 'border-line bg-panel hover:border-accent',
  correct: 'border-hit bg-raised',
  missed: 'border-dashed border-miss bg-panel',
  faded: 'border-line bg-page text-soft',
}

const verdicts: Partial<Record<AnswerState, { text: 'right' | 'yourPick'; mark: string; color: string }>> = {
  correct: { text: 'right', mark: '✓', color: 'text-hit' },
  missed: { text: 'yourPick', mark: '✕', color: 'text-miss' },
}

type Props = { label: string; shortcut: number; state?: AnswerState; onPick: () => void }

/** One answer. "4+" is shown with a die; anything else as plain text. */
export function AnswerOption({ label, shortcut, state = 'open', onPick }: Props) {
  const face = /^[2-6]\+$/.test(label) ? Number(label[0]) : undefined
  const verdict = verdicts[state]
  const { answer } = useTexts()

  return (
    <button
      type="button"
      disabled={state !== 'open'}
      onClick={onPick}
      aria-label={verdict ? `${label}, ${answer[verdict.text]}` : label}
      aria-keyshortcuts={String(shortcut)}
      className={`flex min-h-14 w-full flex-wrap items-center justify-center gap-x-3 rounded-lg border px-4 py-2 text-lg font-semibold transition-colors ${looks[state]}`}
    >
      {face ? <DieFace value={face} className="size-8" /> : null}
      <span>{label}</span>
      {verdict ? (
        <span className={`whitespace-nowrap text-sm ${verdict.color}`}>
          {verdict.mark} {answer[verdict.text]}
        </span>
      ) : null}
    </button>
  )
}
