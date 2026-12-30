import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { DieFace } from './DieFace'

const meta = preview.meta({
  component: DieFace,
})

export const One = meta.story({
  args: { value: 1 },
  play: function testHasOnePip({ canvasElement }) {
    const circles = canvasElement.querySelectorAll('circle')
    expect(circles.length).toBe(1)
  },
})

export const Six = meta.story({
  args: { value: 6 },
  play: function testHasSixPips({ canvasElement }) {
    const circles = canvasElement.querySelectorAll('circle')
    expect(circles.length).toBe(6)
  },
})
