import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HttpResponse, http } from 'msw'
import { type ReactNode, useState } from 'react'
import { expect, fn, within } from 'storybook/test'
import { usePreferences } from '@/app/preferences'
import { army } from '@/mocks/lessons'
import preview from '../../../.storybook/preview'
import { AttackPicker } from './AttackPicker'

function WithQuery({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }))
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>
}

const meta = preview.meta({
  component: AttackPicker,
  args: {
    choice: { melee: false, unit: 'iron-walker', weapon: 'Twin Cannon', target: 'line-squad' },
    onStart: fn(),
  },
  decorators: [
    (Story) => (
      <WithQuery>
        <Story />
      </WithQuery>
    ),
  ],
})

export const Open = meta.story({
  beforeEach: ({ msw }) => {
    usePreferences.setState({ language: 'es-419' })
    msw.use(
      http.get('/api/army', () =>
        HttpResponse.json({
          ...army,
          units: army.units.map((unit) =>
            unit.id === 'iron-walker'
              ? { ...unit, name: 'Caminante blindado de la vanguardia de práctica' }
              : unit,
          ),
        }),
      ),
    )
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Elegir otras unidades'))
    await expect(await canvas.findByRole('combobox', { name: 'Tu unidad' })).toBeVisible()
    await expect(canvas.getByRole('combobox', { name: 'Arma' })).toBeVisible()
    await expect(canvas.getByRole('combobox', { name: 'Enemigo' })).toBeVisible()
    await expect(
      await within(canvas.getByRole('combobox', { name: 'Enemigo' })).findByRole('group', {
        name: 'Dock Strike',
      }),
    ).toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Empezar con estas' })).toBeDisabled()
    await expect(canvas.getByText(/Heat Beam: todavía no\./)).toBeVisible()
  },
})
