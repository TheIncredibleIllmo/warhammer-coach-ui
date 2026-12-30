import { createMemoryHistory } from '@tanstack/react-router'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { expect, it } from 'vitest'
import { failing, handlers } from '@/mocks/handlers'
import { server } from '@/mocks/setupTests'
import { createApp } from './createApp'

const open = (path: string) => render(createApp(createMemoryHistory({ initialEntries: [path] })))

it('plays a drill from the practice page to the debrief', async () => {
  const user = userEvent.setup()
  open('/practice')

  await user.click(await screen.findByRole('link', { name: /Wound rolls/ }))
  await user.click(await screen.findByRole('button', { name: '4+' }))
  expect(await screen.findByText('Not this time. It is 6+')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Next card' }))
  // The answered card slides out first, with its buttons disabled.
  await waitFor(() => expect(screen.getByRole('button', { name: '2+' })).toBeEnabled())
  await user.click(screen.getByRole('button', { name: '2+' }))
  await user.click(await screen.findByRole('button', { name: 'See results' }))

  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('1 of 2 right')
  expect(screen.getByText('Strength: 4, Toughness: 8')).toBeInTheDocument()
})

it('explains missing match sizes and loads them on retry', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/formats'))
  open('/player')

  expect(await screen.findByRole('alert')).toHaveTextContent('The match sizes did not load.')
  expect(await screen.findByRole('button', { name: 'Save settings' })).toBeInTheDocument()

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

it('plays a lesson from the home page, saves it and offers the next one', async () => {
  const user = userEvent.setup()
  open('/')

  await user.click(await screen.findByRole('link', { name: 'Start lesson' }))
  await user.click(await screen.findByRole('button', { name: '3+' }))
  await user.click(screen.getByRole('button', { name: 'Roll 5 dice' }))
  await user.click(screen.getByRole('button', { name: 'Next step' }))
  await user.click(screen.getByRole('button', { name: '2' }))

  server.use(failing('/api/lessons/:id/finish'))
  await user.click(screen.getByRole('button', { name: 'Finish lesson' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Your lesson was not saved')

  server.resetHandlers(...handlers())
  await user.click(screen.getByRole('button', { name: 'Finish lesson' }))
  expect(await screen.findByText('50 XP earned.')).toBeInTheDocument()
  expect(await screen.findByRole('link', { name: 'Next: Your first stratagems' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Practice this with cards' })).toHaveAttribute(
    'href',
    '/train?skill=wound',
  )

  await user.click(screen.getByRole('button', { name: 'Play it again' }))
  expect(await screen.findByText('Step 1 of 2')).toBeInTheDocument()
})

it('starts the lesson again with other units', async () => {
  const user = userEvent.setup()
  open('/lesson/shoot')

  await user.click(await screen.findByText('Choose other units'))
  expect(await screen.findByRole('button', { name: 'Start with these' })).toBeDisabled()
  await user.selectOptions(screen.getByLabelText('Your unit'), 'Iron Walker')
  expect(screen.getByLabelText('Weapon')).toHaveValue('Twin Cannon')
  expect(screen.getByText(/Fire Spout: not yet/)).toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText('Enemy'), 'Iron Walker')
  await user.click(screen.getByRole('button', { name: 'Start with these' }))

  expect(await screen.findByRole('region', { name: 'Enemy Iron Walker' })).toBeInTheDocument()
})

it('explains a card on request and links its lesson', async () => {
  const user = userEvent.setup()
  open('/train?skill=wound')

  await user.click(await screen.findByText('Help me'))

  expect(screen.getByText('Compare S with T. Equal is 4+.')).toBeVisible()
  expect(screen.getByRole('link', { name: 'Open the lesson' })).toHaveAttribute('href', '/lesson/shoot')
})

it('changes the language at once, asks the API for it, and keeps what the player typed', async () => {
  const user = userEvent.setup()
  const asked: string[] = []
  server.use(
    http.get('/api/*', ({ request }) => {
      asked.push(`${new URL(request.url).pathname} ${request.headers.get('Accept-Language')}`)
    }),
  )
  open('/player')
  await user.type(await screen.findByLabelText('Callsign'), ' Ana')
  expect(document.documentElement.lang).toBe('en-US')

  await user.click(screen.getByLabelText('Español (Latinoamérica)'))

  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Ajustes')
  expect(screen.getByLabelText('Apodo')).toHaveValue('Recruit Ana')
  expect(document.documentElement.lang).toBe('es-419')
  expect(document.title).toBe('Camino a 1000')
  await waitFor(() => expect(asked).toContain('/api/formats es-419'))

  await user.click(screen.getByRole('link', { name: 'Aprender' }))
  expect(await screen.findByRole('link', { name: 'Empezar lección' })).toBeInTheDocument()
  expect(asked).toContain('/api/lessons es-419')

  await user.click(screen.getByRole('link', { name: 'Ajustes' }))
  await user.clear(await screen.findByLabelText('Apodo'))
  await user.click(screen.getByRole('button', { name: 'Guardar ajustes' }))
  expect(await screen.findByText('Escribe un apodo.')).toBeInTheDocument()

  await user.click(screen.getByLabelText('English (USA)'))
  expect(screen.getByText('Enter a callsign.')).toBeInTheDocument()
})
