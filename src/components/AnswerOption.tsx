import { DieFace } from './DieFace'

export type AnswerState = 'open' | 'correct' | 'missed' | 'faded'

const looks: Record<AnswerState, string> = {
  open: 'border-line bg-panel hover:border-accent',
  correct: 'border-hit bg-raised',
  missed: 'border-dashed border-miss bg-panel',
  faded: 'border-line bg-page text-soft',
}

const verdicts: Partial<Record<AnswerState, { text: string; mark: string; colour: string }>> = {
  correct: { text: 'Right', mark: '✓', colour: 'text-hit' },
  missed: { text: 'Your pick', mark: '✕', colour: 'text-miss' },
}

type Props = { label: string; shortcut: number; state?: AnswerState; onPick: () => void }

/** One answer. "4+" is shown with a die; anything else as plain text. */
export function AnswerOption({ label, shortcut, state = 'open', onPick }: Props) {
  const face = /^[2-6]\+$/.test(label) ? Number(label[0]) : undefined
  const verdict = verdicts[state]

  return (
    <button
      type="button"
      disabled={state !== 'open'}
      onClick={onPick}
      aria-label={verdict ? `${label}, ${verdict.text}` : label}
      aria-keyshortcuts={String(shortcut)}
      className={`flex min-h-14 w-full flex-wrap items-center justify-center gap-x-3 rounded-lg border px-4 py-2 text-lg font-semibold transition-colors ${looks[state]}`}
    >
      {face ? <DieFace value={face} className="size-8" /> : null}
      <span>{label}</span>
      {verdict ? (
        <span className={`whitespace-nowrap text-sm ${verdict.colour}`}>
          {verdict.mark} {verdict.text}
        </span>
      ) : null}
    </button>
  )
}
