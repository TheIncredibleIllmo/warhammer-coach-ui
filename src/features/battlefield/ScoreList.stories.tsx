import { expect } from 'storybook/test'
import preview from '../../../.storybook/preview'
import { ScoreList } from './ScoreList'

const meta = preview.meta({ component: ScoreList })

const harbor = { when: 'End of your turn', what: 'You hold the lighthouse.', points: '3' }
const boats = { when: 'End of the battle', what: 'Each boat that is still there.', points: '2 for each' }

export const TwoWays = meta.story({ args: { scoring: [harbor, boats] } })

TwoWays.test('Shows the two scoring ways in a list.', async ({ canvas }) => {
  await expect(canvas.getByText('You hold the lighthouse.')).toBeInTheDocument()
  await expect(canvas.getByText('Each boat that is still there.')).toBeInTheDocument()
  await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
})
