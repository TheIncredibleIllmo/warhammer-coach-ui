import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { expect, within } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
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

const twinCannon = [weapon('Twin Cannon')]
const crushingClaw = [weapon('Crushing Claw')]
const practiceRay = [weapon('Practice Ray')]
const arcLamp = walkerGuide.weapons.filter((item) => item.weapon === 'Arc Lamp')
const fiveArcLamps = arcLamp.map((mode) => ({ ...mode, count: 5 }))
const steadyTargets = weapon('Arc Lamp - Steady').against
const tiedArcLamp = arcLamp.map((mode) => ({
  ...mode,
  against: steadyTargets,
}))
const spanish = {
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
}

export const TwinCannon = meta.story({ args: { modes: twinCannon } })
export const SeveralWeapons = meta.story({ args: { modes: fiveArcLamps } })
export const Modes = meta.story({ args: { modes: arcLamp } })
export const TiedModes = meta.story({ args: { modes: tiedArcLamp } })
export const CrushingClaw = meta.story({ args: { modes: crushingClaw } })
export const PracticeRay = meta.story({ args: { modes: practiceRay } })
export const TwinCannonSpanish = meta.story({ ...spanish, args: { modes: twinCannon } })
export const SeveralWeaponsSpanish = meta.story({ ...spanish, args: { modes: fiveArcLamps } })
export const ModesSpanish = meta.story({ ...spanish, args: { modes: arcLamp } })
export const CrushingClawSpanish = meta.story({ ...spanish, args: { modes: crushingClaw } })
export const PracticeRaySpanish = meta.story({ ...spanish, args: { modes: practiceRay } })
export const KeywordRule = meta.story({
  args: {
    modes: twinCannon.map((mode) => ({
      ...mode,
      keywords: mode.keywords.map((keyword) => ({ ...keyword, rule: rule.section })),
    })),
  },
})
export const KeywordWithoutRule = meta.story({
  args: {
    modes: twinCannon.map((mode) => ({
      ...mode,
      keywords: mode.keywords.map((keyword) => ({ ...keyword, rule: null })),
    })),
  },
})

TwinCannon.test('names the best target in words', async ({ canvas }) => {
  const target = canvas.getByText('A crowd of light soldiers').closest('li')
  await expect(target).toHaveTextContent('Best of these four')
  await expect(target).toHaveTextContent('Usually removes 4 of 10 models')
})

Modes.test('recommends the mode with the largest share', async ({ canvas }) => {
  await expect(canvas.getByText('A crowd of light soldiers: use Flare')).toBeVisible()
  await expect(canvas.queryByText('Best of these four')).not.toBeInTheDocument()
})

TiedModes.test('leaves out tied recommendations', async ({ canvas }) => {
  await expect(canvas.queryByText(/A crowd of light soldiers: use/)).not.toBeInTheDocument()
})

KeywordRule.test('opens the rule for a keyword', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'TWIN-LINKED' }))
  const dialog = within(canvas.getByRole('dialog', { name: 'TWIN-LINKED' }))
  await userEvent.click(dialog.getByText(/Core rules, section 05.01/))
  await expect(await dialog.findByText('Roll your dice on the table.')).toBeVisible()
})

KeywordWithoutRule.test('shows no rule for a keyword without one', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'TWIN-LINKED' }))
  const dialog = within(canvas.getByRole('dialog', { name: 'TWIN-LINKED' }))
  await expect(dialog.queryByText(/Core rules, section|Source:/)).not.toBeInTheDocument()
})
