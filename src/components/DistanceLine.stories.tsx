import { expect } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../.storybook/preview'
import { DistanceLine } from './DistanceLine'

const meta = preview.meta({
  component: DistanceLine,
  args: { mark: 12, end: 24, near: '4 dice each', far: '2 dice each' },
})

export const HalfRange = meta.story({})
export const TooClose = meta.story({ args: { mark: 8, end: 24, near: 'Not here', far: 'May land here' } })
export const HalfRangeSpanish = meta.story({
  args: { near: '4 dados cada uno', far: '2 dados cada uno' },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})

HalfRangeSpanish.test('names both sides in Spanish, not English', async ({ canvas }) => {
  const line = canvas.getByRole('group', { name: '0" a 12": 4 dados cada uno. 12" a 24": 2 dados cada uno.' })
  await expect(line).toHaveTextContent('4 dados cada uno')
})

HalfRange.test('has both distances and what happens on each side, in words', async ({ canvas }) => {
  const line = canvas.getByRole('group', { name: '0" to 12": 4 dice each. 12" to 24": 2 dice each.' })
  await expect(line).toHaveTextContent('12"')
  await expect(line).toHaveTextContent('24"')
  await expect(line).toHaveTextContent('4 dice each')
  await expect(line).toHaveTextContent('2 dice each')
})

HalfRange.test('is drawn to scale', async ({ canvasElement }) => {
  await expect(canvasElement.querySelector<HTMLElement>('[data-near]')?.style.width).toBe('50%')
})

TooClose.test('is drawn to scale for another distance', async ({ canvasElement }) => {
  const width = canvasElement.querySelector<HTMLElement>('[data-near]')?.style.width ?? ''
  await expect(Number.parseFloat(width)).toBeCloseTo(33.3, 1)
})
