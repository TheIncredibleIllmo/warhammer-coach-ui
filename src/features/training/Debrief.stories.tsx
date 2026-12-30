import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import { expect, fn } from 'storybook/test'
import type { AnswerResult, Question } from '@/api/client'
import { usePreferences } from '@/app/preferences'
import { answers, questions } from '@/mocks/data'
import preview from '../../../.storybook/preview'
import { Debrief } from './Debrief'
import type { DrillState } from './drillSlice'

const woundHard = questions[0] as Question
const advanceCharge = questions[1] as Question
const woundEasy = questions[2] as Question

const woundHardAnswer = answers['wound-4-8'] as Pick<AnswerResult, 'answer' | 'why' | 'rule'>
const advanceChargeAnswer = answers['turn-advance-charge'] as Pick<AnswerResult, 'answer' | 'why' | 'rule'>
const woundEasyAnswer = answers['wound-8-4'] as Pick<AnswerResult, 'answer' | 'why' | 'rule'>

const someMissed: DrillState['outcomes'] = [
  {
    question: woundHard,
    reveal: { ...woundHardAnswer, choice: '4+', correct: false, streak: 0, xpEarned: 2 },
  },
  {
    question: advanceCharge,
    reveal: { ...advanceChargeAnswer, choice: 'No', correct: true, streak: 1, xpEarned: 11 },
  },
  {
    question: woundEasy,
    reveal: { ...woundEasyAnswer, choice: '2+', correct: true, streak: 2, xpEarned: 12 },
  },
]

const noneMissedSpanish: DrillState['outcomes'] = [
  {
    question: {
      ...advanceCharge,
      facts: [
        {
          label: 'Situación',
          value: 'Tu escuadra de línea avanzó por el centro de la mesa detrás de la ruina',
        },
      ],
    },
    reveal: { ...advanceChargeAnswer, choice: 'No', correct: true, streak: 1, xpEarned: 11 },
  },
  {
    question: woundEasy,
    reveal: { ...woundEasyAnswer, choice: '2+', correct: true, streak: 2, xpEarned: 12 },
  },
]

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
  component: Debrief,
  args: { onRestart: fn() },
  decorators: [
    (Story) => (
      <WithRouter>
        <Story />
      </WithRouter>
    ),
  ],
})

export const SomeMissed = meta.story({
  args: { outcomes: someMissed },
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('heading', { name: '2 of 3 right, 25 XP earned' })).toBeVisible()
    await expect(canvas.getByRole('heading', { name: 'These come back first next time' })).toBeVisible()
    await expect(canvas.getByText('Strength: 4, Toughness: 8')).toBeVisible()
    await expect(canvas.getByText('Strength 4 is half or less of Toughness 8, so you need 6+.')).toBeVisible()
    await expect(
      canvas.queryByText('A clean sweep. The cards will wait longer before they return.'),
    ).toBeNull()
  },
})

export const NoneMissedSpanish = meta.story({
  args: { outcomes: noneMissedSpanish },
  beforeEach: () => {
    usePreferences.setState({ language: 'es-419' })
  },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('heading', { name: '2 de 2 correctas, ganaste 23 XP' }),
    ).toBeVisible()
    await expect(canvas.getByText('Todas correctas. Las cartas tardarán más en volver.')).toBeVisible()
    await expect(canvas.queryByRole('heading', { name: 'Estas vuelven primero la próxima vez' })).toBeNull()
  },
})
