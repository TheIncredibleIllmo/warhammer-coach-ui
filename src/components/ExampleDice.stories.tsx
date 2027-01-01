import { expect, spyOn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ExampleDice } from './ExampleDice'

const meta = preview.meta({
  component: ExampleDice,
  args: {
    dice: [
      { value: 6, works: true, note: '2 hits' },
      { value: 4, works: true, note: '1 hit' },
      { value: 2, works: false, note: 'miss' },
    ],
  },
})

export const ThreeDice = meta.story({})
export const OneDie = meta.story({ args: { dice: [{ value: 1, works: false, note: 'miss' }] } })
export const TwinDice = meta.story({
  args: {
    dice: [
      { value: 5, works: false, note: 'miss' },
      { value: 5, works: false, note: 'miss' },
    ],
  },
  beforeEach: () => {
    spyOn(console, 'error')
  },
})

TwinDice.test('two equal dice are both shown, without a key warning', async ({ canvas }) => {
  await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
  await expect(console.error).not.toHaveBeenCalled()
})

ThreeDice.test('says for each die what it does, in words and with a mark', async ({ canvas }) => {
  const items = canvas.getAllByRole('listitem')
  await expect(items).toHaveLength(3)
  await expect(items[0]).toHaveAccessibleName('6: 2 hits')
  await expect(items[2]).toHaveAccessibleName('2: miss')
  await expect(items[0]).toHaveTextContent('✓')
  await expect(items[2]).toHaveTextContent('✕')
  await expect(items[0]).toHaveTextContent('2 hits')
})

ThreeDice.test('a die that fails also has another line style', async ({ canvasElement }) => {
  await expect(canvasElement.querySelectorAll('.border-dashed')).toHaveLength(1)
})
