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

const [crowd, crane] = opponent.units
if (!crowd || !crane) {
  throw new Error('The opponent mock must include both Tide Crew and Harbor Crane.')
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

Crowd.test('Shows the crowd summary and first answer', async ({ canvas }) => {
  const card = canvas.getByRole('article', { name: 'Tide Crew' })
  await expect(within(card).getByText('20 models, 20 wounds in total')).toBeInTheDocument()
  await expect(within(card).getByText('Most damage on average')).toBeInTheDocument()
  await expect(
    within(card).getByRole('link', { name: 'Try this attack: Line Squad against Tide Crew' }),
  ).toBeInTheDocument()
})

CraneWithTwoAnswers.test('Shows the lit stat and both answers', async ({ canvas }) => {
  const card = canvas.getByRole('article', { name: 'Harbor Crane' })
  const [lit] = within(card).getAllByText('10')
  await expect(lit).toBeVisible()
  await expect(within(card).getByText('Most damage on average')).toBeInTheDocument()
  await expect(within(card).getByText('Also strong')).toBeInTheDocument()
})
