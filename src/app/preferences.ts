import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** English (USA) and Spanish (Latin America). */
export type Language = 'en-US' | 'es-419'

type Preferences = {
  autoAdvance: boolean
  toggleAutoAdvance: () => void
  language: Language
  setLanguage: (language: Language) => void
}

/** The first language of the browser that the app speaks. */
export function pickLanguage(wanted: readonly string[]): Language {
  const found = wanted.find((language) => /^(en|es)\b/i.test(language))
  return found?.toLowerCase().startsWith('es') ? 'es-419' : 'en-US'
}

/** Choices that belong to this device, not to the player's progress. */
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      autoAdvance: false,
      toggleAutoAdvance: () => set((state) => ({ autoAdvance: !state.autoAdvance })),
      language: pickLanguage(navigator.languages),
      setLanguage: (language) => set({ language }),
    }),
    { name: 'coach-preferences' },
  ),
)
