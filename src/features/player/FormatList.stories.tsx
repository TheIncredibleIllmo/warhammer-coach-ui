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

AllSizes.test('shows only playable sizes and notes that others come later', async ({ canvas }) => {
  expect(canvas.getByText('Incursion')).toBeVisible()
  expect(canvas.getAllByText('Training now')).toHaveLength(1)
  expect(canvas.queryByText('Combat Patrol')).not.toBeInTheDocument()
  expect(canvas.queryByText('Strike Force')).not.toBeInTheDocument()
  expect(canvas.getByText('More sizes come later.')).toBeVisible()
})

export const OnlyPlayable = meta.story({
  args: {
    formats: formats.filter((format) => format.playable),
  },
})

OnlyPlayable.test('omits the later note when no other sizes exist', async ({ canvas }) => {
  expect(canvas.getByText('Incursion')).toBeVisible()
  expect(canvas.queryByText('More sizes come later.')).not.toBeInTheDocument()
})
