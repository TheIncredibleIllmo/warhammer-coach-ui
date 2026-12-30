import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { expect } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import preview from '../../.storybook/preview'
import { RuleRef } from './RuleRef'

const meta = preview.meta({
  component: RuleRef,
  beforeEach: () => {
    usePreferences.setState({ language: 'en-US' })
  },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <Story />
      </QueryClientProvider>
    ),
  ],
})

export const Section = meta.story({ args: { rule: '05.01' } })
export const OtherSource = meta.story({ args: { rule: 'Mission deck' } })
export const Missing = meta.story({ args: { rule: '99.99' } })

Section.test('opens the rule', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByText(/Core rules, section 05.01/))
  await expect(await canvas.findByText('Roll your dice on the table.')).toBeVisible()
})

Missing.test('explains when a section is unavailable', async ({ canvas, userEvent }) => {
  await userEvent.click(canvas.getByText(/Core rules, section 99.99/))
  await expect(
    await canvas.findByText('We could not open this section. Look it up in your rulebook.'),
  ).toBeVisible()
  await expect(canvas.queryByRole('alert')).not.toBeInTheDocument()
})
