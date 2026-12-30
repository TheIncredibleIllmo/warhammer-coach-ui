import { expect } from 'storybook/test'
import { walkerGuide } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { WeaponCard } from './WeaponCard'

const meta = preview.meta({ component: WeaponCard })

const weapon = (name: string) => {
  const found = walkerGuide.weapons.find((item) => item.name === name)
  if (!found) throw new Error(`Missing mock weapon: ${name}`)
  return found
}

export const TwinCannon = meta.story({ args: { weapon: weapon('Twin Cannon') } })
export const CrushingClaw = meta.story({ args: { weapon: weapon('Crushing Claw') } })
export const PracticeRay = meta.story({ args: { weapon: weapon('Practice Ray') } })

TwinCannon.test('names the best target in words', async ({ canvas }) => {
  await expect(canvas.getByText('Best against this')).toBeInTheDocument()
  await expect(canvas.getByText('4.2')).toBeInTheDocument()
})
