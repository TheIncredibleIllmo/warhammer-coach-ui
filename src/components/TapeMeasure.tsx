import { motion } from 'motion/react'

type Props = { value: number; goal: number; label: string }

const marks = [0, 0.25, 0.5, 0.75, 1]
const ticks =
  'repeating-linear-gradient(90deg, var(--color-ink) 0 2px, transparent 2px 5%), repeating-linear-gradient(90deg, var(--color-ink) 0 1px, transparent 1px 1%)'
const tickSizes = { backgroundSize: '100% 55%, 100% 28%', backgroundRepeat: 'no-repeat' }

/** Progress as a tape measure being pulled out towards the goal. */
export function TapeMeasure({ value, goal, label }: Props) {
  const reach = goal > 0 ? Math.min(value / goal, 1) * 100 : 0

  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={value}>
      <div className="flex h-16 items-stretch">
        <div className="z-10 grid w-16 shrink-0 place-items-center rounded-xl rounded-br-none bg-ink ring-2 ring-tape">
          <span className="size-6 rounded-full border-4 border-tape" />
        </div>
        <div className="@container mt-5 flex-1 border-b-2 border-dashed border-bone-dim/40">
          {/* One moving part: the blade is uncovered as this box widens, and its edge is the hook. */}
          <motion.div
            className="h-full overflow-hidden border-r-6 border-bone"
            initial={{ width: '0%' }}
            animate={{ width: `${reach}%` }}
            transition={{ type: 'spring', bounce: 0.15, duration: 1.4 }}
          >
            <div className="h-full w-[100cqw] bg-tape" style={{ backgroundImage: ticks, ...tickSizes }} />
          </motion.div>
        </div>
      </div>
      <div aria-hidden="true" className="relative ml-16 mt-2 h-6 font-gauge text-lg text-bone-dim">
        {marks.map((mark) => (
          <span
            key={mark}
            className="absolute -translate-x-1/2 last:-translate-x-full first:translate-x-0"
            style={{ left: `${mark * 100}%` }}
          >
            {goal * mark}
          </span>
        ))}
      </div>
    </div>
  )
}
