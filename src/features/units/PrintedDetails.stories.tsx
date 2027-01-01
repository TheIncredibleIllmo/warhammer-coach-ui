import { expect } from 'storybook/test'
import { yours } from '@/mocks/codex'
import preview from '../../../.storybook/preview'
import { PrintedDetails } from './PrintedDetails'

const meta = preview.meta({ component: PrintedDetails })

if (!yours.stratagems[0]) {
  throw new Error('A stratagem fixture is required.')
}

export const AllParts = meta.story({ args: { stratagem: yours.stratagems[0] } })

AllParts.test('Shows the printed target and effect.', async ({ canvas }) => {
  await expect(canvas.getByText('One friendly WALKER unit.')).toBeInTheDocument()
  await expect(canvas.getByText('That unit polishes its lamps.')).toBeInTheDocument()
})
