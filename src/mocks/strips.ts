import type { Strip } from '@/api/client'

const objectives: Strip['spots'] = [
  { mark: 'NearObjective', name: 'Near objective', at: 8, from: null, gone: false },
  { mark: 'MiddleObjective', name: 'Middle objective', at: 28, from: null, gone: false },
]

/** Before anybody moved. */
export const startStrip: Strip = {
  length: 30,
  spots: [
    { mark: 'Holder', name: 'Line Squad', at: 2, from: null, gone: false },
    { mark: 'Fighter', name: 'Iron Walker', at: 11, from: null, gone: false },
    { mark: 'Enemy', name: 'Tide Crew', at: 26, from: null, gone: false },
    ...objectives,
  ],
  measure: { from: 'Fighter', to: 'Enemy', inches: 15 },
}

/** The fighter moved up by 8 inches. */
export const movedStrip: Strip = {
  length: 30,
  spots: [
    { mark: 'Holder', name: 'Line Squad', at: 8, from: null, gone: false },
    { mark: 'Fighter', name: 'Iron Walker', at: 19, from: 11, gone: false },
    { mark: 'Enemy', name: 'Tide Crew', at: 26, from: null, gone: false },
    ...objectives,
  ],
  measure: { from: 'Fighter', to: 'Enemy', inches: 7 },
}

/** Nobody of the enemy is left, and the fighter stands on the middle objective. */
export const goneStrip: Strip = {
  length: 30,
  spots: [
    { mark: 'Holder', name: 'Line Squad', at: 8, from: null, gone: false },
    { mark: 'Fighter', name: 'Iron Walker', at: 28, from: 26, gone: false },
    { mark: 'Enemy', name: 'Tide Crew', at: 26, from: null, gone: true },
    ...objectives,
  ],
  measure: null,
}
