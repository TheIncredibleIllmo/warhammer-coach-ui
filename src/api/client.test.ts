import { describe, expect, it } from 'vitest'
import { mapUrl } from './client'

describe('mapUrl', () => {
  it('points at the picture of a table', () => {
    expect(mapUrl('harbor.svg')).toBe('/api/battlefield/maps/harbor.svg')
  })
  it('keeps a space or a slash inside the name', () => {
    expect(mapUrl('old harbor/east.svg')).toBe('/api/battlefield/maps/old%20harbor%2Feast.svg')
  })
})
