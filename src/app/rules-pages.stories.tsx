import { createMemoryHistory } from '@tanstack/react-router'
import { HttpResponse, http } from 'msw'
import { expect } from 'storybook/test'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { battlefield, noBattlefield } from '@/mocks/battlefield'
import { codex, noCodex } from '@/mocks/codex'
import { failing } from '@/mocks/handlers'
import preview from '../../.storybook/preview'
import { createApp } from './createApp'
import { usePreferences } from './preferences'

const show = (path: string) => () => createApp(createMemoryHistory({ initialEntries: [path] }))

const meta = preview.meta({ parameters: { layout: 'fullscreen' } })

export const Battlefield = meta.story({ render: show('/battlefield') })

Battlefield.test(
  'shows the battlefield heading and every mission when its opponent is picked',
  async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole('heading', { level: 1, name: en.battlefield.title })).toBeVisible()

    for (const matchup of battlefield.matchups) {
      await userEvent.click(canvas.getByRole('button', { name: matchup.opponent }))
      await expect(await canvas.findByRole('heading', { name: matchup.mission })).toBeVisible()
    }

    await expect(canvas.getByText(en.battlefield.secondaries).closest('details')).not.toHaveAttribute('open')
    await userEvent.click(canvas.getByText(en.battlefield.secondaries))
    await expect(canvas.getByText(en.battlefield.secondariesSkip)).toBeVisible()
  },
)

export const BattlefieldSpanish = meta.story({
  render: show('/battlefield'),
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
})

BattlefieldSpanish.test('shows the battlefield heading in Spanish', async ({ canvas }) => {
  await expect(await canvas.findByRole('heading', { level: 1, name: es.battlefield.title })).toBeVisible()
})

export const BattlefieldEmpty = meta.story({
  render: show('/battlefield'),
  beforeEach({ msw }) {
    msw.use(http.get('/api/battlefield', () => HttpResponse.json(noBattlefield)))
  },
})

BattlefieldEmpty.test('explains that the library has no missions yet', async ({ canvas }) => {
  await expect(await canvas.findByText(en.battlefield.empty)).toBeVisible()
})

export const BattlefieldOffline = meta.story({
  render: show('/battlefield'),
  beforeEach({ msw }) {
    msw.use(failing('/api/battlefield'))
  },
})

BattlefieldOffline.test('shows the error message and retry button when loading fails', async ({ canvas }) => {
  await expect(await canvas.findByRole('alert')).toHaveTextContent(en.battlefield.failed)
  await expect(canvas.getByRole('button', { name: en.app.tryAgain })).toBeVisible()
})

export const Detachments = meta.story({ render: show('/detachments') })

Detachments.test('shows the detachments heading and every detachment name', async ({ canvas }) => {
  await expect(await canvas.findByRole('heading', { level: 1, name: en.detachments.title })).toBeVisible()

  for (const detachment of codex.detachments) {
    if (detachment.yours) {
      await expect(canvas.getByRole('heading', { name: detachment.name })).toBeVisible()
    } else {
      await expect(canvas.getByText(detachment.name)).toBeVisible()
    }
  }
})

export const DetachmentsSpanish = meta.story({
  render: show('/detachments'),
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
})

DetachmentsSpanish.test('shows the detachments heading in Spanish', async ({ canvas }) => {
  await expect(await canvas.findByRole('heading', { level: 1, name: es.detachments.title })).toBeVisible()
})

export const DetachmentsEmpty = meta.story({
  render: show('/detachments'),
  beforeEach({ msw }) {
    msw.use(http.get('/api/codex', () => HttpResponse.json(noCodex)))
  },
})

DetachmentsEmpty.test('explains that the library has no codex yet', async ({ canvas }) => {
  await expect(await canvas.findByText(en.detachments.empty)).toBeVisible()
})
