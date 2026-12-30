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
export const Unknown = meta.story({
  args: { picture: 'FutureDrawing' as never },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).not.toBeInTheDocument()
  },
})
