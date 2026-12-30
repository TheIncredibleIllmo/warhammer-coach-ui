import preview from '../../.storybook/preview'
import { FactList } from './FactList'

const meta = preview.meta({
  component: FactList,
  decorators: [
    (Story) => (
      <div className="rounded-xl bg-bone p-6 text-ink">
        <Story />
      </div>
    ),
  ],
})

export const Numbers = meta.story({
  args: {
    facts: [
      { label: 'Save', value: '2+' },
      { label: 'AP', value: '-3' },
      { label: 'Invulnerable', value: '4+' },
    ],
  },
})
export const Sentence = meta.story({
  args: { facts: [{ label: 'Situation', value: 'Your unit advanced and has Assault weapons' }] },
})
