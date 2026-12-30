import { describe, expect, it } from 'vitest'
import { playerSchema } from './playerSchema'

describe('playerSchema', () => {
  it('should validate a valid player', () => {
    const validPlayer = { callsign: 'Ana', faction: 'custodes', cardsPerSession: 10 }
    expect(playerSchema.safeParse(validPlayer).success).toBe(true)
  })

  it.each([
    { callsign: '   ' },
    { callsign: 'x'.repeat(31) },
    { faction: 'unknown' },
    { cardsPerSession: 4 },
    { cardsPerSession: 31 },
  ])('should fail validation for: %s', (invalidPlayer) => {
    expect(playerSchema.safeParse(invalidPlayer).success).toBe(false)
  })
})
