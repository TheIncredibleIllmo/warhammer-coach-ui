import { useState } from 'react'
import type { Actor, Lesson, Place, Step } from '@/api/client'
import { Button } from '@/components/Button'
import { ProgressBar } from '@/components/ProgressBar'
import { TableStrip } from '@/components/TableStrip'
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

/** The strip after its move is over: nobody shows where they came from. */
function standing(strip: Step['strip']) {
  return strip && { ...strip, spots: strip.spots.map((spot) => ({ ...spot, from: null })) }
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
  const soFar = (count: (s: Step) => number | null | undefined) =>
    Math.max(0, ...steps.map((s, at) => (at <= index && settled(at) ? (count(s) ?? 0) : 0)))
  const fallen = soFar((s) => s.fallen)
  const lost = soFar((s) => s.lost)
  const last = index === steps.length - 1
  const atMost = last ? null : lesson.atMost
  const strip = step.strip && index > 0 && !settled(index) ? standing(steps[index - 1]?.strip) : step.strip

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
          <p>{atMost == null ? texts.step(index + 1, steps.length) : texts.stepAtMost(index + 1, atMost)}</p>
        </div>
        <ProgressBar value={index + 1} goal={atMost ?? steps.length} label={texts.steps} />
      </div>

      {cast.length > 0 ? (
        <div className={cast.length > 2 ? threeUnits : 'flex gap-3'}>
          {cast.map((unit, at) => {
            // Yours come first, and the enemy is the last one. It fights the unit before it.
            const enemy = at > 0 && at === cast.length - 1
            return (
              <UnitCard
                key={`${enemy ? 'enemy' : 'you'}-${unit.id}`}
                unit={unit}
                enemy={enemy}
                fallen={at === cast.length - 1 ? fallen : at === cast.length - 2 ? lost : 0}
                compact={cast.length > 2}
                lit={litOn({ of: unit.name, enemy, stats: unit.stats }, step)}
              />
            )
          })}
        </div>
      ) : null}

      {strip ? <TableStrip strip={strip} /> : null}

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
            focusInPlace={Boolean(step.ask || step.roll)}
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
