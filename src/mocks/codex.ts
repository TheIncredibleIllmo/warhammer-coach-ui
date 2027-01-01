import type { Codex, Detachment } from '@/api/client'
import { stratagems } from './lessons'

const plain = { rule: null, weapons: [], example: null }

/** An invented detachment of the player's list: our words, an example, points and a stratagem with advice. */
export const yours: Detachment = {
  name: 'Harbor Watch',
  yours: true,
  rule: {
    ...plain,
    name: 'Steady Lamps',
    means: 'Your walkers can see a little farther at night.',
    text: 'Friendly WALKER units have +2" to their lamps.',
    example: {
      text: 'Your Iron Walker lights up everything within 8" instead of 6".',
      dice: null,
      bars: null,
      distance: { mark: 8, end: 12, near: 'Lit', far: 'Dark' },
    },
  },
  enhancements: [
    {
      explained: {
        ...plain,
        name: 'Brass Whistle',
        means: 'Once per battle, everybody hears your captain.',
        text: 'CAPTAIN model only. Once per battle, this model whistles.',
      },
      points: 15,
    },
    {
      explained: {
        ...plain,
        name: 'Spare Oil',
        means: null,
        text: 'WALKER model only. The lamps burn longer.',
      },
      points: null,
    },
  ],
  stratagems: [
    {
      name: 'Practice Trick',
      cost: 1,
      certain: true,
      when: 'Your Command phase.',
      target: 'One friendly WALKER unit.',
      effect: 'That unit polishes its lamps.',
      advice: stratagems.find((item) => item.stratagem.id === 'practice-trick') ?? null,
    },
    {
      name: 'Foghorn',
      cost: 1,
      certain: false,
      when: 'Your opponent’s Shooting phase.',
      target: 'One friendly unit.',
      effect: 'The unit makes a lot of noise.',
      advice: null,
    },
  ],
}

/** One that the list does not use, with a cost that could not be read at all. */
export const other: Detachment = {
  name: 'Night Market',
  yours: false,
  rule: { ...plain, name: 'Open Late', means: null, text: 'Friendly units never close.' },
  enhancements: [],
  stratagems: [
    {
      name: 'Last Call',
      cost: null,
      certain: false,
      when: 'End of the Fight phase.',
      target: 'One friendly unit.',
      effect: 'The unit goes home.',
      advice: null,
    },
  ],
}

export const codex: Codex = {
  detachments: [yours, other],
  armyRules: [{ name: 'Harbor Rules', text: 'OPENING HOURS\nThe harbor is open.\n\nExcept in a storm.' }],
}

/** What the practice army gets. */
export const noCodex: Codex = { detachments: [], armyRules: [] }
