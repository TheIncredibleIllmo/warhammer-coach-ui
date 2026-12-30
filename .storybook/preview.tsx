import addonA11y from '@storybook/addon-a11y'
import addonVitest from '@storybook/addon-vitest'
import { definePreview } from '@storybook/react-vite'
import { MotionGlobalConfig } from 'motion/react'
import addonMsw from 'msw-storybook-addon'
import { usePreferences } from '../src/app/preferences'
import { handlers } from '../src/mocks/handlers'
import '../src/styles.css'

// Tests read contrast at once, and half-faded text would fail it.
MotionGlobalConfig.skipAnimations = import.meta.env.MODE === 'test'

export default definePreview({
  addons: [addonA11y(), addonVitest(), addonMsw()],
  parameters: { a11y: { test: 'error' }, layout: 'padded' },
  beforeEach({ msw }) {
    // Stories share one browser, so a story that changes the language would change it for the next.
    usePreferences.setState(usePreferences.getInitialState())
    msw.use(...handlers())
  },
})
