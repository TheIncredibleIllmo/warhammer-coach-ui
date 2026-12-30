import type { DuelStep } from '@/api/client'
import { DieFace } from '@/components/DieFace'

function targetRoll(needed: string) {
  return /^[2-6]\+$/.test(needed) ? Number(needed[0]) : undefined
}

/** One step of a duel roll: what was needed, and each die marked with shape, icon and word. */
export function DiceStep({ step }: { step: DuelStep }) {
  const target = targetRoll(step.needed)
  const isSave = step.name === 'Save'
  const seen = new Map<number, number>()
  const dice = step.dice.map((value) => {
    const count = (seen.get(value) ?? 0) + 1
    seen.set(value, count)
    return { id: `${step.name}-${value}-${count}`, value }
  })

  return (
    <section className="flex flex-col gap-3 rounded-xl bg-mat-deep p-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-gauge text-2xl font-bold text-bone">{step.name}</h2>
        <span className="font-gauge text-xl font-bold text-bone-dim">{step.needed}</span>
      </div>

      {target === undefined ? (
        <p className="text-bone-dim">No save possible</p>
      ) : dice.length === 0 ? (
        <p className="text-bone-dim">No dice to roll</p>
      ) : (
        <ul className="flex flex-wrap gap-3">
          {dice.map(({ id, value }) => {
            const reached = value >= target
            const word = isSave ? (reached ? 'Saved' : 'Fail') : reached ? 'Pass' : 'Miss'
            const mark = reached ? '✓' : '✕'
            const frame = reached
              ? 'border-solid border-hit bg-hit/15 text-bone'
              : 'border-dashed border-miss bg-mat text-bone-dim'

            return (
              <li
                key={id}
                aria-label={`Rolled ${value}, ${word.toLowerCase()}`}
                className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 ${frame}`}
              >
                <DieFace value={value} />
                <span className="font-body text-xs font-semibold">
                  {mark} {word}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
