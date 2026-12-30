import { createMemoryHistory } from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { failing, handlers } from '@/mocks/handlers'
import { server } from '@/mocks/setupTests'
import { createApp } from './createApp'

const open = (path: string) => render(createApp(createMemoryHistory({ initialEntries: [path] })))

it('plays a drill from the home page to the debrief', async () => {
  const user = userEvent.setup()
  open('/')

  await user.click(await screen.findByRole('link', { name: /Wound rolls/ }))
  await user.click(await screen.findByRole('button', { name: '4+' }))
  expect(await screen.findByText('Not this time. It is 6+')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Next card' }))
  // The answered card slides out first, with its buttons disabled.
  await waitFor(() => expect(screen.getByRole('button', { name: '2+' })).toBeEnabled())
  await user.click(screen.getByRole('button', { name: '2+' }))
  await user.click(await screen.findByRole('button', { name: 'See results' }))

  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('1/2')
  expect(screen.getByText('Strength: 4, Toughness: 8')).toBeInTheDocument()
})

it('explains missing match sizes and loads them on retry', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/formats'))
  open('/')

  expect(await screen.findByRole('alert')).toHaveTextContent('The match sizes did not load.')
  expect(screen.getByRole('heading', { name: 'Pick a drill' })).toBeInTheDocument()

  server.resetHandlers(...handlers())
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByText('Incursion')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('lets the player answer again when saving failed', async () => {
  const user = userEvent.setup()
  open('/train')
  const option = await screen.findByRole('button', { name: '6+' })
  server.use(failing('/api/training/answers'))

  await user.click(option)

  expect(await screen.findByRole('alert')).toHaveTextContent('That answer was not saved')
  expect(screen.getByRole('button', { name: '6+' })).toBeEnabled()
})

it('confirms saved settings', async () => {
  const user = userEvent.setup()
  open('/player')

  await user.click(await screen.findByRole('button', { name: 'Save settings' }))

  expect(await screen.findByText('✓ Settings saved.')).toBeInTheDocument()
})

it('plays a dice duel and moves to the next duel', async () => {
  const user = userEvent.setup()
  open('/duel')

  await screen.findByRole('heading', { level: 1, name: 'How many wounds get through?' })
  const slider = screen.getByRole('slider', { name: 'Your guess' })
  fireEvent.change(slider, { target: { value: '2' } })
  await user.click(screen.getByRole('button', { name: 'Roll the dice' }))

  expect(await screen.findByText('3 got through. The average is 1.7.')).toBeInTheDocument()
  expect(screen.getByText('Close call! 15 XP')).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Hit' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Wound' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Save' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Next duel' }))

  expect(await screen.findByText('5+')).toBeInTheDocument()
  expect(screen.queryByText('No save possible')).not.toBeInTheDocument()
  expect(screen.getByRole('slider', { name: 'Your guess' })).toHaveValue('0')
})

it('lets the player retry when the duel does not load', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/training/duel'))
  open('/duel')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'The duel did not load. Check that the API is running.',
  )

  server.resetHandlers(...handlers())
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(
    await screen.findByRole('heading', { level: 1, name: 'How many wounds get through?' }),
  ).toBeInTheDocument()
})

it('keeps the guess and lets the player retry when the roll fails', async () => {
  const user = userEvent.setup()
  open('/duel')

  await screen.findByRole('heading', { level: 1, name: 'How many wounds get through?' })
  fireEvent.change(screen.getByRole('slider', { name: 'Your guess' }), { target: { value: '2' } })
  server.use(failing('/api/training/duel/rolls'))
  await user.click(screen.getByRole('button', { name: 'Roll the dice' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('The dice did not roll. Try again.')
  expect(screen.getByRole('slider', { name: 'Your guess' })).toHaveValue('2')

  server.resetHandlers(...handlers())
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByText('3 got through. The average is 1.7.')).toBeInTheDocument()
})
