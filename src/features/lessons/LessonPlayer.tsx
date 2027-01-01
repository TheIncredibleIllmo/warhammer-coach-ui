import { useState } from 'react'
import type { Actor, Lesson, Place, Step } from '@/api/client'
import { Button } from '@/components/Button'
import { ProgressBar } from '@/components/ProgressBar'
import { useTexts } from '@/i18n'
import { LessonStep } from './LessonStep'
import { UnitCard } from './UnitCard'

type Props = { lesson: Lesson; saving?: boolean; onMove: (place: Place) => void; onFinish: () => void }

/** On a phone your two units share a row, and the enemy gets its own. */
const threeUnits =
  'grid grid-cols-2 gap-3 sm:grid-cols-3 [&>:last-child]:col-span-2 sm:[&>:last-child]:col-span-1'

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
export function LessonPlayer({ lesson, saving, onMove, onFinish }: Props) {
  const [place, setPlace] = useState(lesson.place)

  const { lesson: texts } = useTexts()
  const { steps, cast } = lesson
  const index = place.step
  const step = steps[index]
  if (!step) return null

  const move = (next: Place) => {
    setPlace(next)
    onMove(next)
  }
  const pickAt = (at: number) => {
    const picked = place.picks[at]
    return picked === undefined || picked < 0 ? undefined : steps[at]?.ask?.options[picked]
  }
  const settled = (at: number) =>
    (!steps[at]?.ask || pickAt(at) !== undefined) && (!steps[at]?.roll || place.rolled.includes(at))
  const fallen = Math.max(0, ...steps.map((s, at) => (at <= index && settled(at) ? (s.fallen ?? 0) : 0)))
  const last = index === steps.length - 1

  const pick = (choice: string) => {
    const picked = step.ask?.options.indexOf(choice) ?? -1
    const picks = Array.from({ length: Math.max(place.picks.length, index + 1) }, (_, at) =>
      at === index ? picked : (place.picks[at] ?? -1),
    )
    move({ ...place, picks })
  }
  const roll = () => {
    const rolled = place.rolled.includes(index) ? place.rolled : [...place.rolled, index]
    move({ ...place, rolled })
  }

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
        <div className={cast.length > 2 ? threeUnits : 'flex gap-3'}>
          {cast.map((unit, at) => {
            // Yours come first. The enemy is the last one, and only it loses models.
            const enemy = at > 0 && at === cast.length - 1
            return (
              <UnitCard
                key={`${enemy ? 'enemy' : 'you'}-${unit.id}`}
                unit={unit}
                enemy={enemy}
                fallen={enemy || cast.length === 1 ? fallen : 0}
                lit={litOn({ of: unit.name, enemy, stats: unit.stats }, step)}
              />
            )
          })}
        </div>
      ) : null}

      <LessonStep
        key={index}
        step={step}
        pick={pickAt(index)}
        rolled={place.rolled.includes(index)}
        onPick={pick}
        onRoll={roll}
      />

      <div className="flex gap-3">
        {index > 0 ? (
          <Button look="quiet" onClick={() => move({ ...place, step: index - 1 })}>
            {texts.back}
          </Button>
        ) : null}
        {settled(index) ? (
          <Button
            key={index}
            autoFocus={Boolean(step.ask || step.roll)}
            disabled={saving}
            onClick={() => (last ? onFinish() : move({ ...place, step: index + 1 }))}
          >
            {last ? texts.finish : texts.nextStep}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
