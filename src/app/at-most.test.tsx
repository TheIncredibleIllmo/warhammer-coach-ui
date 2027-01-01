import { createMemoryHistory } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { expect, it } from 'vitest'
import type { Lesson } from '@/api/client'
import { turnLesson } from '@/mocks/lessons'
import { server } from '@/mocks/setupTests'
import { createApp } from './createApp'
import { usePreferences } from './preferences'

const lesson: Lesson = {
  ...turnLesson,
  id: 'play-turn',
  atMost: 13,
  steps: [
    { title: 'Get ready', text: 'Look at the table.', rule: 'Practice rule' },
    { title: 'Move up', text: 'Walk toward the marker.', rule: 'Practice rule' },
    { title: 'Look back', text: 'See where you ended up.', rule: 'Practice rule' },
  ],
}

const open = (path: string) => render(createApp(createMemoryHistory({ initialEntries: [path] })))
const openLesson = (data = lesson) => {
  server.use(http.get('/api/lessons/play-turn', () => HttpResponse.json(data)))
  open('/lesson/play-turn')
}

it('shows the most steps the lesson can have on the first step', async () => {
  openLesson()

  expect(await screen.findByText('Step 1 of at most 13')).toBeInTheDocument()
  expect(screen.queryByText(/of 3/)).not.toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Steps' })).toHaveAttribute('aria-valuemax', '13')
})

it('shows the real step count and a full bar on the last step', async () => {
  const user = userEvent.setup()
  openLesson()

  await user.click(await screen.findByRole('button', { name: 'Next step' }))
  expect(screen.getByText('Step 2 of at most 13')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Next step' }))

  expect(screen.getByText('Step 3 of 3')).toBeInTheDocument()
  const bar = screen.getByRole('progressbar', { name: 'Steps' })
  expect(bar).toHaveAttribute('aria-valuemax', '3')
  expect(bar).toHaveAttribute('aria-valuenow', '3')
})

it('shows the maximum in the featured lesson and lesson list on the home page', async () => {
  server.use(
    http.get('/api/lessons', () =>
      HttpResponse.json([
        {
          id: lesson.id,
          title: lesson.title,
          pitch: 'Try a turn.',
          drill: lesson.drill,
          done: false,
          halfway: { step: 2, steps: 3, atMost: 13 },
        },
      ]),
    ),
  )
  open('/')

  expect(await screen.findAllByText('Step 2 of at most 13')).toHaveLength(2)
  expect(screen.queryByText(/of 3/)).not.toBeInTheDocument()
})

it('shows the real step count when atMost is null', async () => {
  openLesson({ ...lesson, atMost: null })

  expect(await screen.findByText('Step 1 of 3')).toBeInTheDocument()
})

it('shows the most steps the lesson can have in Spanish', async () => {
  usePreferences.setState({ language: 'es-419' })
  openLesson()

  expect(await screen.findByText('Paso 1 de 13 como máximo')).toBeInTheDocument()
})
