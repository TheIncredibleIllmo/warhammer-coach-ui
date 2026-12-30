import { expect, fn } from 'storybook/test'
import preview from '../../.storybook/preview'
import { Button } from './Button'

const meta = preview.meta({ component: Button, args: { children: 'Train 10 cards', onClick: fn() } })

export const Primary = meta.story({})
export const Quiet = meta.story({ args: { look: 'quiet', children: 'Settings' } })
export const Disabled = meta.story({ args: { disabled: true, children: 'Saving' } })

Primary.test('calls onClick', async ({ canvas, userEvent, args }) => {
  await userEvent.click(canvas.getByRole('button'))
  await expect(args.onClick).toHaveBeenCalledOnce()
})
