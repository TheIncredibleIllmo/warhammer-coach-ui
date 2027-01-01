import { expect, fn, within } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import { es } from '@/i18n/es'
import { shootLesson } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { LessonStep } from './LessonStep'

const [first] = shootLesson.steps
if (!first?.roll) throw new Error('shootLesson first step needs a roll')
const roll = first.roll
const tip = 'Count the high dice first.'

const meta = preview.meta({
  component: LessonStep,
  args: { step: first, rolled: false, onPick: fn(), onRoll: fn() },
})

export const Asking = meta.story({})

export const Right = meta.story({
  args: { step: { ...first, tip }, pick: '3+' },
})

export const Wrong = meta.story({
  args: { pick: '4+' },
})

export const Rolled = meta.story({
  args: { step: { ...first, tip }, pick: '3+', rolled: true },
})

export const ForTheOpponent = meta.story({
  args: {
    step: { ...first, roll: { ...roll, yours: false } },
    pick: '3+',
  },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})

export const OnlyText = meta.story({
  args: {
    step: {
      title: 'Take a breath',
      text: 'Check the table before you start your turn.',
      rule: '01.01',
    },
  },
})

Asking.test(
  'opens help, marks no row, hides roll and reports the pick',
  async ({ canvas, userEvent, args }) => {
    const help = 'Look for BS on the card of the weapon. That number is what each dice must show.'
    await expect(canvas.getByText(help)).not.toBeVisible()
    await userEvent.click(canvas.getByText('Help me'))
    await expect(canvas.getByText(help)).toBeVisible()

    await expect(canvas.queryByText(/this one/)).toBeNull()
    await expect(canvas.queryByRole('button', { name: 'Roll 5 dice' })).toBeNull()

    await userEvent.click(canvas.getByRole('button', { name: '4+' }))
    await expect(args.onPick).toHaveBeenCalledWith('4+')
  },
)

Right.test(
  'shows feedback, marks the row, hides the tip and rolls when clicked',
  async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByText('Right.')).toBeVisible()
    await expect(canvas.getByText('The Ballistic Skill (BS) is 3+, so 3 or more hits.')).toBeVisible()

    const row = canvas.getByRole('row', { name: /A 3 or more/ })
    await expect(within(row).getByText(/this one/)).toBeVisible()
    await expect(canvas.queryByText(tip)).toBeNull()

    await userEvent.click(canvas.getByRole('button', { name: 'Roll 5 dice' }))
    await expect(args.onRoll).toHaveBeenCalledOnce()
  },
)

Wrong.test('shows not quite, the reason and marks only the row that counts', async ({ canvas }) => {
  await expect(canvas.getByText('Not quite.')).toBeVisible()
  await expect(canvas.getByText('The Ballistic Skill (BS) is 3+, so 3 or more hits.')).toBeVisible()

  const rightRow = canvas.getByRole('row', { name: /A 3 or more/ })
  await expect(within(rightRow).getByText(/this one/)).toBeVisible()

  const otherRow = canvas.getByRole('row', { name: /A 1/ })
  await expect(within(otherRow).queryByText(/this one/)).toBeNull()
})

Rolled.test('shows the dice result and tip after rolling and hides the roll button', async ({ canvas }) => {
  await expect(canvas.getByText('3 hits. The dice that missed are out.')).toBeVisible()
  await expect(canvas.queryByRole('button', { name: 'Roll 5 dice' })).toBeNull()
  await expect(canvas.getByText(tip)).toBeVisible()
})

ForTheOpponent.test('labels the opponent roll button in Spanish', async ({ canvas, userEvent, args }) => {
  const button = canvas.getByRole('button', { name: es.lesson.rollForOpponent(5) })
  await expect(button).toBeVisible()
  await userEvent.click(button)
  await expect(args.onRoll).toHaveBeenCalledOnce()
})

OnlyText.test('renders only text and focuses the title', async ({ canvas }) => {
  const heading = canvas.getByRole('heading', { name: 'Take a breath' })
  await expect(heading).toHaveFocus()
  await expect(canvas.queryByRole('term')).toBeNull()
  await expect(canvas.queryByRole('table')).toBeNull()
  await expect(canvas.queryByRole('heading', { level: 3 })).toBeNull()
})
