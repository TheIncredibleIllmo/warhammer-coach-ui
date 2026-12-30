import { type Language, usePreferences } from '@/app/preferences'
import { en, type Texts } from './en'
import { es } from './es'

export const texts: Record<Language, Texts> = { 'en-US': en, 'es-419': es }

/** The texts of the app in the language of the player. */
export const useTexts = () => texts[usePreferences((state) => state.language)]
