import { useState } from 'react'
import type { Actor, Lesson, Step } from '@/api/client'
import { Button } from '@/components/Button'
import { ProgressBar } from '@/components/ProgressBar'
import { useTexts } from '@/i18n'
import { LessonStep } from './LessonStep'
import { UnitCard } from './UnitCard'

type Props = { lesson: Lesson; saving?: boolean; onFinish: () => void }

/** Which numbers on a unit card this step talks about. */
function litOn(unit: { of: string; enemy: boolean; stats: Actor['stats'] }, { look = [] }: Step) {
  return unit.stats
    .map((stat) => stat.label)
    .filter((label) =>
      look.some(
        (item) =>
          item.of === unit.of &&
          (item.enemy ?? false) === unit.enemy &&
          (item.label === label || item.label.includes(`(${label})`)),
      ),
    )
}

/** One lesson, one step at a time. The player can always go back and look again. */
export function LessonPlayer({ lesson, saving, onFinish }: Props) {
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<Record<number, string>>({})
  const [rolls, setRolls] = useState<Record<number, true>>({})

  const { lesson: texts } = useTexts()
  const { steps, cast } = lesson
  const step = steps[index]
  if (!step) return null

  const settled = (at: number) =>
    (!steps[at]?.ask || picks[at] !== undefined) && (!steps[at]?.roll || rolls[at] === true)
  const fallen = Math.max(0, ...steps.map((s, at) => (at <= index && settled(at) ? (s.fallen ?? 0) : 0)))
  const last = index === steps.length - 1

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-4 text-soft">
          <h1>{lesson.title}</h1>
          <p>{texts.step(index + 1, steps.length)}</p>
        </div>
        <ProgressBar value={index + 1} goal={steps.length} label={texts.steps} />
      </div>

      {cast.length > 0 ? (
        <div className="flex gap-3">
          {cast.map((unit, side) => (
            <UnitCard
              key={`${side === 0 ? 'you' : 'enemy'}-${unit.id}`}
              unit={unit}
              enemy={side > 0}
              fallen={side === cast.length - 1 ? fallen : 0}
              lit={litOn({ of: unit.name, enemy: side > 0, stats: unit.stats }, step)}
            />
          ))}
        </div>
      ) : null}

      <LessonStep
        key={index}
        step={step}
        pick={picks[index]}
        rolled={rolls[index] === true}
        onPick={(choice) => setPicks({ ...picks, [index]: choice })}
        onRoll={() => setRolls({ ...rolls, [index]: true })}
      />

      <div className="flex gap-3">
        {index > 0 ? (
          <Button look="quiet" onClick={() => setIndex(index - 1)}>
            {texts.back}
          </Button>
        ) : null}
        {settled(index) ? (
          <Button
            key={index}
            autoFocus={Boolean(step.ask || step.roll)}
            disabled={saving}
            onClick={() => (last ? onFinish() : setIndex(index + 1))}
          >
            {last ? texts.finish : texts.nextStep}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
