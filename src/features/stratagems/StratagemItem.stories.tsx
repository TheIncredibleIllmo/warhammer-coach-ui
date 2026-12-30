import type { StratagemAdvice } from '@/api/client'
import { usePreferences } from '@/app/preferences'
import { stratagems } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { StratagemItem } from './StratagemItem'

const advice = stratagems[0] as StratagemAdvice

const meta = preview.meta({
  component: StratagemItem,
  decorators: [
    (Story) => (
      <ul>
        <Story />
      </ul>
    ),
  ],
})

export const EveryUnit = meta.story({
  args: { advice: { ...advice, usable: true, units: [] } },
})

export const NoUnit = meta.story({
  args: { advice: { ...advice, usable: false, units: [] } },
})

export const SomeUnitsSpanish = meta.story({
  args: { advice: { ...advice, usable: true, units: ['Line Squad', 'Iron Walker'] } },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})
