import { expect } from 'storybook/test'
import { lineSquad, walker } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { UnitCard } from './UnitCard'

const meta = preview.meta({ component: UnitCard, args: { unit: lineSquad } })

export const Yours = meta.story({})
export const EnemyWalker = meta.story({ args: { unit: walker, enemy: true, lit: ['T'] } })
export const TwoModelsOut = meta.story({ args: { enemy: true, fallen: 2 } })
export const CompactOnPhone = meta.story({
  args: { compact: true, lit: ['T'] },
  globals: { viewport: { value: 'mobile1' } },
})

CompactOnPhone.test('hides the other numbers on a phone only', async ({ canvas }) => {
  const other = canvas.getByText('OC').closest('div')
  await expect(other).toHaveClass('max-sm:hidden')
  await expect(canvas.getByText('T').closest('div')).not.toHaveClass('max-sm:hidden')
  await expect(canvas.getByTestId('figures')).toHaveClass('max-sm:hidden')
  await expect(canvas.getByText('5 models')).toBeVisible()
})

TwoModelsOut.test('says how many are left', async ({ canvas }) => {
  await expect(canvas.getByText('3 of 5 left')).toBeVisible()
})
