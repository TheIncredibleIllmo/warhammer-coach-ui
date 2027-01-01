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
export const NoTargetAddedUp = meta.story({
  args: { roll: { yours: true, dice: [2, 4], target: null, together: true, result: '6 attacks.' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('2 + 4 = 6')).toBeVisible()
    await expect(canvas.getByText('6 attacks.')).toBeVisible()
    await expect(canvas.getByRole('listitem', { name: '2' })).toBeVisible()
    await expect(canvas.getByRole('listitem', { name: '4' })).toBeVisible()
    await expect(canvas.queryByText(/you need/i)).toBeNull()
    await expect(canvas.queryByRole('listitem', { name: /reached|too low/i })).toBeNull()
  },
})
export const NoTargetOneDie = meta.story({
  args: { roll: { yours: true, dice: [4], target: null, together: true, result: '4 attacks.' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('listitem', { name: '4' })).toBeVisible()
    await expect(canvas.getByText('4 attacks.')).toBeVisible()
    await expect(canvas.queryByText(/=/)).toBeNull()
    await expect(canvas.queryByText(/you need/i)).toBeNull()
    await expect(canvas.queryByRole('listitem', { name: /reached|too low/i })).toBeNull()
  },
})
export const NoTargetSeparate = meta.story({
  args: { roll: { yours: true, dice: [2, 5, 4], target: null, result: '2, 5 and 4 damage.' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('listitem', { name: '2' })).toBeVisible()
    await expect(canvas.getByRole('listitem', { name: '5' })).toBeVisible()
    await expect(canvas.getByRole('listitem', { name: '4' })).toBeVisible()
    await expect(canvas.getByText('2, 5 and 4 damage.')).toBeVisible()
    await expect(canvas.queryByText(/shows/)).toBeNull()
    await expect(canvas.queryByText(/you need/i)).toBeNull()
    await expect(canvas.queryByRole('listitem', { name: /reached|too low/i })).toBeNull()
  },
})

EachDie.test('says what each die did', async ({ canvas }) => {
  await expect(canvas.getAllByRole('listitem', { name: '3, reached' })).toHaveLength(2)
  await expect(canvas.getByRole('listitem', { name: '1, too low' })).toBeVisible()
})

AddedUp.test('adds the dice up', async ({ canvas }) => {
  await expect(canvas.getByText('5 + 1 = 6, and you need 7 or more')).toBeVisible()
})

export const EnemySaves = meta.story({
  args: { roll: { yours: false, dice: [1, 3, 4], target: 4, result: '1 stopped, 2 got through.' } },
})
EnemySaves.test('says that a missed save is good for the player', async ({ canvas }) => {
  await expect(canvas.getByText(/save your opponent missed/)).toBeVisible()
})
EnemySaves.test(
  'says nothing about missed saves when there are none',
  { args: { roll: { yours: false, dice: [4, 6], target: 4, result: '2 stopped, 0 got through.' } } },
  async ({ canvas }) => {
    await expect(canvas.queryByText(/save your opponent missed/)).toBeNull()
  },
)
EnemySaves.test(
  'says nothing when every save rolled again was made',
  {
    args: {
      roll: { yours: false, dice: [1, 5], again: [6], target: 4, result: '2 stopped, 0 got through.' },
    },
  },
  async ({ canvas }) => {
    await expect(canvas.queryByText(/save your opponent missed/)).toBeNull()
  },
)
