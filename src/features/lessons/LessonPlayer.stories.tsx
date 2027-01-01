import { expect, fn, within } from 'storybook/test'
import { shootLesson, turnLesson } from '@/mocks/lessons'
import { enemyCast } from '@/mocks/opponents'
import { movedStrip, startStrip } from '@/mocks/strips'
import preview from '../../../.storybook/preview'
import { LessonPlayer } from './LessonPlayer'

const meta = preview.meta({
  component: LessonPlayer,
  args: { lesson: shootLesson, onMove: fn(), onFinish: fn() },
})

export const WithUnits = meta.story({})
export const TextOnly = meta.story({ args: { lesson: turnLesson } })
export const HalfWay = meta.story({
  args: { lesson: { ...shootLesson, place: { seed: 1, step: 1, picks: [1], rolled: [0] } } },
})
/** A whole turn has two units of yours and one enemy. */
export const ThreeUnits = meta.story({
  args: {
    lesson: {
      ...shootLesson,
      cast: [
        ...shootLesson.cast.slice(0, 1),
        { ...shootLesson.cast[0], id: 'iron-walker', name: 'Iron Walker' },
        ...enemyCast.slice(0, 1),
      ] as typeof shootLesson.cast,
      place: { seed: 1, step: 1, picks: [1, 1], rolled: [0] },
    },
  },
})

ThreeUnits.test('only the last unit is the enemy, and only it loses models', async ({ canvas }) => {
  await expect(canvas.getByRole('region', { name: 'Your Line Squad' })).toBeVisible()
  const second = canvas.getByRole('region', { name: 'Your Iron Walker' })
  await expect(within(second).queryByText(/left/)).toBeNull()
  const enemy = canvas.getByRole('region', { name: 'Enemy Tide Crew' })
  await expect(within(enemy).getByText('18 of 20 left')).toBeVisible()
})
/** The enemy hit back in the last step, and your second unit lost two models. */
export const YourLosses = meta.story({
  args: {
    lesson: {
      ...shootLesson,
      cast: ThreeUnits.input.args?.lesson?.cast ?? [],
      steps: [
        { ...shootLesson.steps[0], ask: null },
        { ...shootLesson.steps[0], ask: null, roll: null, fallen: 3, lost: 2 },
      ] as typeof shootLesson.steps,
    },
  },
})

YourLosses.test('crosses out your own models, only after it happened', async ({ canvas, userEvent }) => {
  const yours = within(canvas.getByRole('region', { name: 'Your Iron Walker' }))
  await expect(yours.queryByText(/left/)).toBeNull()
  await userEvent.click(canvas.getByRole('button', { name: 'Roll 5 dice' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Next step' }))

  await expect(yours.getByText('3 of 5 left')).toBeVisible()
  await expect(within(canvas.getByRole('region', { name: 'Your Line Squad' })).queryByText(/left/)).toBeNull()
})

/** The first step of `shootLesson` has a question and a roll. */
export const WithStrip = meta.story({
  args: {
    lesson: {
      ...shootLesson,
      steps: [
        { ...turnLesson.steps[0], ask: null, roll: null, strip: startStrip },
        {
          ...shootLesson.steps[0],
          stripBefore: { ...startStrip, measure: { from: 'Holder', to: 'Enemy', inches: 24 } },
          strip: movedStrip,
        },
      ] as typeof shootLesson.steps,
    },
  },
})

WithStrip.test('moves the mark only after the answer and the roll', async ({ canvas, userEvent }) => {
  const at = (inches: number) => canvas.queryByRole('img', { name: new RegExp(`Iron Walker: ${inches}\\.`) })
  await expect(at(11)).toBeVisible()
  await expect(canvas.getByText('15"')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Next step' }))

  // The places are still the old ones, but the line already shows the distance of this step.
  await expect(at(11)).toBeVisible()
  await expect(canvas.getByText('24"')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: '3+' }))
  await expect(at(11)).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Roll 5 dice' }))

  await expect(at(19)).toBeVisible()
  await expect(at(11)).toBeNull()
})

WithUnits.test('goes step by step: decide, roll, see who falls', async ({ canvas, userEvent, args }) => {
  await expect(canvas.queryByRole('button', { name: 'Next step' })).toBeNull()
  await expect(canvas.queryByText(/this one/)).toBeNull()

  await userEvent.keyboard('2')
  await expect(canvas.getByText('Right.')).toBeVisible()
  await expect(canvas.getByText(/this one/)).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Roll 5 dice' }))
  await expect(canvas.getByText('3 hits. The dice that missed are out.')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Next step' }))

  await userEvent.click(canvas.getByRole('button', { name: '1' }))
  await expect(canvas.getByText('Not quite.')).toBeVisible()
  await expect(canvas.getByText('3 of 5 left')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Finish lesson' }))
  await expect(args.onFinish).toHaveBeenCalledOnce()
})

WithUnits.test('keeps the answer when the player goes back', async ({ canvas, userEvent }) => {
  await userEvent.keyboard('2')
  await userEvent.click(canvas.getByRole('button', { name: 'Roll 5 dice' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Next step' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
  await expect(canvas.getByRole('button', { name: '3+, Right' })).toBeVisible()
})

WithUnits.test('lights a number only on the side it belongs to', async ({ canvas, userEvent }) => {
  await userEvent.keyboard('2')
  await userEvent.click(canvas.getByRole('button', { name: 'Roll 5 dice' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Next step' }))
  const wounds = (name: string) => within(canvas.getByRole('region', { name })).getByText('W').closest('div')
  await expect(wounds('Enemy Line Squad')).toHaveClass('border-accent')
  await expect(wounds('Your Line Squad')).not.toHaveClass('border-accent')
})

HalfWay.test('shows the earlier answer when the player goes back', async ({ canvas, userEvent }) => {
  await expect(canvas.getByText('Step 2 of 2')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
  await expect(canvas.getByRole('button', { name: '3+, Right' })).toBeVisible()
})
