import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { AnswerList } from './AnswerList'

const meta = preview.meta({
  component: AnswerList,
  args: { options: ['2+', '3+', '4+', '5+', '6+'], onPick: fn() },
})

export const Dice = meta.story({})
export const Sentences = meta.story({
  args: { options: ['To bring more models into the fight', 'To get away'] },
})
export const Checking = meta.story({ args: { busy: true } })
export const NextToFields = meta.story({
  render: (args) => (
    <>
      <AnswerList {...args} />
      <select aria-label="Weapon" className="mt-4 bg-panel">
        <option>1 Long Rifle</option>
        <option>2 Heavy Rifle</option>
      </select>
      <input aria-label="Cards" className="bg-panel" />
      <input aria-label="Skip" type="checkbox" />
    </>
  ),
})
export const AnsweredWrong = meta.story({ args: { result: { choice: '4+', answer: '6+' } } })

Dice.test('is played with the number keys', async ({ userEvent, args }) => {
  await userEvent.keyboard('5')
  await expect(args.onPick).toHaveBeenCalledWith('6+')
})

AnsweredWrong.test('shows both the pick and the right answer', async ({ canvas, userEvent, args }) => {
  await expect(canvas.getByRole('button', { name: '4+, Your pick' })).toBeDisabled()
  await expect(canvas.getByRole('button', { name: '6+, Right' })).toBeDisabled()
  await userEvent.keyboard('1')
  await expect(args.onPick).not.toHaveBeenCalled()
})

NextToFields.test('leaves numbers typed into a field alone', async ({ canvas, userEvent, args }) => {
  await userEvent.type(canvas.getByLabelText('Cards'), '5')
  canvas.getByLabelText('Weapon').focus()
  await userEvent.keyboard('2')
  await userEvent.keyboard('{Meta>}1{/Meta}')
  await expect(args.onPick).not.toHaveBeenCalled()

  await userEvent.click(canvas.getByLabelText('Skip'))
  await userEvent.keyboard('2')
  await expect(args.onPick).toHaveBeenCalledWith('3+')
})
