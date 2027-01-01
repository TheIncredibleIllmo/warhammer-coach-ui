import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { WithRouter } from '../../.storybook/WithRouter'
import { Missing } from './Missing'

const meta = preview.meta({
  component: Missing,
  decorators: [
    (Story) => (
      <WithRouter>
        <Story />
      </WithRouter>
    ),
  ],
  args: {
    message: 'This unit is not in your army. Go back and pick one from the list.',
    to: '/units',
    back: 'All units',
  },
})

export const Default = meta.story({})

Default.test('shows the message and a link back without a button', async ({ canvas }) => {
  await expect(
    await canvas.findByText('This unit is not in your army. Go back and pick one from the list.'),
  ).toBeVisible()
  await expect(canvas.getByRole('link', { name: 'All units' })).toHaveAttribute('href', '/units')
  await expect(canvas.queryByRole('button')).toBeNull()
})
