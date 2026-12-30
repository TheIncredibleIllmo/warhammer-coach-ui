import { expect, fn } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../../.storybook/preview'
import { ListForm } from './ListForm'

const meta = preview.meta({ component: ListForm, args: { onSave: fn(async () => true) } })

export const Empty = meta.story({})

export const Refused = meta.story({ args: { serverError: 'We found no units in this text.' } })

export const EmptySpanish = meta.story({
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})

Empty.test('asks for a list and does not save', async ({ canvas, userEvent, args }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Use this list' }))
  await expect(await canvas.findByText('Paste your army list first.')).toBeVisible()
  await expect(args.onSave).not.toHaveBeenCalled()
})

Empty.test('saves the pasted text', async ({ canvas, userEvent, args }) => {
  const input = canvas.getByLabelText('Army list text')
  await userEvent.clear(input)
  await userEvent.type(input, 'My list')
  await userEvent.click(canvas.getByRole('button', { name: 'Use this list' }))
  await expect(args.onSave).toHaveBeenCalledWith('My list')
})
