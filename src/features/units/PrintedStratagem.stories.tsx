import { expect } from 'storybook/test'
import { other, yours } from '@/mocks/codex'
import preview from '../../../.storybook/preview'
import { PrintedStratagem } from './PrintedStratagem'

const meta = preview.meta({
  component: PrintedStratagem,
  decorators: [
    (Story) => (
      <ul>
        <Story />
      </ul>
    ),
  ],
})

if (!yours.stratagems[1] || !other.stratagems[0]) {
  throw new Error('The uncertain-cost and missing-cost stratagem fixtures are required.')
}

export const NotCertain = meta.story({ args: { stratagem: yours.stratagems[1] } })

export const CostMissing = meta.story({ args: { stratagem: other.stratagems[0] } })

NotCertain.test('Shows the printed cost with a warning when the cost is uncertain.', async ({ canvas }) => {
  await expect(canvas.getByText('1 CP')).toBeInTheDocument()
  await expect(canvas.getByText('Cost not readable on the photo. Check your codex.')).toBeInTheDocument()
})

CostMissing.test('Shows a question mark when the cost is missing.', async ({ canvas }) => {
  await expect(canvas.getByText('? CP')).toBeInTheDocument()
})
