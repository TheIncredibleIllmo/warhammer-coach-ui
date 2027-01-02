import { expect, fn } from 'storybook/test'
import { player } from '@/mocks/data'
import preview from '../../../.storybook/preview'
import { PlayerForm } from './PlayerForm'

const meta = preview.meta({ component: PlayerForm, args: { player, onSave: fn(async () => {}) } })

export const Filled = meta.story({})

Filled.test('saves valid settings', async ({ canvas, userEvent, args }) => {
  const callsign = canvas.getByLabelText('Your name')
  await userEvent.clear(callsign)
  await userEvent.type(callsign, 'Ana')
  await userEvent.selectOptions(canvas.getByLabelText('Faction'), 'Imperial Knights')
  await userEvent.click(canvas.getByRole('button', { name: 'Save settings' }))

  await expect(args.onSave).toHaveBeenCalledWith({
    callsign: 'Ana',
    faction: 'imperial-knights',
    cardsPerSession: 10,
  })
})

Filled.test('explains what to fix and does not save', async ({ canvas, userEvent, args }) => {
  await userEvent.clear(canvas.getByLabelText('Your name'))
  await userEvent.clear(canvas.getByLabelText('Cards per practice round'))
  await userEvent.click(canvas.getByRole('button', { name: 'Save settings' }))

  await expect(await canvas.findByText('Enter your name.')).toBeVisible()
  await expect(canvas.getByText('Enter a number from 5 to 30.')).toBeVisible()
  await expect(args.onSave).not.toHaveBeenCalled()
})
