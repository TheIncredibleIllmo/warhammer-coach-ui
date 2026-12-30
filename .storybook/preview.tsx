import addonA11y from '@storybook/addon-a11y'
import addonVitest from '@storybook/addon-vitest'
import { definePreview } from '@storybook/react-vite'
import addonMsw from 'msw-storybook-addon'
import { handlers } from '../src/mocks/handlers'
import '../src/styles.css'

export default definePreview({
  addons: [addonA11y(), addonVitest(), addonMsw()],
  parameters: { a11y: { test: 'error' }, layout: 'padded' },
  beforeEach({ msw }) {
    msw.use(...handlers())
  },
})
