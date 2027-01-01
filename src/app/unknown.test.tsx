import { createMemoryHistory } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { failing } from '@/mocks/handlers'
import { server } from '@/mocks/setupTests'
import { createApp } from './createApp'

const open = (path: string) => render(createApp(createMemoryHistory({ initialEntries: [path] })))

it('tells the player when a unit is missing, without offering to try again', async () => {
  open('/units/nobody')

  expect(
    await screen.findByText(
      'This unit is not in your army. Go back and pick one from the list.',
      {},
      { timeout: 10_000 },
    ),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'All units' })).toHaveAttribute('href', '/units')
  expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
})

it('tells the player when a lesson is missing, without offering to try again', async () => {
  open('/lesson/nobody')

  expect(
    await screen.findByText(
      'Your army can’t play this lesson. Go back and pick one from the list.',
      {},
      { timeout: 10_000 },
    ),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'All lessons' })).toHaveAttribute('href', '/')
  expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument()
})

it('still offers to try again when a unit fails to load', async () => {
  server.use(failing('/api/army/units/iron-walker'))
  open('/units/iron-walker')

  expect(
    await screen.findByText(
      'This unit did not load. The app’s server isn’t answering. Tap Try again.',
      {},
      { timeout: 10_000 },
    ),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
})
