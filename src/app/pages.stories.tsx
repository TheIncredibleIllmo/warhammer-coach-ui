import { createMemoryHistory } from '@tanstack/react-router'
import { HttpResponse, http } from 'msw'
import type { ArmyList } from '@/api/client'
import { savedArmyList } from '@/mocks/data'
import { failing } from '@/mocks/handlers'
import preview from '../../.storybook/preview'
import { createApp } from './createApp'
import { usePreferences } from './preferences'

const show = (path: string) => () => createApp(createMemoryHistory({ initialEntries: [path] }))

const unknownArmyList: ArmyList = {
  ...savedArmyList,
  name: 'Unknown Vanguard',
  inUse: false,
  units: [
    { name: 'Ridge Riders', points: 150, id: null },
    { name: 'Sky Scouts', points: 120, id: null },
  ],
}

const meta = preview.meta({ parameters: { layout: 'fullscreen' } })

export const Units = meta.story({ render: show('/units') })

export const UnitsOffline = meta.story({
  render: show('/units'),
  beforeEach({ msw }) {
    msw.use(failing('/api/army'))
  },
})

export const Unit = meta.story({ render: show('/units/iron-walker') })

export const UnitSpanish = meta.story({
  render: show('/units/iron-walker'),
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
})

export const List = meta.story({ render: show('/list') })

export const ListSaved = meta.story({
  render: show('/list'),
  beforeEach({ msw }) {
    msw.use(http.get('/api/army/list', () => HttpResponse.json(savedArmyList)))
  },
})

export const ListNotInUse = meta.story({
  render: show('/list'),
  beforeEach({ msw }) {
    msw.use(http.get('/api/army/list', () => HttpResponse.json(unknownArmyList)))
  },
})

export const ListNotInUseSpanish = meta.story({
  render: show('/list'),
  beforeEach({ msw }) {
    usePreferences.setState({ language: 'es-419' })
    msw.use(http.get('/api/army/list', () => HttpResponse.json(unknownArmyList)))
  },
})

export const ListSpanish = meta.story({
  render: show('/list'),
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
})

export const Plan = meta.story({ render: show('/plan') })

export const PlanSpanish = meta.story({
  render: show('/plan'),
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
})
