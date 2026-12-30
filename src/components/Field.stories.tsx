import preview from '../../.storybook/preview'
import { Field, inputClass } from './Field'

const meta = preview.meta({ component: Field })

export const Valid = meta.story({
  args: {
    id: 'callsign',
    label: 'Callsign',
    children: <input id="callsign" className={inputClass} defaultValue="Recruit" />,
  },
})
export const Invalid = meta.story({
  args: {
    id: 'callsign',
    label: 'Callsign',
    error: 'Enter a callsign.',
    children: <input id="callsign" className={inputClass} aria-invalid aria-describedby="callsign-error" />,
  },
})
