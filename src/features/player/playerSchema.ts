import { z } from 'zod'
import type { Texts } from '@/i18n/en'

export const factions = [
  { id: 'space-marines', name: 'Space Marines' },
  { id: 'custodes', name: 'Adeptus Custodes' },
  { id: 'imperial-knights', name: 'Imperial Knights' },
]

/** Names a message in the texts, so an error on screen follows the language. */
const message = (key: keyof Texts['settings']) => key

/** The same limits as SavePlayer.Validator in the API. */
export const playerSchema = z.object({
  callsign: z.string().trim().min(1, message('callsignMissing')).max(30, message('callsignLong')),
  faction: z.string().refine((id) => factions.some((f) => f.id === id), message('factionMissing')),
  cardsPerSession: z
    .number(message('cardsNumber'))
    .int(message('cardsNumber'))
    .min(5, message('cardsFew'))
    .max(30, message('cardsMany')),
})

/** The text for the first error of a field. */
export function errorText(errors: ({ message: string } | undefined)[], texts: Texts['settings']) {
  const text = texts[errors[0]?.message as keyof Texts['settings']]
  return typeof text === 'string' ? text : undefined
}
