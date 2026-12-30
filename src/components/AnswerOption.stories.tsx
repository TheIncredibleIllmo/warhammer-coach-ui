import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AnswerOption } from './AnswerOption'

const meta = preview.meta({
  component: AnswerOption,
  args: { label: '4+', shortcut: 3, onPick: fn() },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
})

export const Die = meta.story({})
export const Text = meta.story({ args: { label: 'To bring more models into the fight', shortcut: 1 } })
export const Correct = meta.story({ args: { state: 'correct' } })
export const Missed = meta.story({ args: { state: 'missed' } })
export const Faded = meta.story({ args: { state: 'faded' } })

Die.test('can be picked', async ({ canvas, userEvent, args }) => {
  await userEvent.click(canvas.getByRole('button', { name: '4+' }))
  await expect(args.onPick).toHaveBeenCalledOnce()
})

Missed.test('says the result in words, not only in colour', async ({ canvas }) => {
  await expect(canvas.getByRole('button', { name: '4+, Your pick' })).toBeDisabled()
})
