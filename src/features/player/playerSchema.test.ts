import { describe, expect, it } from 'vitest'
import { en } from '@/i18n/en'
import { errorText, playerSchema } from './playerSchema'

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
    { cardsPerSession: 7.5 },
    { cardsPerSession: Number.NaN },
  ])('rejects %o with a text of ours', (change) => {
    const { error } = playerSchema.safeParse({ ...valid, ...change })
    expect(errorText(error?.issues ?? [], en.settings)).toBeTruthy()
  })
})
