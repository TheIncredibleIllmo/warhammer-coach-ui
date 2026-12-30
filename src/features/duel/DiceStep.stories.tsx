import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { DiceStep } from './DiceStep'

const meta = preview.meta({
  component: DiceStep,
})

export const MixedResults = meta.story({
  args: { step: { name: 'Hit', needed: '3+', dice: [1, 2, 3, 4, 6] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Hit')).toBeVisible()
    await expect(canvas.getByText('3+')).toBeVisible()
    await expect(canvas.getAllByText('✓ Pass')).toHaveLength(3)
    await expect(canvas.getAllByText('✕ Miss')).toHaveLength(2)
  },
})

export const NoDice = meta.story({
  args: { step: { name: 'Wound', needed: '4+', dice: [] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No dice to roll')).toBeVisible()
  },
})

export const NoSavePossible = meta.story({
  args: { step: { name: 'Save', needed: 'No save', dice: [] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No save possible')).toBeVisible()
  },
})
