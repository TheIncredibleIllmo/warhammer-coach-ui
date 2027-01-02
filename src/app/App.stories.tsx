import { createMemoryHistory } from '@tanstack/react-router'
import { expect } from 'storybook/test'
import { failing, loading } from '@/mocks/handlers'
import preview from '../../.storybook/preview'
import { createApp } from './createApp'
import { usePreferences } from './preferences'

const Page = ({ path }: { path: string }) => createApp(createMemoryHistory({ initialEntries: [path] }))

const meta = preview.meta({
  title: 'Pages',
  component: Page,
  args: { path: '/' },
  parameters: { layout: 'fullscreen' },
})

export const Home = meta.story({})
export const HomeLoading = meta.story({ beforeEach: ({ msw }) => msw.use(loading('/api/lessons')) })
export const HomeOffline = meta.story({ beforeEach: ({ msw }) => msw.use(failing('/api/lessons')) })
export const Lesson = meta.story({ args: { path: '/lesson/shoot' } })
export const LessonOffline = meta.story({
  args: { path: '/lesson/shoot' },
  beforeEach: ({ msw }) => msw.use(failing('/api/lessons/:id')),
})
export const Practice = meta.story({ args: { path: '/practice' } })
export const PracticeOffline = meta.story({
  args: { path: '/practice' },
  beforeEach: ({ msw }) => msw.use(failing('/api/training/progress')),
})
export const Drill = meta.story({ args: { path: '/train' } })
export const Stratagems = meta.story({ args: { path: '/stratagems' } })
export const StratagemsOffline = meta.story({
  args: { path: '/stratagems' },
  beforeEach: ({ msw }) => msw.use(failing('/api/stratagems')),
})
export const Settings = meta.story({ args: { path: '/player' } })

/** Spanish is longer, so the pages are checked in it too. */
const useSpanish = () => {
  usePreferences.setState({ language: 'es-419' })
}

export const HomeSpanish = meta.story({ args: { path: '/' }, beforeEach: useSpanish })
export const LessonSpanish = meta.story({ args: { path: '/lesson/shoot' }, beforeEach: useSpanish })
export const PracticeSpanish = meta.story({ args: { path: '/practice' }, beforeEach: useSpanish })
export const DrillSpanish = meta.story({ args: { path: '/train' }, beforeEach: useSpanish })
export const StratagemsSpanish = meta.story({ args: { path: '/stratagems' }, beforeEach: useSpanish })
export const SettingsSpanish = meta.story({ args: { path: '/player' }, beforeEach: useSpanish })

Home.test('opens with the next lesson', async ({ canvas }) => {
  await expect(await canvas.findByRole('heading', { level: 1 })).toHaveTextContent('Shooting phase')
  await expect(canvas.getByRole('progressbar', { name: 'Lessons done' })).toHaveAttribute(
    'aria-valuenow',
    '1',
  )
})

HomeOffline.test('explains the failure', async ({ canvas }) => {
  await expect(await canvas.findByRole('alert')).toHaveTextContent('Your lessons did not load')
})

LessonOffline.test('explains the failure', async ({ canvas }) => {
  await expect(await canvas.findByRole('alert')).toHaveTextContent('This lesson did not load')
})

Practice.test('shows the army and every subject', async ({ canvas }) => {
  await expect(await canvas.findByText('of 1000 practice points', { exact: false })).toHaveTextContent(
    '340 of 1000 practice points',
  )
  await expect(canvas.getByRole('link', { name: /Wound rolls/ })).toBeVisible()
})

PracticeOffline.test('explains the failure', async ({ canvas }) => {
  await expect(await canvas.findByRole('alert')).toHaveTextContent('Your progress did not load')
})

Drill.test('plays with the keyboard only', async ({ canvas, userEvent }) => {
  await canvas.findByText('What do you need to wound?')
  await userEvent.keyboard('5')
  await expect(await canvas.findByText('Right. Streak 1')).toBeVisible()
  await userEvent.keyboard('{Enter}')
  await expect(await canvas.findByText('Can it charge this turn?')).toBeVisible()
})

Stratagems.test('groups them in the order to learn, and opens one', async ({ canvas, userEvent }) => {
  const headings = await canvas.findAllByRole('heading', { level: 2 })
  await expect(headings.map((heading) => heading.textContent)).toEqual([
    'Start with these',
    'Learn these next',
    'Practice detachment',
  ])
  await userEvent.click(canvas.getByText('Smokescreen'))
  await expect(canvas.getByText('Iron Walker.', { exact: false })).toBeVisible()
})

StratagemsOffline.test('explains the failure', async ({ canvas }) => {
  await expect(await canvas.findByRole('alert')).toHaveTextContent('The stratagems did not load')
})

HomeSpanish.test('shows the start button in Spanish', async ({ canvas }) => {
  await expect(await canvas.findByRole('link', { name: 'Empezar lección' })).toBeVisible()
})

SettingsSpanish.test('shows the form in Spanish', async ({ canvas }) => {
  await expect(await canvas.findByRole('button', { name: 'Guardar ajustes' })).toBeVisible()
})
