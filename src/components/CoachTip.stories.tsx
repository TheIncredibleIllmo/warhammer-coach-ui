import preview from '../../.storybook/preview'
import { CoachTip } from './CoachTip'

const meta = preview.meta({ component: CoachTip })

export const Tip = meta.story({ args: { tip: 'Keep one point for their turn.' } })
