import { createMemoryHistory } from '@tanstack/react-router'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { expect, it } from 'vitest'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { failing, handlers } from '@/mocks/handlers'
import { practiceOpponent } from '@/mocks/opponents'
import { server } from '@/mocks/setupTests'
import { createApp } from './createApp'

const open = (path: string) => render(createApp(createMemoryHistory({ initialEntries: [path] })))
const card = (name: string) => screen.findByRole('article', { name })

it('leads from the units to one enemy army', async () => {
  const user = userEvent.setup()
  open('/units')

  await user.click(await screen.findByRole('link', { name: 'Know your enemy' }))
  const army = await screen.findByRole('link', { name: /Dock Strike/ })
  expect(army).toHaveTextContent('A crowd that wants to reach you.')
  expect(army).toHaveTextContent('3 units')

  await user.click(army)
  expect(await screen.findByRole('heading', { level: 1, name: 'Dock Strike' })).toBeInTheDocument()
  expect(screen.getByText(/These numbers come from a fan site/)).toBeInTheDocument()
  expect(screen.getByText(/It leaves out cover and the special abilities of the enemy/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'All enemy armies' })).toHaveAttribute('href', '/enemies')
})

it('starts closed with the best answer visible and opens to show the damage', async () => {
  const user = userEvent.setup()
  open('/enemies/dockers')
  const crew = within(await card('Tide Crew'))

  expect(crew.getByText('20 models, 20 wounds in total')).toBeInTheDocument()
  const bestAnswer = crew.getByText('Your best answer: Line Squad')
  expect(bestAnswer).toBeVisible()
  expect(bestAnswer.closest('details')).not.toHaveAttribute('open')

  await user.click(bestAnswer)

  expect(bestAnswer.closest('details')).toHaveAttribute('open')
  expect(crew.getByText('There are many of them. Use weapons with many attacks.')).toBeInTheDocument()
  expect(crew.getByText('Most damage on average')).toBeInTheDocument()
  expect(
    crew.getByText(
      'On average, Line Squad removes 7 of this enemy’s 20 wounds in one turn, when it shoots with all its guns.',
    ),
  ).toBeInTheDocument()
  expect(crew.getByRole('link', { name: 'Its job in your plan: Hold' })).toHaveAttribute('href', '/plan')
  expect(crew.queryByText(/It can do even more/)).not.toBeInTheDocument()
  expect(crew.queryByText('Also strong')).not.toBeInTheDocument()
})

it('keeps the numbers and the abilities folded', async () => {
  const user = userEvent.setup()
  open('/enemies/dockers')
  const crew = within(await card('Tide Crew'))
  await user.click(crew.getByText('Tide Crew'))
  expect(crew.getByText('How far the unit moves.')).not.toBeVisible()

  await user.click(crew.getByText('All its numbers and weapons'))

  expect(crew.getByText('How far the unit moves.')).toBeVisible()
  expect(crew.getByText('Sea Legs')).toBeVisible()
})

it('shows what the weapons of an enemy do to you', async () => {
  const user = userEvent.setup()
  open('/enemies/dockers')
  const crane = within(await card('Harbor Crane'))
  await user.click(crane.getByText('Harbor Crane'))
  await user.click(crane.getByText('All its numbers and weapons'))

  const [gun, hook] = within(crane.getByRole('list', { name: 'Its weapons' })).getAllByRole('listitem')
  expect(gun).toHaveTextContent('Winch Gun')
  expect(gun).toHaveTextContent('Up to 36" away')
  expect(gun).toHaveTextContent(
    'D6 (roll 1 dice from 1 to 6) attacks, strength 9, makes your save 2 worse, damage D3+1 (roll 1 dice from 1 to 3, then add 1)',
  )
  expect(hook).toHaveTextContent('In combat')

  const crew = within(await card('Tide Crew'))
  await user.click(crew.getByText('Tide Crew'))
  await user.click(crew.getByText('All its numbers and weapons'))
  expect(crew.getByText('20 × Boat Hook')).toBeVisible()
  expect(crew.getByText('2 attacks, strength 3, does not weaken armor, damage 1')).toBeVisible()

  const ship = within(await card('Ghost Ship'))
  await user.click(ship.getByText('Ghost Ship'))
  await user.click(ship.getByText('All its numbers and weapons'))
  expect(ship.queryByRole('list', { name: 'Its weapons' })).not.toBeInTheDocument()
})

it('shows the number behind a danger without opening the numbers', async () => {
  const user = userEvent.setup()
  open('/enemies/dockers')
  const crane = within(await card('Harbor Crane'))
  await user.click(crane.getByText('Harbor Crane'))

  const [lit] = crane.getAllByText('10')
  expect(lit).toBeVisible()
  expect(crane.getByText('toughness')).toBeVisible()
})

it('names a second unit and what the average leaves out', async () => {
  const user = userEvent.setup()
  open('/enemies/dockers')
  const crane = within(await card('Harbor Crane'))
  await user.click(crane.getByText('Harbor Crane'))

  expect(crane.getByText('Also strong')).toBeInTheDocument()
  expect(crane.getByText(/^It can do even more/)).toBeInTheDocument()
  expect(crane.queryByText(/MELTA/)).not.toBeInTheDocument()
})

it('opens the lesson with both units, only when it can show the weapon', async () => {
  const user = userEvent.setup()
  open('/enemies/dockers')
  const crane = within(await card('Harbor Crane'))
  await user.click(crane.getByText('Harbor Crane'))
  expect(crane.queryByRole('link', { name: /Shield Squad against Harbor Crane/ })).not.toBeInTheDocument()

  const link = crane.getByRole('link', {
    name: 'Practice with one weapon: Twin Cannon. Iron Walker against Harbor Crane',
  })
  const url = new URL(link.getAttribute('href') ?? '', 'http://app')
  expect(url.pathname).toBe('/lesson/shoot')
  expect(Object.fromEntries(url.searchParams)).toEqual({
    unit: 'iron-walker',
    weapon: 'Twin Cannon',
    target: 'dockers:harbor-crane',
  })

  await user.click(link)
  expect(await screen.findByRole('region', { name: 'Enemy Harbor Crane' })).toBeInTheDocument()
  expect(await screen.findByRole('region', { name: 'Your Iron Walker' })).toBeInTheDocument()
  expect((await screen.findAllByText('Twin Cannon')).length).toBeGreaterThan(0)
})

it('says it does not know an army that is not there, without blaming the server', async () => {
  open('/enemies/nobody')

  expect(
    await screen.findByText(
      'We do not know this army. Go back and pick one from the list.',
      {},
      { timeout: 10_000 },
    ),
  ).toBeInTheDocument()
  expect(screen.queryByText(/server isn’t answering/)).not.toBeInTheDocument()
})

it('summarizes the lack of answers and explains it when opened', async () => {
  const user = userEvent.setup()
  open('/enemies/dockers')
  const ship = within(await card('Ghost Ship'))

  expect(ship.getByText('1 model, 1 wound in total')).toBeInTheDocument()
  const noAnswer = ship.getByText('We have no best answer for it yet')
  expect(noAnswer).toBeVisible()
  expect(noAnswer.closest('details')).not.toHaveAttribute('open')

  await user.click(noAnswer)

  expect(ship.getByText(/We could not work out/)).toBeInTheDocument()
})

it('does not promise a wound when the average is lower', () => {
  const answer = { name: 'Line Squad', melee: false, wounds: 0, of: 12 }

  expect(en.enemies.usually(answer)).toBe(
    'On average, Line Squad removes less than 1 of this enemy’s 12 wounds in one turn, when it shoots with all its guns.',
  )
  expect(es.enemies.usually(answer)).toBe(
    'En promedio, Line Squad le quita menos de 1 de sus 12 heridas en un turno, al disparar con todas sus armas.',
  )
})

it('says that the practice opponent is invented, and not that it comes from a fan site', async () => {
  server.use(http.get('/api/opponents/:id', () => HttpResponse.json(practiceOpponent)))
  open('/enemies/practice')

  expect(await screen.findByText(/This army is invented/)).toBeInTheDocument()
  expect(screen.queryByText(/fan site/)).not.toBeInTheDocument()
})

it('loads the enemies again after a failure', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/opponents'))
  open('/enemies')
  expect(await screen.findByRole('alert')).toHaveTextContent('The enemy armies did not load.')

  server.resetHandlers(...handlers())
  await user.click(screen.getByRole('button', { name: 'Try again' }))

  expect(await screen.findByRole('link', { name: /Dock Strike/ })).toBeInTheDocument()
})

it('offers enemy units in the attack lesson, apart from your own', async () => {
  const user = userEvent.setup()
  open('/lesson/shoot')
  await user.click(await screen.findByText('Choose other units'))
  const enemy = await screen.findByRole('combobox', { name: 'Enemy' })

  const yours = within(enemy).getByRole('group', { name: 'Your own units' })
  const dockers = await within(enemy).findByRole('group', { name: 'Dock Strike' })
  expect(within(yours).queryByRole('option', { name: 'Tide Crew' })).not.toBeInTheDocument()
  expect(within(dockers).getAllByRole('option')).toHaveLength(3)
  expect(
    within(screen.getByRole('combobox', { name: 'Your unit' })).queryByRole('option', { name: 'Tide Crew' }),
  ).not.toBeInTheDocument()

  await user.selectOptions(enemy, 'dockers:tide-crew')
  await user.click(screen.getByRole('button', { name: 'Start with these' }))

  expect(await screen.findByRole('region', { name: 'Enemy Tide Crew' })).toBeInTheDocument()
})

it('still lets the player choose their own units when the enemies did not load', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/opponents'))
  open('/lesson/shoot')
  await user.click(await screen.findByText('Choose other units'))

  const enemy = await screen.findByRole('combobox', { name: 'Enemy' })
  expect(within(enemy).getByRole('option', { name: 'Shield Squad' })).toBeInTheDocument()
})
