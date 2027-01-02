import { expect } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../.storybook/preview'
import { ExampleSums } from './ExampleSums'

const meta = preview.meta({
  component: ExampleSums,
  args: {
    sums: [
      { when: 'The target is at 12" or closer', parts: '8 attacks + 2 from RAPID FIRE', result: '10 dice' },
      { when: 'The target is farther than 12"', parts: '8 attacks', result: '8 dice' },
    ],
  },
})

export const TwoSums = meta.story({})
export const Empty = meta.story({ args: { sums: [] } })
export const Spanish = meta.story({
  args: {
    sums: [
      { when: 'El blanco está a 12" o menos', parts: '8 ataques + 2 de FUEGO RÁPIDO', result: '10 dados' },
    ],
  },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})

TwoSums.test('shows each sum with its condition and bold result', async ({ canvas }) => {
  const items = canvas.getAllByRole('listitem')
  await expect(items).toHaveLength(2)
  await expect(items[0]).toHaveTextContent('The target is at 12" or closer')
  await expect(items[0]).toHaveTextContent('8 attacks + 2 from RAPID FIRE = 10 dice')
  await expect(canvas.getByText('10 dice').tagName).toBe('STRONG')
  await expect(items[1]).toHaveTextContent('8 attacks = 8 dice')
})

Empty.test('renders nothing when empty', async ({ canvas }) => {
  await expect(canvas.queryAllByRole('listitem')).toHaveLength(0)
})

Spanish.test('formats the sum in Spanish', async ({ canvas }) => {
  const item = canvas.getByRole('listitem')
  await expect(item).toHaveTextContent('El blanco está a 12" o menos')
  await expect(item).toHaveTextContent('8 ataques + 2 de FUEGO RÁPIDO = 10 dados')
})
