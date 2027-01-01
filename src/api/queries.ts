import { queryOptions } from '@tanstack/react-query'
import { type Attack, api } from './client'

export const progressQuery = queryOptions({ queryKey: ['progress'], queryFn: api.progress })
export const formatsQuery = queryOptions({
  queryKey: ['formats'],
  queryFn: api.formats,
  staleTime: Number.POSITIVE_INFINITY,
})
export const playerQuery = queryOptions({ queryKey: ['player'], queryFn: api.player })
export const lessonsQuery = queryOptions({ queryKey: ['lessons'], queryFn: api.lessons })
/** The API knows where the player stopped, so a lesson is asked for again each time it opens, and never in between. */
export const lessonQuery = (id: string, attack: Attack) =>
  queryOptions({
    queryKey: ['lesson', id, attack],
    queryFn: () => api.lesson(id, attack),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
  })
/** A section of the rulebook does not change while the app is open. */
export const ruleQuery = (section: string) =>
  queryOptions({
    queryKey: ['rule', section],
    queryFn: () => api.rule(section),
    staleTime: Number.POSITIVE_INFINITY,
  })
export const unitQuery = (id: string) => queryOptions({ queryKey: ['unit', id], queryFn: () => api.unit(id) })
export const armyQuery = queryOptions({ queryKey: ['army'], queryFn: api.army })
export const armyListQuery = queryOptions({ queryKey: ['armyList'], queryFn: api.armyList })
export const planQuery = queryOptions({ queryKey: ['plan'], queryFn: api.plan })
export const swapsQuery = queryOptions({ queryKey: ['swaps'], queryFn: api.swaps })
export const battlefieldQuery = queryOptions({ queryKey: ['battlefield'], queryFn: api.battlefield })
export const codexQuery = queryOptions({ queryKey: ['codex'], queryFn: api.codex })
export const opponentsQuery = queryOptions({ queryKey: ['opponents'], queryFn: api.opponents })
export const opponentQuery = (id: string) =>
  queryOptions({ queryKey: ['opponent', id], queryFn: () => api.opponent(id) })
export const stratagemsQuery = queryOptions({ queryKey: ['stratagems'], queryFn: api.stratagems })
