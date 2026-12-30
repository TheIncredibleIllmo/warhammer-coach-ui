import { createMemoryHistory } from '@tanstack/react-router'
import { failing } from '@/mocks/handlers'
import preview from '../../.storybook/preview'
import { createApp } from './createApp'
import { usePreferences } from './preferences'

const show = (path: string) => () => createApp(createMemoryHistory({ initialEntries: [path] }))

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

export const ListSpanish = meta.story({
  render: show('/list'),
  beforeEach() {
    usePreferences.setState({ language: 'es-419' })
  },
})
