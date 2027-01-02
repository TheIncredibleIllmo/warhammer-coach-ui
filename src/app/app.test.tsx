import { createMemoryHistory } from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { expect, it } from 'vitest'
import { battlefield, noBattlefield } from '@/mocks/battlefield'
import { noCodex } from '@/mocks/codex'
import { practiceArmyList, practicePlan, savedArmyList, savedPlan } from '@/mocks/data'
import { failing, handlers } from '@/mocks/handlers'
import { army, lessons, shootLesson, walker, walkerGuide } from '@/mocks/lessons'
import { server } from '@/mocks/setupTests'
import { createApp } from './createApp'
import { usePreferences } from './preferences'

const open = (path: string) => render(createApp(createMemoryHistory({ initialEntries: [path] })))

it('plays a drill from the practice page to the debrief', async () => {
  const user = userEvent.setup()
  open('/practice')

  await user.click(await screen.findByRole('link', { name: /Wound rolls/ }))
  await user.click(await screen.findByRole('button', { name: '4+' }))
  expect(await screen.findByText('Not this time. The correct answer is 6+')).toBeInTheDocument()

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

it('goes on with a lesson where the player left it', async () => {
  const user = userEvent.setup()
  const first = open('/')
  await user.click(await screen.findByRole('link', { name: 'Start lesson' }))
  await user.click(await screen.findByRole('button', { name: '3+' }))
  await user.click(screen.getByRole('button', { name: 'Roll 5 dice' }))
  await user.click(screen.getByRole('button', { name: 'Next step' }))
  await user.click(screen.getByRole('button', { name: '1' }))
  await user.click(screen.getByRole('link', { name: 'All lessons' }))
  expect(await screen.findByRole('link', { name: 'Continue lesson' })).toBeInTheDocument()
  expect(screen.getAllByText('Step 2 of 2').length).toBeGreaterThan(0)
  first.unmount() // a phone drops the page

  open('/lesson/shoot')
  expect(await screen.findByText('Step 2 of 2')).toBeInTheDocument()
  expect(screen.getByText('Not quite.')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.getByText('3 hits. The dice that missed are out.')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Start this lesson over' }))
  expect(await screen.findByRole('button', { name: '3+' })).toBeEnabled()
  expect(screen.queryByRole('button', { name: 'Start this lesson over' })).not.toBeInTheDocument()
})

it('saves the place for the units on stage, and says when it could not', async () => {
  const user = userEvent.setup()
  const saved: string[] = []
  server.use(
    http.put('/api/lessons/:id/place', async ({ request }) => {
      saved.push(`${new URL(request.url).search} ${JSON.stringify(await request.json())}`)
    }),
  )
  open('/lesson/shoot')
  await user.click(await screen.findByRole('button', { name: '3+' }))
  await waitFor(() => expect(saved).toHaveLength(1))
  expect(saved[0]).toBe(
    '?unit=line-squad&weapon=Long+Rifle&target=line-squad {"seed":1,"step":0,"picks":[1],"rolled":[]}',
  )

  server.use(failing('/api/lessons/:id/place'))
  await user.click(screen.getByRole('button', { name: 'Roll 5 dice' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('The app couldn’t save your place.')
  expect(screen.getByRole('button', { name: 'Next step' })).toBeEnabled()

  server.resetHandlers(...handlers())
  await user.click(screen.getByRole('button', { name: 'Next step' }))
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
})

it('offers to start over as soon as the player has answered', async () => {
  const user = userEvent.setup()
  open('/lesson/shoot')
  const answer = await screen.findByRole('button', { name: '3+' })
  expect(screen.queryByRole('button', { name: 'Start this lesson over' })).not.toBeInTheDocument()

  await user.click(answer)
  await user.click(await screen.findByRole('button', { name: 'Start this lesson over' }))
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: 'Start this lesson over' })).not.toBeInTheDocument(),
  )
  expect(await screen.findByRole('button', { name: '3+' })).toBeEnabled()
})

it('takes no answers while the lesson is being reset', async () => {
  const user = userEvent.setup()
  let release = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  server.use(
    http.delete('/api/lessons/:id/place', async () => {
      await held
    }),
  )
  open('/lesson/shoot')
  await user.click(await screen.findByRole('button', { name: '3+' }))
  await user.click(await screen.findByRole('button', { name: 'Start this lesson over' }))

  const dice = screen.getByText('Roll 5 dice')
  await waitFor(() => expect(dice.closest('[inert]')).not.toBeNull())
  release()
  await waitFor(() => expect(document.querySelector('[inert]')).toBeNull())
})

it('takes no clicks while the lesson is being finished', async () => {
  const user = userEvent.setup()
  let release = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  server.use(
    http.post('/api/lessons/:id/finish', async () => {
      await held
      return new HttpResponse(null, { status: 500 })
    }),
  )
  open('/lesson/shoot')
  await user.click(await screen.findByRole('button', { name: '3+' }))
  await user.click(screen.getByRole('button', { name: 'Roll 5 dice' }))
  await user.click(screen.getByRole('button', { name: 'Next step' }))
  await user.click(screen.getByRole('button', { name: '1' }))
  await user.click(screen.getByRole('button', { name: 'Finish lesson' }))

  const back = screen.getByText('Back')
  await waitFor(() => expect(back.closest('[inert]')).not.toBeNull())
  release()
  expect(await screen.findByRole('alert')).toBeInTheDocument()
  expect(document.querySelector('[inert]')).toBeNull() // the player can try again
})

it('keeps the lesson step when starting over fails and resets it on retry', async () => {
  const user = userEvent.setup()
  const first = open('/lesson/shoot')
  await user.click(await screen.findByRole('button', { name: '3+' }))
  await user.click(screen.getByRole('button', { name: 'Roll 5 dice' }))
  await user.click(screen.getByRole('button', { name: 'Next step' }))
  await waitFor(() => expect(screen.getByText('Step 2 of 2')).toBeInTheDocument())
  await user.click(screen.getByRole('link', { name: 'All lessons' }))
  await screen.findByRole('link', { name: 'Continue lesson' })
  await waitFor(() => expect(screen.getAllByText('Step 2 of 2').length).toBeGreaterThan(0))
  first.unmount()

  open('/lesson/shoot')
  expect(await screen.findByText('Step 2 of 2')).toBeInTheDocument()
  server.use(http.delete('/api/lessons/:id/place', () => new HttpResponse(null, { status: 500 })))
  await user.click(screen.getByRole('button', { name: 'Start this lesson over' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('The lesson was not reset. Try again.')
  expect(screen.getByText('Step 2 of 2')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Start this lesson over' })).toBeEnabled()

  server.resetHandlers(...handlers())
  await user.click(screen.getByRole('button', { name: 'Start this lesson over' }))
  expect(await screen.findByText('Step 1 of 2')).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('shows a core ability rule only when one is provided', async () => {
  server.use(
    http.get('/api/army/units/:id', () =>
      HttpResponse.json({
        ...walkerGuide,
        explained: [
          ...walkerGuide.explained,
          {
            name: 'Practice ability',
            means: 'An invented ability.',
            rule: null,
            text: null,
            example: null,
          },
        ],
      }),
    ),
  )
  open('/units/iron-walker')

  const ability = await screen.findByText('Deadly Demise 1')
  expect(ability.closest('li')).toHaveTextContent('Core rules, section 24.08')
  expect(screen.getByText('Practice ability').closest('li')).not.toHaveTextContent(
    /Core rules, section|Source:/,
  )
})

it('shows a weapon ability once, on the weapon, and the abilities of the unit apart', async () => {
  open('/units/iron-walker')

  const cannon = await screen.findByRole('article', { name: 'Twin Cannon' })
  // getByRole fails on two matches: nothing on the page repeats the ability.
  expect(cannon).toContainElement(screen.getByRole('button', { name: 'RAPID FIRE 2' }))
  expect(screen.queryByText(/2 more dice per weapon/)).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'What its abilities do' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Old Engine' })).toBeInTheDocument()
})

it('shows a weapon with two modes as one weapon', async () => {
  open('/units/iron-walker')

  const lamp = within(await screen.findByRole('article', { name: 'Arc Lamp' }))
  expect(lamp.getByText('This is one weapon. Pick one mode each time you attack.')).toBeInTheDocument()
  expect(lamp.getByRole('heading', { name: 'Steady' })).toBeInTheDocument()
  expect(lamp.getByRole('heading', { name: 'Flare' })).toBeInTheDocument()
  expect(lamp.getAllByText('You have 1')).toHaveLength(1)
  // One answer for the weapon, not one best target for each mode.
  expect(lamp.getByText('A crowd of light soldiers: use Flare')).toBeInTheDocument()
  expect(lamp.queryByText('Best of these four')).not.toBeInTheDocument()
})

it('explains the targets and the word usually once, above the weapons', async () => {
  const user = userEvent.setup()
  open('/units/iron-walker')

  await user.click(await screen.findByText('Who are the four targets?'))
  // getByText fails on two matches: no weapon repeats them.
  expect(screen.getByText('1 model with 12 wounds.')).toBeVisible()
  expect(screen.getByText(/“Usually” means at least half of the time/)).toBeVisible()
  expect(screen.getByRole('article', { name: 'Twin Cannon' })).not.toHaveTextContent(
    '1 model with 12 wounds.',
  )
})

it('says that the swaps are in English when the player reads Spanish', async () => {
  usePreferences.setState({ language: 'es-419' })
  open('/units/iron-walker')

  expect(await screen.findByText('En inglés, como está impreso en la hoja de datos.')).toBeInTheDocument()
})

it('says what to shoot and what to fight, in words', async () => {
  open('/units/iron-walker')

  const cannon = within(await screen.findByRole('article', { name: 'Twin Cannon' }))
  expect(cannon.getByRole('heading', { name: 'What should I shoot with this?' })).toBeInTheDocument()
  const crowd = cannon.getByText('A crowd of light soldiers').closest('li')
  expect(crowd).toHaveTextContent('Usually removes 4 of 10 models')
  expect(crowd).toHaveTextContent('Fair')
  expect(crowd).toHaveTextContent('Best of these four')
  expect(cannon.getByText('A big vehicle').closest('li')).toHaveTextContent('No use')
  const claw = within(screen.getByRole('article', { name: 'Crushing Claw' }))
  expect(claw.getByRole('heading', { name: 'What should I fight with this?' })).toBeInTheDocument()
})

it('leaves the abilities out when the unit has none', async () => {
  server.use(http.get('/api/army/units/:id', () => HttpResponse.json({ ...walkerGuide, explained: [] })))
  open('/units/iron-walker')

  expect(await screen.findByRole('heading', { level: 1, name: 'Iron Walker' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: 'What its abilities do' })).not.toBeInTheDocument()
})

it('finds a unit and explains its weapons', async () => {
  const user = userEvent.setup()
  open('/')

  await user.click(await screen.findByRole('link', { name: 'Units' }))
  await user.click(await screen.findByRole('link', { name: /Iron Walker/ }))

  expect(await screen.findByRole('heading', { level: 1, name: 'Iron Walker' })).toBeInTheDocument()
  expect(screen.getByText('Do not count on it in round one.')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'All units' }))
  expect(await screen.findByRole('link', { name: /Line Squad/ })).toBeInTheDocument()
})

it('starts the lesson again with other units', async () => {
  const user = userEvent.setup()
  open('/lesson/shoot')

  await user.click(await screen.findByText('Choose other units'))
  expect(await screen.findByRole('button', { name: 'Start with these' })).toBeDisabled()
  await user.selectOptions(screen.getByLabelText('Your unit'), 'Iron Walker')
  expect(screen.getByLabelText('Weapon')).toHaveValue('Twin Cannon')
  expect(screen.getByText(/Heat Beam: not yet/)).toBeInTheDocument()
  await user.selectOptions(screen.getByLabelText('Enemy'), 'Iron Walker')
  await user.click(screen.getByRole('button', { name: 'Start with these' }))

  expect(await screen.findByRole('region', { name: 'Enemy Iron Walker' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '3+' })).toBeEnabled()
})

it('starts the lesson again against a unit of an enemy army', async () => {
  const user = userEvent.setup()
  open('/lesson/shoot')

  await user.click(await screen.findByText('Choose other units'))
  await screen.findByRole('option', { name: 'Tide Crew' })
  await user.selectOptions(screen.getByLabelText('Enemy'), 'Tide Crew')
  await user.click(screen.getByRole('button', { name: 'Start with these' }))

  expect(await screen.findByRole('region', { name: 'Enemy Tide Crew' })).toBeInTheDocument()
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
  await user.type(await screen.findByLabelText('Your name'), ' Ana')
  expect(document.documentElement.lang).toBe('en-US')

  await user.click(screen.getByLabelText('Español (Latinoamérica)'))

  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Ajustes')
  expect(screen.getByLabelText('Tu nombre')).toHaveValue('Recruit Ana')
  expect(document.documentElement.lang).toBe('es-419')
  expect(document.title).toBe('Camino a 1000')
  await waitFor(() => expect(asked).toContain('/api/formats es-419'))

  await user.click(screen.getByRole('link', { name: 'Aprender' }))
  expect(await screen.findByRole('link', { name: 'Empezar lección' })).toBeInTheDocument()
  expect(asked).toContain('/api/lessons es-419')

  await user.click(screen.getByRole('link', { name: 'Ajustes' }))
  await user.clear(await screen.findByLabelText('Tu nombre'))
  await user.click(screen.getByRole('button', { name: 'Guardar ajustes' }))
  expect(await screen.findByText('Escribe tu nombre.')).toBeInTheDocument()

  await user.click(screen.getByLabelText('English (USA)'))
  expect(screen.getByText('Enter your name.')).toBeInTheDocument()
})

it('pastes an army list and shows its units', async () => {
  const user = userEvent.setup()
  open('/list')

  expect(await screen.findByText('Sky Scouts')).toBeInTheDocument()
  expect(screen.getByText('No datasheet yet')).toBeInTheDocument()
  const input = screen.getByLabelText('Army list text')
  await user.type(input, 'Iron Vanguard (990 Points)')
  await user.click(screen.getByRole('button', { name: 'Use this list' }))

  expect(await screen.findByRole('heading', { level: 2, name: 'Iron Vanguard' })).toBeInTheDocument()
  expect(screen.getByText('Pasted by you')).toBeInTheDocument()
  expect(screen.getByText('Ridge Riders')).toBeInTheDocument()
  expect(screen.getByText('No datasheet yet')).toBeInTheDocument()
  expect(input).toHaveValue('')
})

it('shows the API refusal message and keeps what was typed', async () => {
  const user = userEvent.setup()
  open('/list')

  const input = await screen.findByLabelText('Army list text')
  await user.type(input, 'List without total')
  await user.click(screen.getByRole('button', { name: 'Use this list' }))

  expect(await screen.findByText('We found no units in this text.')).toBeInTheDocument()
  expect(input).toHaveValue('List without total')
})

it('stops using a saved list only after the second yes', async () => {
  const user = userEvent.setup()
  open('/list')

  await user.type(await screen.findByLabelText('Army list text'), 'Iron Vanguard (990 Points)')
  await user.click(screen.getByRole('button', { name: 'Use this list' }))
  expect(await screen.findByRole('heading', { level: 2, name: 'Iron Vanguard' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Stop using this list' }))
  expect(screen.getByText('Stop using this list?')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'No, keep it' }))
  expect(screen.getByRole('heading', { level: 2, name: 'Iron Vanguard' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Stop using this list' }))
  await user.click(screen.getByRole('button', { name: 'Yes, stop' }))

  expect(await screen.findByRole('heading', { level: 2, name: 'Practice army' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Stop using this list' })).not.toBeInTheDocument()
})

it('explains a failed army list load and shows the page on retry', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/army/list'))
  open('/list')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Your list did not load. The app’s server isn’t answering. Tap Try again.',
  )
  const retry = screen.getByRole('button', { name: 'Try again' })

  server.resetHandlers(...handlers())
  await user.click(retry)

  expect(await screen.findByRole('heading', { level: 2, name: 'Practice army' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('shows a generic error when saving the list fails without detail and lets the player retry', async () => {
  const user = userEvent.setup()
  open('/list')

  const input = await screen.findByLabelText('Army list text')
  await user.type(input, 'Iron Vanguard (990 Points)')
  server.use(http.put('/api/army/list', () => new HttpResponse(null, { status: 500 })))
  await user.click(screen.getByRole('button', { name: 'Use this list' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Your list was not saved. Try again.')
  expect(input).toHaveValue('Iron Vanguard (990 Points)')

  server.resetHandlers(...handlers())
  await user.click(screen.getByRole('button', { name: 'Use this list' }))

  expect(await screen.findByRole('heading', { level: 2, name: 'Iron Vanguard' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  expect(input).toHaveValue('')
})

it('refuses an empty army list without calling the API', async () => {
  const user = userEvent.setup()
  let called = false
  server.use(
    http.put('/api/army/list', () => {
      called = true
      return new HttpResponse(null, { status: 500 })
    }),
  )
  open('/list')

  await user.click(await screen.findByRole('button', { name: 'Use this list' }))

  expect(await screen.findByText('Paste your army list first.')).toBeInTheDocument()
  expect(called).toBe(false)
})

it('clears an API refusal once the player saves a valid list', async () => {
  const user = userEvent.setup()
  open('/list')

  const input = await screen.findByLabelText('Army list text')
  await user.type(input, 'List without total')
  await user.click(screen.getByRole('button', { name: 'Use this list' }))
  expect(await screen.findByText('We found no units in this text.')).toBeInTheDocument()

  await user.clear(input)
  await user.type(input, 'Iron Vanguard (990 Points)')
  await user.click(screen.getByRole('button', { name: 'Use this list' }))

  expect(await screen.findByRole('heading', { level: 2, name: 'Iron Vanguard' })).toBeInTheDocument()
  expect(screen.queryByText('We found no units in this text.')).not.toBeInTheDocument()
})

it('shows both units when two entries share the same name', async () => {
  server.use(
    http.get('/api/army/list', () =>
      HttpResponse.json({
        ...practiceArmyList,
        units: [
          { name: 'Sky Scouts', points: 120, id: null },
          { name: 'Sky Scouts', points: 120, id: null },
          { name: 'Line Squad', points: 180, id: 'line-squad' },
        ],
      }),
    ),
  )
  open('/list')

  expect(await screen.findAllByText('Sky Scouts')).toHaveLength(2)
})

it('refreshes the units page after saving a new list', async () => {
  const user = userEvent.setup()
  open('/units')

  expect(await screen.findByRole('link', { name: /Line Squad/ })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Change your list' }))

  server.use(
    http.get('/api/army', () =>
      HttpResponse.json({
        ...army,
        name: 'Iron Vanguard',
        isYours: true,
        units: [
          {
            ...walker,
            name: 'Vanguard Walker',
            weapons: [{ name: 'Twin Cannon', melee: false, later: null }],
          },
        ],
      }),
    ),
  )

  await user.type(await screen.findByLabelText('Army list text'), 'Iron Vanguard (990 Points)')
  await user.click(screen.getByRole('button', { name: 'Use this list' }))
  expect(await screen.findByRole('heading', { level: 2, name: 'Iron Vanguard' })).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Units' }))
  expect(await screen.findByRole('link', { name: /Vanguard Walker/ })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /Line Squad/ })).not.toBeInTheDocument()
})

it('goes from the units page to the plan and on to a unit', async () => {
  const user = userEvent.setup()
  open('/units')

  await user.click(await screen.findByRole('link', { name: 'How to play this list' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'How to play your list' })).toBeInTheDocument()
  expect(screen.getByText('This is the practice army.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Use your own list' })).toHaveAttribute('href', '/list')
  expect(screen.getByRole('heading', { level: 2, name: 'What each unit is for' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 2, name: 'Is your list ready?' })).toBeInTheDocument()
  expect(screen.getAllByText('Ready')).toHaveLength(2)
  expect(screen.getAllByText('Watch out')).toHaveLength(2)

  await user.click(screen.getByRole('link', { name: 'Iron Walker' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Iron Walker' })).toBeInTheDocument()
})

it('explains a failed plan load and shows the page on retry', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/army/plan'))
  open('/plan')

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Your plan did not load. The app’s server isn’t answering. Tap Try again.',
  )
  const retry = screen.getByRole('button', { name: 'Try again' })

  server.resetHandlers(...handlers())
  await user.click(retry)

  expect(await screen.findByRole('heading', { level: 1, name: 'How to play your list' })).toBeInTheDocument()
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('brings a new plan after saving a new list', async () => {
  const user = userEvent.setup()
  open('/plan')

  expect(await screen.findByText('Practice army')).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'Use your own list' }))

  await user.type(await screen.findByLabelText('Army list text'), 'Iron Vanguard (990 Points)')
  await user.click(screen.getByRole('button', { name: 'Use this list' }))
  expect(await screen.findByRole('heading', { level: 2, name: 'Iron Vanguard' })).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Units' }))
  await user.click(await screen.findByRole('link', { name: 'How to play this list' }))

  expect(await screen.findByText('Iron Vanguard')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Vanguard Walker' })).toBeInTheDocument()
  expect(screen.queryByText('This is the practice army.')).not.toBeInTheDocument()
})

it('plans the same units that the saved list of the mocks has', () => {
  const listed = savedArmyList.units.map(({ id, name }) => `${id} ${name}`)
  for (const { id, name } of savedPlan.jobs) expect(listed).toContain(`${id} ${name}`)
})

it('serves a matching guide for every unit id in the mocks and 404 for unknown ids', async () => {
  const entries = [
    ...practicePlan.jobs,
    ...savedPlan.jobs,
    ...practiceArmyList.units,
    ...savedArmyList.units,
    ...army.units,
  ].flatMap(({ id, name }) => (id === null ? [] : [{ id, name }]))

  for (const { id, name } of entries) {
    const response = await fetch(`http://localhost/api/army/units/${encodeURIComponent(id)}`)
    expect(response.status).toBe(200)
    const guide = (await response.json()) as { id: string; name: string }
    expect(guide.id).toBe(id)
    expect(guide.name).toBe(name)
  }

  const missing = await fetch('http://localhost/api/army/units/unknown-unit')
  expect(missing.status).toBe(404)
})

it('shows the rest of a lesson step when its picture is unknown', async () => {
  const user = userEvent.setup()
  server.use(
    http.get('/api/lessons/:id', () =>
      HttpResponse.json({
        ...shootLesson,
        steps: [{ ...shootLesson.steps[0], picture: 'FutureDrawing' as never }, shootLesson.steps[1]],
      }),
    ),
  )
  open('/lesson/shoot')

  expect(await screen.findByRole('heading', { level: 2, name: 'Roll 1 of 3: to hit' })).toBeInTheDocument()
  expect(
    screen.getByText('Do you hit at all? Every dice that shows this number or more is a hit.'),
  ).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 3, name: 'Which dice hit?' })).toBeInTheDocument()
  expect(screen.queryByRole('img')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: '3+' }))
  await user.click(screen.getByRole('button', { name: 'Roll 5 dice' }))
  await user.click(screen.getByRole('button', { name: 'Next step' }))
  expect(await screen.findByRole('heading', { level: 2, name: 'Take off the damage' })).toBeInTheDocument()
})

it('shows the rest of a plan job when its role is unknown', async () => {
  const user = userEvent.setup()
  server.use(
    http.get('/api/army/plan', () =>
      HttpResponse.json({
        ...practicePlan,
        jobs: [
          {
            id: 'iron-walker',
            name: 'Iron Walker',
            role: 'Scout' as never,
            do: 'Check the flanks.',
            why: 'It moves fast.',
          },
        ],
      }),
    ),
  )
  open('/plan')

  expect(await screen.findByRole('link', { name: 'Iron Walker' })).toBeInTheDocument()
  expect(screen.getByText('Check the flanks.')).toBeInTheDocument()
  expect(screen.getByText('It moves fast.')).toBeInTheDocument()
  expect(screen.queryByText('Scout')).not.toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Iron Walker' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Iron Walker' })).toBeInTheDocument()
})

it('continues a halfway lesson when every lesson is done', async () => {
  server.use(
    http.get('/api/lessons', () =>
      HttpResponse.json(
        lessons.map((lesson, index) => ({
          ...lesson,
          done: true,
          halfway: index === 0 ? { step: 2, steps: 4 } : null,
        })),
      ),
    ),
  )
  open('/')

  const heading = await screen.findByRole('heading', { level: 1, name: 'How a turn works' })
  const card = heading.closest('section')
  expect(card).toHaveTextContent('Where you left off')
  expect(card).toHaveTextContent('Step 2 of 4')
  expect(screen.getByRole('link', { name: 'Continue lesson' })).toHaveAttribute('href', '/lesson/turn')
  expect(screen.queryByText('All lessons done')).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Practice with cards' })).not.toBeInTheDocument()
})

it('continues a halfway lesson while keeping Next on the first undone lesson', async () => {
  server.use(
    http.get('/api/lessons', () =>
      HttpResponse.json(
        lessons.map((lesson, index) => ({
          ...lesson,
          done: false,
          halfway: index === 1 ? { step: 2, steps: 3 } : null,
        })),
      ),
    ),
  )
  open('/')

  const heading = await screen.findByRole('heading', { level: 1, name: 'Shooting phase' })
  const card = heading.closest('section')
  expect(card).toHaveTextContent('Where you left off')
  expect(card).toHaveTextContent('Step 2 of 3')
  expect(screen.getByRole('link', { name: 'Continue lesson' })).toHaveAttribute('href', '/lesson/shoot')
  expect(screen.getByRole('link', { name: /How a turn works/ })).toHaveTextContent('Next')
})

it('shows the next lesson or all-done card when nothing is halfway', async () => {
  const first = open('/')
  expect(await screen.findByRole('heading', { level: 1, name: 'Shooting phase' })).toBeInTheDocument()
  expect(screen.getByText('Your next lesson')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Start lesson' })).toHaveAttribute('href', '/lesson/shoot')
  expect(screen.queryByRole('link', { name: 'Continue lesson' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Shooting phase/ })).toHaveTextContent('Next')
  first.unmount()

  server.use(
    http.get('/api/lessons', () =>
      HttpResponse.json(lessons.map((lesson) => ({ ...lesson, done: true, halfway: null }))),
    ),
  )
  open('/')
  expect(await screen.findByText('All lessons done')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Practice with cards' })).toHaveAttribute('href', '/practice')
  expect(screen.queryByRole('link', { name: 'Continue lesson' })).not.toBeInTheDocument()
})

it('goes from the units page to the detachments, with your own open and the others folded', async () => {
  const user = userEvent.setup()
  open('/units')
  await user.click(await screen.findByRole('link', { name: 'Your detachments' }))

  const yours = await screen.findByRole('region', { name: 'Harbor Watch' })
  expect(within(yours).getByText('In your list')).toBeVisible()
  expect(within(yours).getByText('Your walkers can see a little farther at night.')).toBeVisible()
  expect(within(yours).getByText('15 points')).not.toBeVisible()
  await user.click(within(yours).getByText('Enhancements: upgrades for one character'))
  expect(within(yours).getByText('15 points')).toBeVisible()
  expect(within(yours).getByText('Points: look in the official app')).toBeVisible()

  const other = screen.getByText('Night Market').closest('details')
  expect(other).not.toHaveAttribute('open')
  await user.click(screen.getByText('Night Market'))
  expect(screen.getByText('Friendly units never close.')).toBeVisible()
  await user.click(screen.getByText('Harbor Rules'))
  expect(screen.getByText(/Except in a storm/)).toBeVisible()
})

it('never shows a cost that could not be read as if it were certain', async () => {
  const user = userEvent.setup()
  open('/detachments')
  const certain = (await screen.findByText('Practice Trick')).closest('li')
  const unsure = screen.getByText('Foghorn').closest('li')
  expect(certain).not.toHaveTextContent('Check your codex')
  expect(unsure).toHaveTextContent('1 CP')
  expect(unsure).toHaveTextContent('Check your codex')

  await user.click(screen.getByText('Night Market'))
  const unread = screen.getByText('Last Call').closest('li')
  expect(unread).toHaveTextContent('? CP')
  expect(unread).toHaveTextContent('Check your codex')
})

it('says so when there is no codex, and loads it again after a failure', async () => {
  const user = userEvent.setup()
  server.use(failing('/api/codex'))
  open('/detachments')
  expect(await screen.findByRole('alert')).toHaveTextContent('Your codex did not load.')

  server.use(http.get('/api/codex', () => HttpResponse.json(noCodex)))
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText(/Your library has no codex yet/)).toBeInTheDocument()
  expect(screen.queryByText('Other detachments in your codex')).not.toBeInTheDocument()
  expect(screen.queryByText('Rules for the whole army')).not.toBeInTheDocument()
})

it('shows the mission, the tables and the moves once the player picks an opponent', async () => {
  const user = userEvent.setup()
  open('/units')
  await user.click(await screen.findByRole('link', { name: 'Your battlefield' }))

  expect(await screen.findByText(/Your battle plan is Guard the Pier/)).toBeInTheDocument()
  expect(screen.getByText(/come from a fan site/)).toBeVisible()
  expect(screen.getByText(/territory is your half of the table/)).toBeVisible()
  expect(screen.queryByText('Quiet Night')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Steal the Boats' }))
  expect(screen.getByRole('button', { name: 'Steal the Boats' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('heading', { name: 'Quiet Night' })).toBeVisible()
  expect(screen.getByRole('heading', { level: 3, name: 'How you score' })).toBeVisible()
  expect(screen.getByRole('heading', { level: 3, name: 'The tables you can get' })).toBeVisible()
  expect(screen.getByRole('heading', { level: 4, name: 'Table 1: Long Pier' })).toBeVisible()
  expect(screen.getByText('Victory Points (VP): 2 for each')).toBeVisible()
  expect(screen.getByText('You hold the lighthouse and keep two boats: 7 points.')).toBeVisible()

  const first = screen.getByRole('region', { name: 'Table 1: Long Pier' })
  expect(within(first).getByRole('img')).toHaveAttribute('src', '/api/battlefield/maps/long-pier-1')
  expect(first).toHaveTextContent('21.9" in a straight line')
  expect(within(first).getByText('Line Squad').closest('li')).toHaveTextContent('at least 4 moves')

  // Without a known position there is no number at all.
  const second = screen.getByRole('region', { name: 'Table 2: Foggy Bay' })
  expect(second).not.toHaveTextContent(/straight line|move/)

  await user.click(screen.getByRole('button', { name: 'Map the Coast' }))
  expect(screen.getByRole('heading', { name: 'Hide the Lamps' })).toBeVisible()
  expect(screen.queryByText('Quiet Night')).not.toBeInTheDocument()
})

it('says in words when a map did not load', async () => {
  const user = userEvent.setup()
  open('/battlefield')
  await user.click(await screen.findByRole('button', { name: 'Map the Coast' }))
  fireEvent.error(screen.getByRole('img'))
  expect(screen.getByText('The map did not load.')).toBeVisible()
  expect(screen.queryByRole('img')).not.toBeInTheDocument()
})

it('keeps the secondary missions when there are none for the plan, without blaming the list', async () => {
  const user = userEvent.setup()
  server.use(
    http.get('/api/battlefield', () =>
      HttpResponse.json({ ...noBattlefield, secondaries: battlefield.secondaries }),
    ),
  )
  const first = open('/battlefield')
  expect(await screen.findByText(/no mission or table for your battle plan/)).toBeVisible()
  expect(screen.queryByText(/Your library has no missions yet/)).not.toBeInTheDocument()
  expect(screen.getByText('Secondary missions').closest('details')).not.toHaveAttribute('open')
  await user.click(screen.getByText('Secondary missions'))
  expect(screen.getByText('You can skip these in your first games.')).toBeVisible()
  await user.click(screen.getByText('Count the Gulls'))
  expect(screen.getByText('Victory Points (VP): 2 for each, 5 at most')).toBeVisible()
  first.unmount()

  server.use(http.get('/api/battlefield', () => HttpResponse.json(noBattlefield)))
  open('/battlefield')
  expect(await screen.findByText(/Your library has no missions yet/)).toBeVisible()
  expect(screen.getByRole('link', { name: 'All units' })).toHaveAttribute('href', '/units')
  expect(screen.queryByText('Secondary missions')).not.toBeInTheDocument()
  expect(screen.queryByText(/come from a fan site/)).not.toBeInTheDocument()
  expect(screen.queryByText(/territory/)).not.toBeInTheDocument()
})
