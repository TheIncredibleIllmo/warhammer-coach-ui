import { createMemoryHistory } from '@tanstack/react-router'
import { expect, within } from 'storybook/test'
import preview from '../../.storybook/preview'
import { createApp } from './createApp'
import { usePreferences } from './preferences'

const meta = preview.meta({ parameters: { layout: 'fullscreen' } })

const walker = () => createApp(createMemoryHistory({ initialEntries: ['/units/iron-walker'] }))

export const Unit = meta.story({ render: walker })
export const UnitSpanish = meta.story({
  render: walker,
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
})

Unit.test('A weapon ability opens in a small window, with a worked sum', async ({ canvas, userEvent }) => {
  const opener = await canvas.findByRole('button', { name: 'RAPID FIRE 2' })
  await userEvent.click(opener)

  const window = within(await canvas.findByRole('dialog', { name: 'RAPID FIRE 2' }))
  await expect(window.getByText(/That is the 2 in the name/)).toBeVisible()
  const close = window.getByText('The target is at 12" or closer').closest('li')
  await expect(close).toHaveTextContent('8 attacks + 2 from RAPID FIRE = 10 dice')
  await expect(window.getByText(/Core rules, section 24.30/)).toBeVisible()

  await userEvent.click(window.getByRole('button', { name: 'Close' }))
  await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
  await expect(opener).toHaveFocus()
})

Unit.test('The small window opens with Enter and closes with Escape', async ({ canvas, userEvent }) => {
  const opener = await canvas.findByRole('button', { name: 'TWIN-LINKED' })
  opener.focus()
  await userEvent.keyboard('{Enter}')
  await expect(await canvas.findByRole('dialog', { name: 'TWIN-LINKED' })).toBeVisible()

  // A real Escape closes a dialog by itself; the test library only sends the key, so the window listens too.
  await userEvent.keyboard('{Escape}')
  await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
  await expect(opener).toHaveFocus()
})

Unit.test('A tap outside closes the small window', async ({ canvas, userEvent }) => {
  await userEvent.click(await canvas.findByRole('button', { name: 'TWIN-LINKED' }))
  await userEvent.click(await canvas.findByRole('dialog'))
  await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
})

Unit.test('A word of an ability opens with everything the player can pick', async ({ canvas, userEvent }) => {
  await userEvent.click(await canvas.findByRole('button', { name: 'Engine songs' }))

  const window = within(await canvas.findByRole('dialog', { name: 'Engine songs' }))
  await expect(window.getByText('A song for the crew. Pick one.')).toBeVisible()
  await expect(window.getByText('Loud').closest('div')).toHaveTextContent('Move farther')
  await expect(window.getByText('Quiet').closest('div')).toHaveTextContent('Hide better')
})

Unit.test(
  'Inside a window a word unfolds in place, never in a second window',
  async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'RAPID FIRE 2' }))
    const window = within(await canvas.findByRole('dialog'))
    await userEvent.click(window.getByText('Cover'))

    await expect(window.getByText('Terrain that protects a unit.')).toBeVisible()
    await expect(canvas.getAllByRole('dialog')).toHaveLength(1)
  },
)

UnitSpanish.test('The window speaks Spanish', async ({ canvas, userEvent }) => {
  await userEvent.click(await canvas.findByRole('button', { name: 'RAPID FIRE 2' }))
  await expect(await canvas.findByRole('button', { name: 'Cerrar' })).toBeVisible()
})
