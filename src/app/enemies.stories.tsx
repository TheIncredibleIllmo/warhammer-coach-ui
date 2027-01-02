import { createMemoryHistory } from '@tanstack/react-router'
import { expect } from 'storybook/test'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { failing, handlers } from '@/mocks/handlers'
import { opponent, opponents } from '@/mocks/opponents'
import preview from '../../.storybook/preview'
import { createApp } from './createApp'
import { usePreferences } from './preferences'

const show = (path: string) => () => createApp(createMemoryHistory({ initialEntries: [path] }))

const meta = preview.meta({ parameters: { layout: 'fullscreen' } })

export const Enemies = meta.story({
  render: show('/enemies'),
  beforeEach({ msw }) {
    usePreferences.setState({ language: 'en-US' })
    msw.use(...handlers())
  },
})

export const EnemiesSpanish = meta.story({
  render: show('/enemies'),
  beforeEach({ msw }) {
    usePreferences.setState({ language: 'es-419' })
    msw.use(...handlers())
  },
})

export const EnemiesOffline = meta.story({
  render: show('/enemies'),
  beforeEach({ msw }) {
    usePreferences.setState({ language: 'en-US' })
    msw.use(failing('/api/opponents'))
  },
})

export const Enemy = meta.story({
  render: show(`/enemies/${opponent.id}`),
  beforeEach({ msw }) {
    usePreferences.setState({ language: 'en-US' })
    msw.use(...handlers())
  },
})

export const EnemySpanish = meta.story({
  render: show(`/enemies/${opponent.id}`),
  beforeEach({ msw }) {
    usePreferences.setState({ language: 'es-419' })
    msw.use(...handlers())
  },
})

export const EnemyUnknown = meta.story({
  render: show('/enemies/nobody'),
  beforeEach({ msw }) {
    usePreferences.setState({ language: 'en-US' })
    msw.use(...handlers())
  },
})

Enemies.test('Each enemy army links to its page and shows its unit count.', async ({ canvas }) => {
  for (const army of opponents) {
    const count = army.units.length
    const units = count === 1 ? 'unit' : 'units'
    const link = await canvas.findByRole('link', { name: `${army.name} ${army.plays} ${count} ${units}` })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', `/enemies/${army.id}`)
  }
})

EnemiesSpanish.test('The enemy list heading is in Spanish.', async ({ canvas }) => {
  await expect(await canvas.findByRole('heading', { level: 1, name: es.enemies.title })).toBeVisible()
})

EnemiesOffline.test('The enemy list explains the failure and offers a retry.', async ({ canvas }) => {
  const alert = await canvas.findByRole('alert')
  await expect(alert).toBeVisible()
  await expect(alert).toHaveTextContent(en.enemies.failed)
  await expect(await canvas.findByRole('button', { name: en.app.tryAgain })).toBeVisible()
})

Enemy.test('The army page names the army and shows one card for each unit.', async ({ canvas }) => {
  await expect(await canvas.findByRole('heading', { level: 1, name: opponent.name })).toBeVisible()
  for (const unit of opponent.units) {
    const card = await canvas.findByRole('article', { name: unit.name })
    await expect(card).toBeVisible()
    await expect(card.querySelector('details')).not.toHaveAttribute('open')
  }
  await expect(canvas.getAllByRole('article')).toHaveLength(opponent.units.length)
})

EnemySpanish.test('The link back to the enemy list is in Spanish.', async ({ canvas }) => {
  const link = await canvas.findByRole('link', { name: es.enemies.all })
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href', '/enemies')
})

EnemySpanish.test('The best answer and practice link are in Spanish.', async ({ canvas, userEvent }) => {
  const answer = await canvas.findByText('Tu mejor respuesta: Line Squad')
  await expect(answer).toBeVisible()
  await userEvent.click(answer)
  await expect(canvas.getByText('Practica con un arma: Long Rifle')).toBeVisible()
})

EnemyUnknown.test(
  'An unknown army sends the player back to the list without a retry.',
  async ({ canvas }) => {
    const alert = await canvas.findByRole('alert')
    await expect(alert).toBeVisible()
    await expect(alert).toHaveTextContent(en.enemies.missing)
    const link = await canvas.findByRole('link', { name: en.enemies.all })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', '/enemies')
    await expect(canvas.queryByRole('button', { name: en.app.tryAgain })).not.toBeInTheDocument()
  },
)
