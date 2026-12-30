import preview from '../../.storybook/preview'
import { RuleRef } from './RuleRef'

const meta = preview.meta({ component: RuleRef })

export const Section = meta.story({ args: { rule: '05.02' } })
export const OtherSource = meta.story({ args: { rule: 'Mission deck' } })
