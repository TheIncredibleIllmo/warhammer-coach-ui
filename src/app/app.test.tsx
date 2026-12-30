import { createMemoryHistory } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { failing } from '@/mocks/handlers'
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
  await user.click(await screen.findByRole('button', { name: 'No' }))
  await user.click(await screen.findByRole('button', { name: 'See results' }))

  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('1/2')
  expect(screen.getByText('Strength: 4, Toughness: 8')).toBeInTheDocument()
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
