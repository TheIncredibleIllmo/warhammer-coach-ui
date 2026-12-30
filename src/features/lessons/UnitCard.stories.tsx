import { expect } from 'storybook/test'
import { lineSquad, walker } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { UnitCard } from './UnitCard'

const meta = preview.meta({ component: UnitCard, args: { unit: lineSquad } })

export const Yours = meta.story({})
export const EnemyWalker = meta.story({ args: { unit: walker, enemy: true, lit: ['T'] } })
export const TwoModelsOut = meta.story({ args: { enemy: true, fallen: 2 } })

TwoModelsOut.test('says how many are left', async ({ canvas }) => {
  await expect(canvas.getByText('3 of 5 left')).toBeVisible()
})
