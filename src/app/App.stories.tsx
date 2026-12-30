import { createMemoryHistory } from '@tanstack/react-router'
import { expect, fireEvent } from 'storybook/test'
import { failing, loading } from '@/mocks/handlers'
import preview from '../../.storybook/preview'
import { createApp } from './createApp'

const Page = ({ path }: { path: string }) => createApp(createMemoryHistory({ initialEntries: [path] }))

const meta = preview.meta({
  title: 'Pages',
  component: Page,
  args: { path: '/' },
  parameters: { layout: 'fullscreen' },
})

export const Home = meta.story({})
export const HomeLoading = meta.story({
  beforeEach: ({ msw }) => msw.use(loading('/api/training/progress')),
})
export const HomeOffline = meta.story({
  beforeEach: ({ msw }) => msw.use(failing('/api/training/progress')),
})
export const Drill = meta.story({ args: { path: '/train' } })
export const Duel = meta.story({ args: { path: '/duel' } })
export const DuelOffline = meta.story({
  args: { path: '/duel' },
  beforeEach: ({ msw }) => msw.use(failing('/api/training/duel')),
})
export const Settings = meta.story({ args: { path: '/player' } })

Home.test('shows the army and every drill', async ({ canvas }) => {
  await expect(await canvas.findByRole('heading', { level: 1 })).toHaveTextContent(
    '340of 1000 points fielded',
  )
  await expect(canvas.getByRole('link', { name: /Wound rolls/ })).toBeVisible()
})

HomeOffline.test('explains the failure', async ({ canvas }) => {
  await expect(await canvas.findByRole('alert')).toHaveTextContent('Your progress did not load')
})

Drill.test('plays with the keyboard only', async ({ canvas, userEvent }) => {
  await canvas.findByText('What do you need to wound?')
  await userEvent.keyboard('5')
  await expect(await canvas.findByText('Right. Streak 1')).toBeVisible()
  await userEvent.keyboard('{Enter}')
  await expect(await canvas.findByText('Can it charge this turn?')).toBeVisible()
})

Duel.test('guesses and rolls the dice', async ({ canvas, userEvent }) => {
  await canvas.findByRole('heading', { level: 1, name: 'How many wounds get through?' })
  const slider = canvas.getByRole('slider', { name: 'Your guess' })
  await fireEvent.change(slider, { target: { value: '2' } })
  await userEvent.click(canvas.getByRole('button', { name: 'Roll the dice' }))
  await expect(await canvas.findByText('3 got through. The average is 1.7.')).toBeVisible()
  await expect(canvas.getByText('Close call! 15 XP')).toBeVisible()
  await expect(canvas.getByRole('button', { name: 'Next duel' })).toBeVisible()
})

DuelOffline.test('explains the failure', async ({ canvas }) => {
  await expect(await canvas.findByRole('alert')).toHaveTextContent(
    'The duel did not load. Check that the API is running.',
  )
})
