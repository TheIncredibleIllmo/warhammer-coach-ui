import type { Actor, Opponent, OpponentSummary } from '@/api/client'

const crewStats = [
  { label: 'M', value: '6"', means: 'How far the unit moves.' },
  { label: 'T', value: '3', means: 'How hard it is to wound this unit.' },
  { label: 'W', value: '1', means: 'Wounds each model can lose.' },
]

/** An invented army of a harbor. */
export const opponent: Opponent = {
  id: 'dockers',
  name: 'Dock Strike',
  plays: 'A crowd that wants to reach you. Make it smaller before it charges.',
  isReal: true,
  units: [
    {
      id: 'dockers:tide-crew',
      name: 'Tide Crew',
      kind: 'infantry',
      models: 20,
      wounds: 20,
      danger: 'Crowd',
      watchOut: 'There are many of them. Use weapons with many attacks.',
      lit: null,
      stats: crewStats,
      answers: [
        {
          unit: 'line-squad',
          name: 'Line Squad',
          melee: false,
          role: 'Hold',
          wounds: 7,
          notCounted: [],
          weapon: 'Long Rifle',
        },
      ],
      weapons: [
        {
          name: 'Boat Hook',
          melee: true,
          count: 20,
          range: 0,
          attacks: '2',
          strength: 3,
          ap: 0,
          damage: '1',
        },
      ],
      abilities: ['Sea Legs'],
    },
    {
      id: 'dockers:harbor-crane',
      name: 'Harbor Crane',
      kind: 'vehicle',
      models: 1,
      wounds: 12,
      danger: 'Big',
      watchOut: 'Small guns hardly hurt it. Save your strongest weapons for it.',
      lit: 'T',
      stats: [
        { label: 'M', value: '8"', means: 'How far the unit moves.' },
        { label: 'T', value: '10', means: 'How hard it is to wound this unit.' },
        { label: 'W', value: '12', means: 'Wounds each model can lose.' },
      ],
      answers: [
        {
          unit: 'shield-squad',
          name: 'Shield Squad',
          melee: true,
          role: 'Fight',
          wounds: 4,
          notCounted: [],
          weapon: null,
        },
        {
          unit: 'iron-walker',
          name: 'Iron Walker',
          melee: false,
          role: 'Hunt',
          wounds: 3,
          notCounted: ['MELTA 2', 'HEAVY'],
          weapon: 'Twin Cannon',
        },
      ],
      weapons: [
        {
          name: 'Winch Gun',
          melee: false,
          count: 1,
          range: 36,
          attacks: 'D6',
          strength: 9,
          ap: 2,
          damage: 'D3+1',
        },
        {
          name: 'Iron Hook',
          melee: true,
          count: 1,
          range: 0,
          attacks: '4',
          strength: 12,
          ap: 3,
          damage: '3',
        },
      ],
      abilities: [],
    },
    {
      id: 'dockers:ghost-ship',
      name: 'Ghost Ship',
      kind: 'vehicle',
      models: 1,
      wounds: 1,
      danger: 'Big',
      watchOut: 'Small guns hardly hurt it. Save your strongest weapons for it.',
      lit: 'T',
      stats: crewStats,
      answers: [],
      weapons: [],
      abilities: [],
    },
  ],
}

export const opponents: OpponentSummary[] = [
  {
    id: opponent.id,
    name: opponent.name,
    plays: opponent.plays,
    isReal: true,
    units: opponent.units.map(({ id, name, kind, models }) => ({ id, name, kind, models })),
  },
]

/** What a player without enemy datasheets gets. */
export const practiceOpponent: Opponent = {
  id: 'practice',
  name: 'Practice opponent',
  plays: 'An invented army with one unit of each kind.',
  isReal: false,
  units: [],
}

/** The same units on the stage of a lesson. */
export const enemyCast: Actor[] = opponent.units.map(({ id, name, kind, models, stats }) => ({
  id,
  name,
  kind,
  models,
  stats: stats.map(({ label, value }) => ({ label, value })),
}))
