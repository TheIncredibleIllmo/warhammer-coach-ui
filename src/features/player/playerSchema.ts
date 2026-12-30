import { z } from 'zod'

export const factions = [
  { id: 'space-marines', name: 'Space Marines' },
  { id: 'custodes', name: 'Adeptus Custodes' },
  { id: 'imperial-knights', name: 'Imperial Knights' },
]

/** The same limits as SavePlayer.Validator in the API. */
export const playerSchema = z.object({
  callsign: z.string().trim().min(1, 'Enter a callsign.').max(30, 'Use 30 characters or fewer.'),
  faction: z.string().refine((id) => factions.some((f) => f.id === id), 'Choose a faction.'),
  cardsPerSession: z
    .number('Enter a number from 5 to 30.')
    .int()
    .min(5, 'Train at least 5 cards.')
    .max(30, 'Train 30 cards or fewer.'),
})
