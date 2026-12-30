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
/** Every fetch rolls new dice, so a lesson never refetches on its own and is forgotten when it closes. */
export const lessonQuery = (id: string, attack: Attack) =>
  queryOptions({
    queryKey: ['lesson', id, attack],
    queryFn: () => api.lesson(id, attack),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
  })
export const armyQuery = queryOptions({ queryKey: ['army'], queryFn: api.army })
export const stratagemsQuery = queryOptions({ queryKey: ['stratagems'], queryFn: api.stratagems })
