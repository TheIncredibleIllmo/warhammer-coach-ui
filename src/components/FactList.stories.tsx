import preview from '../../.storybook/preview'
import { FactList } from './FactList'

const meta = preview.meta({ component: FactList })

export const Numbers = meta.story({
  args: {
    facts: [
      { label: 'Save', value: '2+' },
      { label: 'AP', value: '-3' },
      { label: 'Invulnerable', value: '4+' },
    ],
  },
})
export const WithUnits = meta.story({
  args: {
    facts: [
      { label: 'Strength', value: '4', of: 'Long Rifle (Line Squad)', kind: 'infantry' },
      { label: 'Toughness', value: '9', of: 'Iron Walker', kind: 'walker' },
    ],
  },
})
export const Sentence = meta.story({
  args: { facts: [{ label: 'Situation', value: 'Your unit advanced and has Assault weapons' }] },
})
