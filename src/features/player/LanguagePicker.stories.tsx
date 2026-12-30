import { expect } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../../.storybook/preview'
import { LanguagePicker } from './LanguagePicker'

const meta = preview.meta({
  component: LanguagePicker,
  beforeEach: () => {
    usePreferences.setState({ language: 'en-US' })
  },
})

export const Languages = meta.story({})

Languages.test('changes the language at once', async ({ canvas, userEvent }) => {
  await expect(canvas.getByRole('radio', { name: 'English (USA)' })).toBeChecked()
  await expect(canvas.getByText('Language')).toBeVisible()
  await userEvent.click(canvas.getByRole('radio', { name: 'Español (Latinoamérica)' }))
  await expect(canvas.getByRole('radio', { name: 'Español (Latinoamérica)' })).toBeChecked()
  await expect(canvas.getByRole('radio', { name: 'English (USA)' })).not.toBeChecked()
  await expect(canvas.getByText('Idioma')).toBeVisible()
})
