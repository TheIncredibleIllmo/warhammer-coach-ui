import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { expect } from 'storybook/test'
import { rule, walkerGuide } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { WeaponCard } from './WeaponCard'

const meta = preview.meta({
  component: WeaponCard,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <Story />
      </QueryClientProvider>
    ),
  ],
})

const weapon = (name: string) => {
  const found = walkerGuide.weapons.find((item) => item.name === name)
  if (!found) throw new Error(`Missing mock weapon: ${name}`)
  return found
}

export const TwinCannon = meta.story({ args: { weapon: weapon('Twin Cannon') } })
export const CrushingClaw = meta.story({ args: { weapon: weapon('Crushing Claw') } })
export const PracticeRay = meta.story({ args: { weapon: weapon('Practice Ray') } })
export const KeywordRule = meta.story({
  args: {
    weapon: {
      ...weapon('Twin Cannon'),
      keywords: weapon('Twin Cannon').keywords.map((keyword) => ({ ...keyword, rule: rule.section })),
    },
  },
})
export const KeywordWithoutRule = meta.story({
  args: {
    weapon: {
      ...weapon('Twin Cannon'),
      keywords: weapon('Twin Cannon').keywords.map((keyword) => ({ ...keyword, rule: null })),
    },
  },
})

TwinCannon.test('names the best target in words', async ({ canvas }) => {
  await expect(canvas.getByText('Best against this')).toBeInTheDocument()
  await expect(canvas.getByText('4.2')).toBeInTheDocument()
})

KeywordRule.test('opens the rule for a keyword', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByText(/Core rules, section 05.01/))
  await expect(await canvas.findByText('Roll your dice on the table.')).toBeVisible()
})

KeywordWithoutRule.test('shows no rule for a keyword without one', async ({ canvas }) => {
  await expect(canvas.getByText('TWIN-LINKED')).toBeInTheDocument()
  await expect(canvas.queryByText(/Core rules, section|Source:/)).not.toBeInTheDocument()
})
