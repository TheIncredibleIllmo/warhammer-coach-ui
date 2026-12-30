import { describe, expect, it } from 'vitest'
import { playerSchema } from './playerSchema'

const valid = { callsign: 'Ana', faction: 'custodes', cardsPerSession: 10 }

describe('playerSchema', () => {
  it('accepts a valid player', () => {
    expect(playerSchema.safeParse(valid).success).toBe(true)
  })

  it.each([
    { callsign: '   ' },
    { callsign: 'x'.repeat(31) },
    { faction: 'unknown' },
    { cardsPerSession: 4 },
    { cardsPerSession: 31 },
  ])('rejects %o', (change) => {
    expect(playerSchema.safeParse({ ...valid, ...change }).success).toBe(false)
  })
})
