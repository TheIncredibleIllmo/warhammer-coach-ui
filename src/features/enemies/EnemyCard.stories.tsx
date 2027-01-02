import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, within } from 'storybook/test'
import { opponent } from '@/mocks/opponents'
import preview from '../../../.storybook/preview'
import { EnemyCard } from './EnemyCard'

const [crowd, crane, ship] = opponent.units
if (!crowd || !crane || !ship) {
  throw new Error('The opponent mock must include Tide Crew, Harbor Crane, and Ghost Ship.')
}

const meta = preview.meta({
  component: EnemyCard,
  decorators: [
    (Story) => {
      const rootRoute = createRootRoute({ component: () => <Outlet /> })
      const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Story })
      const router = createRouter({
        routeTree: rootRoute.addChildren([indexRoute]),
        history: createMemoryHistory({ initialEntries: ['/'] }),
      })
      return <RouterProvider router={router} />
    },
  ],
})

export const Crowd = meta.story({ args: { enemy: crowd } })
export const CraneWithTwoAnswers = meta.story({ args: { enemy: crane } })
export const ShipWithoutAnswers = meta.story({ args: { enemy: ship } })

Crowd.test('Shows the crowd summary and opens to show the first answer', async ({ canvas, userEvent }) => {
  const card = canvas.getByRole('article', { name: 'Tide Crew' })
  await expect(within(card).getByText('20 models, 20 wounds in total')).toBeInTheDocument()
  await expect(within(card).getByText('Your best answer: Line Squad')).toBeVisible()
  await expect(within(card).getByText('Most damage on average')).not.toBeVisible()

  await userEvent.click(within(card).getByText('Your best answer: Line Squad'))

  await expect(within(card).getByText('Most damage on average')).toBeInTheDocument()
  const link = within(card).getByRole('link', {
    name: 'Practice with one weapon: Long Rifle. Line Squad against Tide Crew',
  })
  await expect(link).toBeVisible()
  await expect(link).toHaveTextContent('Practice with one weapon: Long Rifle')
})

CraneWithTwoAnswers.test('Shows the lit stat and both answers', async ({ canvas, userEvent }) => {
  const card = canvas.getByRole('article', { name: 'Harbor Crane' })
  await userEvent.click(within(card).getByText('Harbor Crane'))
  const [lit] = within(card).getAllByText('10')
  await expect(lit).toBeVisible()
  await expect(within(card).getByText('toughness')).toBeVisible()
  await expect(within(card).getByText('Most damage on average')).toBeInTheDocument()
  await expect(within(card).getByText('Also strong')).toBeInTheDocument()
})

CraneWithTwoAnswers.test('Shows the weapons when details open', async ({ canvas, userEvent }) => {
  const card = within(canvas.getByRole('article', { name: 'Harbor Crane' }))
  await userEvent.click(card.getByText('Harbor Crane'))
  await userEvent.click(card.getByText('All its numbers and weapons'))

  const weapons = within(card.getByRole('list', { name: 'Its weapons' }))
  await expect(weapons.getByText('Winch Gun')).toBeVisible()
})

ShipWithoutAnswers.test('Shows the short message when there are no answers', async ({ canvas }) => {
  const card = within(canvas.getByRole('article', { name: 'Ghost Ship' }))
  await expect(card.getByText('We have no best answer for it yet')).toBeVisible()
  await expect(card.getByText(/We could not work out/)).not.toBeVisible()
})
