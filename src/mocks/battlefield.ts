import type { Battlefield } from '@/api/client'

/** Our own drawing of an empty table, in place of the maps of the library. */
export const tableDrawing =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 60"><rect width="44" height="60" fill="#555"/><circle cx="10" cy="12" r="2" fill="#ddd"/></svg>'

/** Invented missions of a harbor. */
export const battlefield: Battlefield = {
  disposition: 'Guard the Pier',
  matchups: [
    {
      opponent: 'Steal the Boats',
      mission: 'Quiet Night',
      scoring: [
        { when: 'End of your turn', what: 'You hold the lighthouse.', points: '3' },
        { when: 'End of the battle', what: 'Each boat that is still there.', points: '2 for each' },
      ],
      example: {
        text: 'You hold the lighthouse and keep two boats: 7 points.',
        dice: null,
        bars: null,
        distance: null,
      },
      tables: [
        {
          deployment: 'Long Pier',
          map: 'long-pier-1',
          homeDistance: 21.9,
          reach: [
            { unit: 'Iron Walker', move: 8, moves: 3 },
            { unit: 'Line Squad', move: 6, moves: 4 },
          ],
        },
        { deployment: 'Foggy Bay', map: 'foggy-bay-2', homeDistance: null, reach: [] },
      ],
    },
    {
      opponent: 'Map the Coast',
      mission: 'Hide the Lamps',
      scoring: [{ when: 'End of your turn', what: 'Nobody sees a lamp.', points: '4' }],
      example: null,
      tables: [
        {
          deployment: 'Low Tide',
          map: 'low-tide-1',
          homeDistance: 12,
          reach: [{ unit: 'Iron Walker', move: 8, moves: 2 }],
        },
      ],
    },
  ],
  secondaries: [
    {
      name: 'Count the Gulls',
      means: 'Look at many birds.',
      scoring: [{ when: 'End of any turn', what: 'Each gull you saw.', points: '2 for each, 5 at most' }],
      example: null,
    },
  ],
}

/** What an army without a known plan gets. */
export const noBattlefield: Battlefield = { disposition: null, matchups: [], secondaries: [] }
