import { expect, within } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import { noSwaps, savedSwaps } from '@/mocks/data'
import preview from '../../../.storybook/preview'
import { SwapIdeas } from './SwapIdeas'

const meta = preview.meta({ component: SwapIdeas, args: { ideas: savedSwaps } })

export const Ideas = meta.story({})
export const OnPhone = meta.story({ globals: { viewport: { value: 'mobile1' } } })
export const Spanish = meta.story({
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
export const Prices = meta.story({
  args: {
    ideas: {
      spare: null,
      swaps: savedSwaps.swaps.flatMap((swap) => [
        { ...swap, unitId: `${swap.unitId}-free`, points: 0 },
        { ...swap, unitId: `${swap.unitId}-back`, points: -5 },
      ]),
    },
  },
})
export const None = meta.story({ args: { ideas: noSwaps } })

Ideas.test('says what to change, what it costs and why', async ({ canvas }) => {
  await expect(canvas.getByRole('heading', { level: 2, name: 'Ideas for your list' })).toBeVisible()
  await expect(
    canvas.getByText(/^You still have 10 points to spend\. An idea with a price fits on its own/),
  ).toBeVisible()

  const lance = within(canvas.getByRole('article', { name: 'Line Squad' }))
  await expect(lance.getByText('Change 1 × Long Rifle to Rail Lance')).toBeVisible()
  await expect(lance.getByText('Costs 10 points')).toBeVisible()
  await expect(lance.getByText(/^Better against an armored squad/)).toBeVisible()
  await expect(
    lance.getByText('These numbers leave out an ability: RAPID FIRE 1. The real damage can be higher.'),
  ).toBeVisible()

  const rocket = within(canvas.getByRole('article', { name: 'Vanguard Walker' }))
  await expect(rocket.getByText('Add 1 × Shoulder Rocket')).toBeVisible()
  await expect(rocket.getByText('Look up the price in the official app')).toBeVisible()
  await expect(rocket.queryByText(/leave out/)).toBeNull()
  await expect(rocket.getByText(/^Careful: You can fire the Shoulder Rocket only once/)).toBeVisible()
  await expect(lance.queryByText(/Careful/)).toBeNull()
})

Ideas.test('the table says in words what gets better and what gets worse', async ({ canvas }) => {
  const table = within(canvas.getByRole('article', { name: 'Line Squad' })).getByRole('table', {
    name: 'Average damage of these weapons in one turn',
  })
  const row = (name: RegExp) => within(table).getByRole('row', { name })
  await expect(row(/a crowd of light soldiers/)).toHaveTextContent(/10 wounds in total.*1\.5.*0\.9.*worse/)
  await expect(row(/a big vehicle/)).toHaveTextContent(/12 wounds in total.*0\.1.*2\.8.*better/)
  const rocket = within(canvas.getByRole('article', { name: 'Vanguard Walker' }))
  await expect(rocket.getByRole('row', { name: /a crowd of light soldiers/ })).toHaveTextContent(/same/)
})

Prices.test('a swap can be free or give points back', async ({ canvas }) => {
  await expect(canvas.getAllByText('Costs nothing')).toHaveLength(2)
  await expect(canvas.getAllByText('Gives you back 5 points')).toHaveLength(2)
  await expect(canvas.queryByText(/still have/)).toBeNull()
})

None.test('shows nothing without an idea', async ({ canvas }) => {
  await expect(canvas.queryByRole('heading')).toBeNull()
})
