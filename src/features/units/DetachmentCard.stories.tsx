import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { expect } from 'storybook/test'
import { other, yours } from '@/mocks/codex'
import preview from '../../../.storybook/preview'
import { DetachmentCard } from './DetachmentCard'

const meta = preview.meta({
  component: DetachmentCard,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <Story />
      </QueryClientProvider>
    ),
  ],
})

export const Yours = meta.story({ args: { detachment: yours } })
export const WithoutEnhancements = meta.story({ args: { detachment: other } })

Yours.test('shows the rule and enhancements with points', async ({ canvas }) => {
  await expect(canvas.getByText('Steady Lamps')).toBeInTheDocument()
  await expect(canvas.getByText('15 points')).toBeInTheDocument()
  await expect(canvas.getByText('Points: look in the official app')).toBeInTheDocument()
})

WithoutEnhancements.test('shows the rule but no enhancements', async ({ canvas }) => {
  await expect(canvas.getByText('Open Late')).toBeInTheDocument()
  await expect(canvas.queryByText('Enhancements: upgrades for one character')).not.toBeInTheDocument()
})
