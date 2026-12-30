import { z } from 'zod'
import type { Texts } from '@/i18n/en'

export const factions = [
  { id: 'space-marines', name: 'Space Marines' },
  { id: 'custodes', name: 'Adeptus Custodes' },
  { id: 'imperial-knights', name: 'Imperial Knights' },
]

/** The same limits as SavePlayer.Validator in the API. */
export const playerSchema = (texts: Texts['settings']) =>
  z.object({
    callsign: z.string().trim().min(1, texts.callsignMissing).max(30, texts.callsignLong),
    faction: z.string().refine((id) => factions.some((f) => f.id === id), texts.factionMissing),
    cardsPerSession: z.number(texts.cardsNumber).int().min(5, texts.cardsFew).max(30, texts.cardsMany),
  })
