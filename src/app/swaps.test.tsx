import { createMemoryHistory } from '@tanstack/react-router'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { failing, handlers } from '@/mocks/handlers'
import { server } from '@/mocks/setupTests'
import { createApp } from './createApp'

const open = (path: string) => render(createApp(createMemoryHistory({ initialEntries: [path] })))
const ideas = { level: 2, name: 'Ideas for your list' }

it('shows ideas as soon as the player pastes a list, and none for the practice army', async () => {
  const user = userEvent.setup()
  open('/list')

  await user.type(await screen.findByLabelText('Army list text'), 'Iron Vanguard (990 Points)')
  expect(screen.queryByRole('heading', ideas)).not.toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Use this list' }))

  expect(await screen.findByRole('heading', ideas)).toBeInTheDocument()
  expect(screen.getByText('Change 1 × Long Rifle to Rail Lance')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Stop using this list' }))
  await user.click(screen.getByRole('button', { name: 'Yes, stop' }))
  expect(await screen.findByRole('heading', { level: 2, name: 'Practice army' })).toBeInTheDocument()
  await waitFor(() => expect(screen.queryByRole('heading', ideas)).not.toBeInTheDocument())
})

it('keeps the list when only the ideas fail, and lets the player try again', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/army/swaps'))
  open('/list')

  expect(await screen.findByRole('heading', { level: 2, name: 'Practice army' })).toBeInTheDocument()
  expect(await screen.findByRole('alert')).toHaveTextContent('The ideas for your list did not load.')
  const retry = screen.getByRole('button', { name: 'Try again' })
  server.resetHandlers(...handlers())
  await user.click(retry)

  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
})
