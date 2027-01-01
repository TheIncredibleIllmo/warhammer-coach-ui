import { expect, within } from 'storybook/test'
import { battlefield } from '@/mocks/battlefield'
import preview from '../../../.storybook/preview'
import { MatchupCard } from './MatchupCard'

const [withExample, withoutExample] = battlefield.matchups
if (!withExample || !withoutExample) {
  throw new Error('The battlefield mock must include both matchups.')
}

const meta = preview.meta({ component: MatchupCard })

export const WithExample = meta.story({ args: { matchup: withExample } })
export const WithoutExample = meta.story({ args: { matchup: withoutExample } })

WithExample.test('Shows Quiet Night as the mission heading', async ({ canvas }) => {
  await expect(canvas.getByRole('heading', { name: 'Quiet Night' })).toBeInTheDocument()
})

WithExample.test('Shows the scoring example', async ({ canvas }) => {
  await expect(canvas.getByText('You hold the lighthouse and keep two boats: 7 points.')).toBeInTheDocument()
})

WithExample.test('Shows a heading for each table', async ({ canvas }) => {
  await expect(canvas.getByRole('heading', { name: 'Table 1: Long Pier' })).toBeInTheDocument()
  await expect(canvas.getByRole('heading', { name: 'Table 2: Foggy Bay' })).toBeInTheDocument()
})

WithExample.test('Omits the unit list when the table has no home distance', async ({ canvas }) => {
  const table = canvas.getByRole('region', { name: 'Table 2: Foggy Bay' })
  await expect(within(table).queryByRole('list')).not.toBeInTheDocument()
})

WithoutExample.test('Omits the example label when the mission has no example', async ({ canvas }) => {
  await expect(canvas.queryByText('Example')).not.toBeInTheDocument()
})
