import { z } from 'zod'
import type { Texts } from '@/i18n/en'

/** Names a message in the texts, so an error on screen follows the language. */
const message = (key: keyof Texts['list']) => key

/** The same limits as SaveArmyList.Validator in the API. */
export const listSchema = z.object({
  text: z.string().trim().min(1, message('missing')).max(20_000, message('tooLong')),
})

/** The text for the first error of a field. */
export function listErrorText(errors: ({ message: string } | undefined)[], texts: Texts['list']) {
  const text = texts[errors[0]?.message as keyof Texts['list']]
  return typeof text === 'string' ? text : undefined
}
