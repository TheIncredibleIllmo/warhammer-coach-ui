import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { HttpResponse, http } from 'msw'
import { type ReactNode, useState } from 'react'
import { expect, fn } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import { lessons, shootLesson } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { LessonDone } from './LessonDone'

function WithProviders({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }))
  const [router] = useState(() =>
    createRouter({
      routeTree: createRootRoute({ component: () => <>{children}</> }),
      history: createMemoryHistory(),
    }),
  )
  return (
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

const meta = preview.meta({
  component: LessonDone,
  args: { onAgain: fn() },
  decorators: [
    (Story) => (
      <WithProviders>
        <Story />
      </WithProviders>
    ),
  ],
})

export const FirstTime = meta.story({
  args: { lesson: shootLesson, reward: { firstTime: true, xpEarned: 50 } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: 'Lesson done: Shooting phase' })).toBeVisible()
    await expect(canvas.getByText('50 XP earned.')).toBeVisible()
    await expect(await canvas.findByRole('link', { name: 'Next: Your first stratagems' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Practice this with cards' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Play it again' })).toBeVisible()
  },
})

export const AgainAllDoneSpanish = meta.story({
  args: {
    lesson: {
      ...shootLesson,
      title: 'Cómo disparar y resolver el daño contra unidades resistentes',
    },
    reward: { firstTime: false, xpEarned: 10 },
  },
  beforeEach: ({ msw }) => {
    usePreferences.setState({ language: 'es-419' })
    msw.use(
      http.get('/api/lessons', () => HttpResponse.json(lessons.map((item) => ({ ...item, done: true })))),
    )
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('heading', {
        name: 'Lección terminada: Cómo disparar y resolver el daño contra unidades resistentes',
      }),
    ).toBeVisible()
    await expect(canvas.getByText('Ganaste 10 XP por repetirla.')).toBeVisible()
    await expect(await canvas.findByRole('link', { name: 'Todas las lecciones' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Practicar esto con cartas' })).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Jugarla otra vez' })).toBeVisible()
  },
})
