import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { expect } from 'storybook/test'
import type { LessonSummary } from '@/api/client'
import { usePreferences } from '@/app/preferences'
import { lessons } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { LessonRow } from './LessonRow'

const first = lessons[0] as LessonSummary
const second = lessons[1] as LessonSummary
const third = lessons[2] as LessonSummary

function WithRouter({ children }: { children: ReactNode }) {
  const [router] = useState(() =>
    createRouter({
      routeTree: createRootRoute({ component: () => <>{children}</> }),
      history: createMemoryHistory(),
    }),
  )
  return <RouterProvider router={router} />
}

const meta = preview.meta({
  component: LessonRow,
  decorators: [
    (Story) => (
      <WithRouter>
        <ul>
          <Story />
        </ul>
      </WithRouter>
    ),
  ],
})

export const NotStarted = meta.story({
  args: { lesson: third, number: 3, next: false },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: /Your first stratagems/ })).toBeVisible()
    await expect(canvas.getByText('3')).toBeVisible()
    await expect(canvas.queryByText('Next')).toBeNull()
    await expect(canvas.queryByText('Done')).toBeNull()
  },
})

export const Next = meta.story({
  args: { lesson: second, number: 2, next: true },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: /Shooting phase/ })).toBeVisible()
    await expect(canvas.getByText('Next')).toBeVisible()
    await expect(canvas.queryByText('Done')).toBeNull()
  },
})

export const HalfwaySpanish = meta.story({
  args: {
    lesson: {
      ...second,
      title: 'Cómo funciona la fase de disparo contra unidades en cobertura',
      pitch: 'Un ataque y una tirada de dados a la vez.',
      halfway: { step: 2, steps: 5 },
    },
    number: 2,
    next: true,
  },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('link', {
        name: /Cómo funciona la fase de disparo contra unidades en cobertura/,
      }),
    ).toBeVisible()
    await expect(canvas.getByText('Paso 2 de 5')).toBeVisible()
    await expect(canvas.queryByText('Sigue')).toBeNull()
    await expect(canvas.queryByText('Lista')).toBeNull()
  },
})

export const Done = meta.story({
  args: { lesson: first, number: 1, next: false },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: /How a turn works/ })).toBeVisible()
    await expect(canvas.getByText('Done')).toBeVisible()
    await expect(canvas.getByText('✓')).toBeVisible()
    await expect(canvas.queryByText('Next')).toBeNull()
  },
})
