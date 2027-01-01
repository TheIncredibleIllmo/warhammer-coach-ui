import { expect } from 'storybook/test'
import { goneStrip, movedStrip, startStrip } from '@/mocks/strips'
import preview from '../../.storybook/preview'
import { TableStrip } from './TableStrip'

const meta = preview.meta({ component: TableStrip, args: { strip: startStrip } })

export const Start = meta.story({})
export const Moved = meta.story({ args: { strip: movedStrip } })
export const NobodyLeft = meta.story({ args: { strip: goneStrip } })
export const MovedBack = meta.story({
  args: {
    strip: {
      ...startStrip,
      measure: null,
      spots: startStrip.spots.map((spot) => (spot.mark === 'Holder' ? { ...spot, from: 9 } : spot)),
    },
  },
})
MovedBack.test('points the arrow the way the unit went', async ({ canvasElement }) => {
  await expect(canvasElement.querySelector('[data-arrow="left"]')).not.toBeNull()
})
export const OnPhone = meta.story({
  args: { strip: movedStrip },
  globals: { viewport: { value: 'mobile1' } },
})

Start.test('says who stands where, and measures', async ({ canvas }) => {
  await expect(
    canvas.getByRole('img', {
      name: 'The table in inches, from your side to theirs. Line Squad: 2. Near objective: 8. Iron Walker: 11. Tide Crew: 26. Middle objective: 28. Distance measured: 15 inches.',
    }),
  ).toBeVisible()
  await expect(canvas.getByText('15"')).toBeVisible()
  await expect(canvas.getByText('Your side')).toBeVisible()
  await expect(canvas.getByText('Their side')).toBeVisible()
  for (const name of ['Line Squad', 'Iron Walker', 'Tide Crew', 'Near objective', 'Middle objective'])
    await expect(canvas.getByText(name)).toBeVisible()
})

Moved.test('shows where the unit stood before', async ({ canvas, canvasElement }) => {
  await expect(canvas.getByText('7"')).toBeVisible()
  await expect(canvasElement.querySelectorAll('[data-from]')).toHaveLength(1)
})

NobodyLeft.test(
  'crosses out an enemy that is gone, and measures nothing',
  async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('img', { name: /Tide Crew: nobody left\./ })).toBeVisible()
    await expect(canvasElement.querySelectorAll('[data-gone]')).toHaveLength(1)
    await expect(canvas.queryByText(/^\d+"$/)).toBeNull()
  },
)

Start.test('the two objectives look different', async ({ canvas, canvasElement }) => {
  // Once in the drawing, once in the list.
  await expect(canvasElement.querySelectorAll('[data-shape="middle"]')).toHaveLength(2)
  await expect(canvas.queryByText('Where it stood before the move')).toBeNull()
  await expect(canvas.queryByText('removed')).toBeNull()
})

Moved.test('the list explains the faint mark', async ({ canvas, canvasElement }) => {
  await expect(canvas.getByText('Where it stood before the move')).toBeVisible()
  await expect(canvasElement.querySelectorAll('[data-legend="from"]')).toHaveLength(1)
})

NobodyLeft.test('the list says who was removed', async ({ canvas }) => {
  await expect(canvas.getByText('removed').closest('li')).toHaveTextContent('Tide Crew')
})

Moved.test(
  'a unit on an objective stands right above it, one in front of it does not',
  async ({ canvasElement }) => {
    const x = (mark: string) =>
      Number(
        /translate\(([\d.]+)px/.exec(
          canvasElement.querySelector<SVGGElement>(`[data-mark="${mark}"]`)?.style.transform ?? '',
        )?.[1],
      )
    await expect(x('Holder')).toBe(x('NearObjective'))
    await expect(x('Enemy')).toBeLessThan(x('MiddleObjective') - 12)
  },
)
