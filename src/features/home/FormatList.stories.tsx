import { expect } from 'storybook/test'
import { formats } from '@/mocks/data'
import preview from '../../../.storybook/preview'
import { FormatList } from './FormatList'

const meta = preview.meta({
  component: FormatList,
})

export const AllSizes = meta.story({
  args: {
    formats,
  },
})

AllSizes.test('marks only one size as playable', async ({ canvas }) => {
  expect(canvas.getAllByText('Training now')).toHaveLength(1)
  expect(canvas.getAllByText('Coming later')).toHaveLength(2)
})
