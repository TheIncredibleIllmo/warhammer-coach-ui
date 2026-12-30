import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { DiceTray } from './DiceTray'

const meta = preview.meta({ component: DiceTray })

export const EachDie = meta.story({
  args: { roll: { yours: true, dice: [3, 3, 1, 2, 6], target: 3, result: '3 hits.' } },
})
export const RolledAgain = meta.story({
  args: { roll: { yours: true, dice: [1, 5, 2], again: [6, 3], target: 4, result: '2 wounds.' } },
})
export const AddedUp = meta.story({
  args: { roll: { yours: true, dice: [5, 1], target: 7, together: true, result: '6. Too short.' } },
})

EachDie.test('says what each die did', async ({ canvas }) => {
  await expect(canvas.getAllByRole('listitem', { name: '3, reached' })).toHaveLength(2)
  await expect(canvas.getByRole('listitem', { name: '1, too low' })).toBeVisible()
})

AddedUp.test('adds the dice up', async ({ canvas }) => {
  await expect(canvas.getByText('5 + 1 = 6, and you need 7 or more')).toBeVisible()
})
