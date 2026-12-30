import { motion } from 'motion/react'
import { DieFace } from './DieFace'

export type AnswerState = 'open' | 'correct' | 'missed' | 'faded'

const looks: Record<AnswerState, string> = {
  open: 'bg-bone text-ink border-transparent hover:border-tape',
  correct: 'bg-hit text-ink border-bone',
  missed: 'bg-miss text-ink border-ink border-dashed',
  faded: 'bg-bone-dim text-ink border-transparent',
}

const verdicts: Partial<Record<AnswerState, string>> = { correct: '✓ Right', missed: '✕ Your pick' }

type Props = { label: string; shortcut: number; state?: AnswerState; onPick: () => void }

/** One answer. "4+" is shown as a die; anything else as a plain token. */
export function AnswerOption({ label, shortcut, state = 'open', onPick }: Props) {
  const face = /^[2-6]\+$/.test(label) ? Number(label[0]) : undefined
  const verdict = verdicts[state]

  return (
    <motion.button
      type="button"
      disabled={state !== 'open'}
      onClick={onPick}
      aria-label={verdict ? `${label}, ${verdict.slice(2)}` : label}
      aria-keyshortcuts={String(shortcut)}
      whileHover={state === 'open' ? { y: -4 } : undefined}
      whileTap={{ scale: 0.95 }}
      animate={{ rotate: state === 'correct' && face ? [0, -18, 12, 0] : 0 }}
      transition={{ duration: 0.4 }}
      className={`flex min-h-28 min-w-24 flex-1 flex-col items-center justify-center gap-1 rounded-2xl border-4 p-3 font-gauge text-2xl font-bold ${looks[state]}`}
    >
      {face ? <DieFace value={face} /> : null}
      <span>{label}</span>
      {verdict ? <span className="font-body text-sm font-semibold">{verdict}</span> : null}
    </motion.button>
  )
}
