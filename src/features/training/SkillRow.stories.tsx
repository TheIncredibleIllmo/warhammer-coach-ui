import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { expect } from 'storybook/test'
import type { SkillProgress } from '@/api/client'
import { usePreferences } from '@/app/preferences'
import { progress } from '@/mocks/data'
import preview from '../../../.storybook/preview'
import { SkillRow } from './SkillRow'

const hit = progress.skills[1] as SkillProgress
const wound = progress.skills[2] as SkillProgress
const save = progress.skills[3] as SkillProgress
const control = progress.skills[4] as SkillProgress

function WithRouter({ children }: { children: ReactNode }) {
  const [router] = useState(() =>
    createRouter({
      routeTree: createRootRoute({ component: () => <>{children}</> }),
      history: createMemoryHistory(),
    }),
  )
  return <RouterProvider router={router} />
}

const meta = preview.meta({
  component: SkillRow,
  decorators: [
    (Story) => (
      <WithRouter>
        <ul>
          <Story />
        </ul>
      </WithRouter>
    ),
  ],
})

export const NeverSeen = meta.story({
  args: { skill: control },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: /Objectives/ })).toBeVisible()
    await expect(canvas.getByText('New')).toBeVisible()
    await expect(canvas.getByText('0%')).toBeVisible()
  },
})

export const CardsDue = meta.story({
  args: { skill: wound },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: /Wound rolls/ })).toBeVisible()
    await expect(canvas.getByText('4 to repeat')).toBeVisible()
    await expect(canvas.getByText('24%')).toBeVisible()
  },
})

export const SomeUnseenSpanish = meta.story({
  args: {
    skill: {
      ...save,
      name: 'Tiradas de salvación y penetración de armadura',
      pitch: 'Armadura, penetración y la salvación que la ignora.',
    },
  },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('link', { name: /Tiradas de salvación y penetración de armadura/ }),
    ).toBeVisible()
    await expect(canvas.getByText('16 sin ver')).toBeVisible()
    await expect(canvas.getByText('4%')).toBeVisible()
  },
})

export const UpToDate = meta.story({
  args: { skill: hit },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('link', { name: /Hit rolls/ })).toBeVisible()
    await expect(canvas.getByText('Up to date')).toBeVisible()
    await expect(canvas.getByText('60%')).toBeVisible()
  },
})
