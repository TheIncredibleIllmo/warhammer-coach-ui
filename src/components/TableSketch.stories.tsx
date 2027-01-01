import { expect } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../.storybook/preview'
import { TableSketch } from './TableSketch'

const meta = preview.meta({ component: TableSketch })

export const Deployment = meta.story({ args: { picture: 'Deployment' } })
export const Coherency = meta.story({ args: { picture: 'Coherency' } })
export const Engagement = meta.story({ args: { picture: 'Engagement' } })
export const Objective = meta.story({ args: { picture: 'Objective' } })
export const Cover = meta.story({ args: { picture: 'Cover' } })
export const Charge = meta.story({ args: { picture: 'Charge' } })
export const ChargeSpanish = meta.story({
  args: { picture: 'Charge' },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
export const Threat = meta.story({ args: { picture: 'Threat' } })
export const ThreatSpanish = meta.story({
  args: { picture: 'Threat' },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
export const Arrival = meta.story({ args: { picture: 'Arrival' } })
export const ArrivalSpanish = meta.story({
  args: { picture: 'Arrival' },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
export const PileIn = meta.story({ args: { picture: 'PileIn' } })
export const PileInSpanish = meta.story({
  args: { picture: 'PileIn' },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
export const Sight = meta.story({ args: { picture: 'Sight' } })
export const SightSpanish = meta.story({
  args: { picture: 'Sight' },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
export const Hidden = meta.story({ args: { picture: 'Hidden' } })
export const HiddenSpanish = meta.story({
  args: { picture: 'Hidden' },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
export const Walls = meta.story({ args: { picture: 'Walls' } })
export const WallsSpanish = meta.story({
  args: { picture: 'Walls' },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
export const Unknown = meta.story({
  args: { picture: 'FutureDrawing' as never },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument()
  },
})

Charge.test('the dice are not rolled yet', async ({ canvas }) => {
  await expect(canvas.getAllByText('?')).toHaveLength(2)
})

Hidden.test('says who sees your model', async ({ canvas }) => {
  await expect(canvas.getByText('15"')).toBeVisible()
  await expect(canvas.getByText(/Sees you/)).toBeVisible()
  await expect(canvas.getByText(/Cannot see you/)).toBeVisible()
})

Walls.test('says who goes through and who goes around', async ({ canvas }) => {
  await expect(canvas.getByText('Infantry: through')).toBeVisible()
  await expect(canvas.getByText('Vehicle: around')).toBeVisible()
})
