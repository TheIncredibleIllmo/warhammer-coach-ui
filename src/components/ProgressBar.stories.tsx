import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ProgressBar } from './ProgressBar'

const meta = preview.meta({
  component: ProgressBar,
  args: { value: 340, goal: 1000, label: 'Army points' },
})

export const PartWay = meta.story({})
export const Empty = meta.story({ args: { value: 0 } })
export const Full = meta.story({ args: { value: 1000 } })

PartWay.test('reports its value to assistive technology', async ({ canvas }) => {
  await expect(canvas.getByRole('progressbar', { name: 'Army points' })).toHaveAttribute(
    'aria-valuenow',
    '340',
  )
})
