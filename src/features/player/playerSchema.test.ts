import { describe, expect, it } from 'vitest'
import { en } from '@/i18n/en'
import { playerSchema } from './playerSchema'

const schema = playerSchema(en.settings)
const valid = { callsign: 'Ana', faction: 'custodes', cardsPerSession: 10 }

describe('playerSchema', () => {
  it('accepts a valid player', () => {
    expect(schema.safeParse(valid).success).toBe(true)
  })

  it.each([
    { callsign: '   ' },
    { callsign: 'x'.repeat(31) },
    { faction: 'unknown' },
    { cardsPerSession: 4 },
    { cardsPerSession: 31 },
  ])('rejects %o', (change) => {
    expect(schema.safeParse({ ...valid, ...change }).success).toBe(false)
  })
})
