import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest'
import { usePreferences } from '@/app/preferences'
import { handlers } from './handlers'

export const server = setupServer()

// jsdom has no scrolling and prints a warning on every page change.
vi.stubGlobal('scrollTo', () => {})

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
beforeEach(() => server.use(...handlers()))
afterEach(() => {
  cleanup()
  server.resetHandlers()
  usePreferences.setState(usePreferences.getInitialState())
  localStorage.clear()
})
afterAll(() => server.close())
