import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { expect } from 'storybook/test'
import { walkerGuide } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { AbilityCard } from './AbilityCard'

const meta = preview.meta({
  component: AbilityCard,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <Story />
      </QueryClientProvider>
    ),
  ],
})

const explained = (name: string) => {
  const found = walkerGuide.explained.find((item) => item.name === name)
  if (!found) throw new Error(`Missing mock explained ability: ${name}`)
  return found
}

export const Dice = meta.story({ args: { ability: explained('Deadly Demise 1') } })
export const Bars = meta.story({ args: { ability: explained('Old Engine') } })
export const Distance = meta.story({ args: { ability: explained('RAPID FIRE 2') } })
export const NoExample = meta.story({
  args: { ability: { ...explained('Old Engine'), example: null } },
})
export const NoPlainWords = meta.story({ args: { ability: explained('Loud Horn') } })

Dice.test('shows the ability, its dice example, and marks plus words', async ({ canvas, canvasElement }) => {
  await expect(canvas.getByRole('heading', { level: 3, name: 'Deadly Demise 1' })).toBeInTheDocument()
  await expect(canvas.getByText('It may explode when it is destroyed.')).toBeInTheDocument()
  await expect(canvas.getByText('Example')).toBeInTheDocument()
  await expect(canvas.getByText('It is destroyed and you roll one dice.')).toBeInTheDocument()
  await expect(canvas.getByText(/Core rules, section 24.08/)).toBeInTheDocument()

  const items = canvas.getAllByRole('listitem')
  await expect(items).toHaveLength(2)
  await expect(items[0]).toHaveAccessibleName('6: it explodes')
  await expect(items[0]).toHaveTextContent('✓')
  await expect(items[1]).toHaveAccessibleName('5: nothing happens')
  await expect(items[1]).toHaveTextContent('✕')
  await expect(canvasElement.querySelectorAll('.border-dashed')).toHaveLength(1)
})

Bars.test('shows numbers and bar lengths, not only color', async ({ canvas, canvasElement }) => {
  await expect(canvas.getByRole('heading', { level: 3, name: 'Old Engine' })).toBeInTheDocument()
  await expect(canvas.getByText('In round one it moves 4" instead of 8".')).toBeInTheDocument()
  await expect(canvas.getByText('Round one')).toBeInTheDocument()
  await expect(canvas.getByText('4')).toBeInTheDocument()
  await expect(canvas.getByText('Later')).toBeInTheDocument()
  await expect(canvas.getByText('8')).toBeInTheDocument()
  const lengths = [...canvasElement.querySelectorAll<HTMLElement>('[data-length]')]
  await expect(lengths.map((bar) => bar.style.width)).toEqual(['50%', '100%'])
  await expect(canvas.getByText('As printed on the datasheet')).toBeInTheDocument()
})

Distance.test(
  'names the weapon and shows the distance in words and dashed line',
  async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { level: 3, name: 'RAPID FIRE 2' })).toBeInTheDocument()
    await expect(canvas.getByText('On: Twin Cannon')).toBeInTheDocument()
    const line = canvas.getByRole('group', { name: '0" to 12": 10 dice. 12" to 24": 8 dice.' })
    await expect(line).toHaveTextContent('12"')
    await expect(line).toHaveTextContent('24"')
    await expect(line).toHaveTextContent('10 dice')
    await expect(line).toHaveTextContent('8 dice')
    await expect(canvasElement.querySelectorAll('.border-dashed')).toHaveLength(1)
  },
)

NoExample.test('leaves out the example box when there is no example', async ({ canvas }) => {
  await expect(canvas.getByRole('heading', { level: 3, name: 'Old Engine' })).toBeInTheDocument()
  await expect(canvas.getByText('Do not count on it in round one.')).toBeInTheDocument()
  await expect(canvas.queryByText('Example')).not.toBeInTheDocument()
})

NoPlainWords.test(
  'shows the printed text open with the note when there are no plain words',
  async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 3, name: 'Loud Horn' })).toBeInTheDocument()
    await expect(
      canvas.getByText('You can read the datasheet text below. There’s no plain-language explanation yet.'),
    ).toBeInTheDocument()
    await expect(canvas.getByText('Everybody hears this invented unit.')).toBeVisible()
    await expect(canvas.queryByText('As printed on the datasheet')).not.toBeInTheDocument()
  },
)
