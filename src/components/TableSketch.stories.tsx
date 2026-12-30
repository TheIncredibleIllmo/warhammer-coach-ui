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
