import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Preferences = { autoAdvance: boolean; toggleAutoAdvance: () => void }

/** Choices that belong to this device, not to the player's progress. */
export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      autoAdvance: false,
      toggleAutoAdvance: () => set((state) => ({ autoAdvance: !state.autoAdvance })),
    }),
    { name: 'coach-preferences' },
  ),
)
