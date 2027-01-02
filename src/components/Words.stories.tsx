import { expect, within } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../.storybook/preview'
import { Words } from './Words'

const meta = preview.meta({
  component: Words,
  args: {
    words: [
      { name: 'Cover', means: 'Terrain that protects a unit.' },
      {
        name: 'Engine songs',
        means: 'A song for the crew. Pick one.',
        choices: [
          { name: 'Loud', means: 'Move farther' },
          { name: 'Quiet', means: 'Hide better' },
        ],
      },
    ],
  },
})

export const OnPage = meta.story({})
export const InWindow = meta.story({ args: { inWindow: true } })
export const Empty = meta.story({ args: { words: [] } })
export const Spanish = meta.story({
  args: { words: [{ name: 'Cobertura', means: 'Terreno que protege a una unidad.' }] },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
})

OnPage.test('opens a word in a small window and shows its choices', async ({ canvas, userEvent }) => {
  await expect(canvas.getByText('Words to know')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Engine songs' }))

  const dialog = within(await canvas.findByRole('dialog', { name: 'Engine songs' }))
  await expect(dialog.getByText('A song for the crew. Pick one.')).toBeVisible()
  await expect(dialog.getByText('Loud').closest('div')).toHaveTextContent('Move farther')
  await expect(dialog.getByText('Quiet').closest('div')).toHaveTextContent('Hide better')
})

InWindow.test('unfolds a word in place without opening a dialog', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByText('Cover'))
  await expect(canvas.getByText('Terrain that protects a unit.')).toBeVisible()
  await expect(canvas.queryByRole('dialog')).not.toBeInTheDocument()
})

Empty.test('renders nothing when empty', async ({ canvas }) => {
  await expect(canvas.queryByText('Words to know')).not.toBeInTheDocument()
})

Spanish.test('uses the Spanish label', async ({ canvas }) => {
  await expect(canvas.getByText('Palabras que conviene saber')).toBeVisible()
})
