import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Notice } from './Notice'

const meta = preview.meta({
  component: Notice,
  args: { message: 'Your progress did not load. Is the API running?', onRetry: fn() },
})

export const WithRetry = meta.story({})
export const MessageOnly = meta.story({ args: { onRetry: undefined } })

WithRetry.test('offers a retry', async ({ canvas, userEvent, args }) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Try again' }))
  await expect(args.onRetry).toHaveBeenCalledOnce()
})
