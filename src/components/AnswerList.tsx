import { useEffect } from 'react'
import { AnswerOption, type AnswerState } from './AnswerOption'

type Props = {
  options: string[]
  /** Set once the answer is known. */
  result?: { choice: string; answer: string }
  busy?: boolean
  onPick: (choice: string) => void
}

const SHORT = 10

const FIELDS = 'input:not([type=checkbox], [type=radio]), select, textarea, [contenteditable]'

/** A number typed into a field, or pressed with a modifier, is not an answer. */
const isAnswerKey = ({ target, ctrlKey, metaKey, altKey }: KeyboardEvent) =>
  !ctrlKey && !metaKey && !altKey && !(target instanceof Element && target.closest(FIELDS))

function stateOf(option: string, { result, busy }: Pick<Props, 'result' | 'busy'>): AnswerState {
  if (!result) return busy ? 'faded' : 'open'
  if (option === result.answer) return 'correct'
  return option === result.choice ? 'missed' : 'faded'
}

/** The answers to one question. The number keys pick them too. */
export function AnswerList({ options, result, busy, onPick }: Props) {
  const open = !result && !busy

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      const option = options[Number(event.key) - 1]
      if (option && isAnswerKey(event)) onPick(option)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, options, onPick])

  const short = options.every((option) => option.length <= SHORT)

  return (
    <ul className={short ? 'grid grid-cols-2 gap-2 sm:grid-cols-3' : 'flex flex-col gap-2'}>
      {options.map((option, index) => (
        <li key={option}>
          <AnswerOption
            label={option}
            shortcut={index + 1}
            state={stateOf(option, { result, busy })}
            onPick={() => onPick(option)}
          />
        </li>
      ))}
    </ul>
  )
}
