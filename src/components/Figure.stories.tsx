import preview from '../../.storybook/preview'
import { Figure } from './Figure'

const meta = preview.meta({ component: Figure, args: { className: 'h-16 fill-bright' } })

export const Infantry = meta.story({ args: { kind: 'infantry' } })
export const Heavy = meta.story({ args: { kind: 'heavy' } })
export const Vehicle = meta.story({ args: { kind: 'vehicle' } })
export const Walker = meta.story({ args: { kind: 'walker' } })
