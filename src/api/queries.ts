import { queryOptions } from '@tanstack/react-query'
import { api } from './client'

export const progressQuery = queryOptions({ queryKey: ['progress'], queryFn: api.progress })
export const formatsQuery = queryOptions({
  queryKey: ['formats'],
  queryFn: api.formats,
  staleTime: Number.POSITIVE_INFINITY,
})
export const playerQuery = queryOptions({ queryKey: ['player'], queryFn: api.player })
