import { expect } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import { walkerGuide } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { TargetGuide } from './TargetGuide'

const meta = preview.meta({ component: TargetGuide })
const targets = walkerGuide.weapons[0]?.against ?? []

export const English = meta.story({
  args: { targets },
  beforeEach() {
    usePreferences.setState({ language: 'en-US' })
  },
})

export const Spanish = meta.story({
  args: { targets },
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
})

English.test('opens the target guide', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByText('Who are the four targets?'))
  await expect(canvas.getByText('1 model with 12 wounds.')).toBeVisible()
  await expect(canvas.getByText(/“Usually” means at least half of the time/)).toBeVisible()
})

Spanish.test('opens the Spanish target guide', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByText('¿Quiénes son los cuatro blancos?'))
  await expect(canvas.getByText(/“Normalmente” quiere decir al menos la mitad/)).toBeVisible()
})
