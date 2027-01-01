import { expect } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../.storybook/preview'
import { HelpBox } from './HelpBox'

const meta = preview.meta({
  component: HelpBox,
  beforeEach: () => {
    usePreferences.setState({ language: 'en-US' })
  },
})

export const Help = meta.story({ args: { help: 'Look at the number on the dice.' } })

Help.test('opens the help', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByText('Help me'))
  await expect(canvas.getByText('Look at the number on the dice.')).toBeVisible()
})
