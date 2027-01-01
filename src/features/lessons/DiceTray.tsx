import { motion } from 'motion/react'
import type { DiceRoll } from '@/api/client'
import { DieFace } from '@/components/DieFace'
import { useTexts } from '@/i18n'

/** Dice on the table. Each one says with a mark and a line style whether it reaches the number. */
export function DiceTray({ roll }: { roll: DiceRoll }) {
  const { dice, target, together, again = [], result } = roll
  const { dice: texts } = useTexts()
  const needed = target ?? undefined
  const total = dice.reduce((sum, value) => sum + value, 0)
  const equation = `${dice.join(' + ')} = ${total}`

  function summary() {
    if (needed === undefined) return together && dice.length > 1 ? equation : null
    return together ? texts.sum(equation, needed) : texts.legend(needed)
  }

  return (
    <div role="status" className="flex flex-col gap-3 rounded-lg bg-panel p-4">
      <Dice dice={dice} target={together ? undefined : needed} />
      <p className="text-soft empty:hidden">{summary()}</p>
      {!roll.yours &&
      needed !== undefined &&
      (again.length > 0 ? again : dice).some((value) => value < needed) ? (
        <p className="text-soft">{texts.enemySave}</p>
      ) : null}
      {again.length > 0 ? (
        <>
          <p className="text-soft">{texts.rolledAgain}</p>
          <Dice dice={again} target={needed} />
        </>
      ) : null}
      <p className="text-lg font-semibold">{result}</p>
    </div>
  )
}

function Dice({ dice, target }: { dice: number[]; target?: number }) {
  const { dice: texts } = useTexts()
  const rolled = dice.map((value, index) => ({ id: `${index}-${value}`, value, delay: index * 0.02 }))

  return (
    <ul className="flex flex-wrap gap-2">
      {rolled.map(({ id, value, delay }) => {
        const reached = target !== undefined && value >= target
        return (
          <motion.li
            key={id}
            initial={{ rotate: -120, y: -14 }}
            animate={{ rotate: 0, y: 0 }}
            transition={{ duration: 0.35, delay }}
            aria-label={
              target === undefined ? `${value}` : reached ? texts.reached(value) : texts.tooLow(value)
            }
            className="flex flex-col items-center"
          >
            <span
              className={`rounded-lg border-2 p-0.5 ${target === undefined ? 'border-transparent' : reached ? 'border-hit' : 'border-dashed border-miss'}`}
            >
              <DieFace value={value} className="size-9" />
            </span>
            {target === undefined ? null : (
              <span
                aria-hidden="true"
                className={`text-sm font-semibold ${reached ? 'text-hit' : 'text-miss'}`}
              >
                {reached ? '✓' : '✕'}
              </span>
            )}
          </motion.li>
        )
      })}
    </ul>
  )
}
