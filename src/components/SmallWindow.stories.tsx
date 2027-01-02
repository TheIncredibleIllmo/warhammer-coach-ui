import { expect, within } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../.storybook/preview'
import { SmallWindow } from './SmallWindow'

const meta = preview.meta({
  component: SmallWindow,
  args: {
    title: 'Brass Whistle',
    children: <p>Blow it once, and the harbor cats come home.</p>,
  },
})

export const Default = meta.story({})
export const LongText = meta.story({
  args: {
    title: 'A longer rule name that wraps on a narrow phone screen',
    children: (
      <p>
        {'This example has enough text to scroll inside the window. The close button stays in sight. '.repeat(
          48,
        )}
      </p>
    ),
  },
})
export const Spanish = meta.story({
  args: {
    title: 'Silbato de latón',
    children: <p>Sóplalo una vez y los gatos del puerto vuelven a casa.</p>,
  },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})

Default.test('opens and closes with the Close button, returning focus', async ({ canvas, userEvent }) => {
  const opener = canvas.getByRole('button', { name: 'Brass Whistle' })
  await userEvent.click(opener)

  const dialog = within(await canvas.findByRole('dialog', { name: 'Brass Whistle' }))
  await expect(dialog.getByText(/the harbor cats come home/)).toBeVisible()

  await userEvent.click(dialog.getByRole('button', { name: 'Close' }))
  await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
  await expect(opener).toHaveFocus()
})

Default.test('closes with Escape and returns focus', async ({ canvas, userEvent }) => {
  const opener = canvas.getByRole('button', { name: 'Brass Whistle' })
  opener.focus()
  await userEvent.keyboard('{Enter}')
  await expect(await canvas.findByRole('dialog', { name: 'Brass Whistle' })).toBeVisible()

  await userEvent.keyboard('{Escape}')
  await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
  await expect(opener).toHaveFocus()
})

Default.test('closes on backdrop tap and returns focus', async ({ canvas, userEvent }) => {
  const opener = canvas.getByRole('button', { name: 'Brass Whistle' })
  await userEvent.click(opener)
  await userEvent.click(await canvas.findByRole('dialog'))

  await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
  await expect(opener).toHaveFocus()
})

Spanish.test('shows the close button in Spanish', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Silbato de latón' }))
  await expect(await canvas.findByRole('button', { name: 'Cerrar' })).toBeVisible()
})
