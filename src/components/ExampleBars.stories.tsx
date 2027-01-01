import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { ExampleBars } from './ExampleBars'

const meta = preview.meta({
  component: ExampleBars,
  args: {
    bars: [
      { label: 'More than 12" away', value: 10, best: false },
      { label: 'Within 12"', value: 20, best: true },
    ],
  },
})

export const TwoBars = meta.story({})
export const NothingAtAll = meta.story({ args: { bars: [{ label: 'No dice', value: 0, best: false }] } })
export const FractionalNumber = meta.story({
  args: { bars: [{ label: 'Average hits', value: 2.3333333333333335, best: true }] },
})

TwoBars.test('shows each number in words, and as a length', async ({ canvas, canvasElement }) => {
  const items = canvas.getAllByRole('listitem')
  await expect(items).toHaveLength(2)
  await expect(items[0]).toHaveTextContent('More than 12" away')
  await expect(items[0]).toHaveTextContent('10')
  await expect(items[1]).toHaveTextContent('20')
  const lengths = [...canvasElement.querySelectorAll<HTMLElement>('[data-length]')]
  await expect(lengths.map((bar) => bar.style.width)).toEqual(['50%', '100%'])
  await expect(lengths[1]).toHaveClass('bg-accent')
  await expect(lengths[0]).toHaveClass('bg-soft')
})

TwoBars.test('the best bar says so in words, not only in colour', async ({ canvas }) => {
  const items = canvas.getAllByRole('listitem')
  await expect(items[1]).toHaveTextContent('✓ Best')
  await expect(items[0]).not.toHaveTextContent('Best')
})

NothingAtAll.test('zero has no length', async ({ canvasElement }) => {
  await expect(canvasElement.querySelector<HTMLElement>('[data-length]')?.style.width).toBe('0%')
})

FractionalNumber.test('rounds the number to one decimal', async ({ canvas }) => {
  await expect(canvas.getByText('2.3')).toBeInTheDocument()
  await expect(canvas.queryByText(/2\.33/)).toBeNull()
})
