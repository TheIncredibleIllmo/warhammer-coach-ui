import { createMemoryHistory } from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { afterEach, expect, it, vi } from 'vitest'
import type { Lesson } from '@/api/client'
import { turnLesson } from '@/mocks/lessons'
import { server } from '@/mocks/setupTests'
import { createApp } from './createApp'

const lesson: Lesson = {
  ...turnLesson,
  id: 'play-turn',
  steps: [
    {
      title: 'Compare the totals',
      text: 'Look at both totals.',
      rule: 'Practice rule',
      look: [
        { of: 'Table', label: 'Total', value: '3', means: 'your total' },
        { of: 'Table', label: 'Total', value: '2', means: 'your opponent’s total' },
      ],
      ask: {
        text: 'Which total is higher?',
        options: ['Yours', 'Your opponent’s'],
        answer: 'Yours',
        why: 'Three is greater than two.',
      },
      roll: { yours: true, dice: [4], target: 3, result: 'You rolled a four.' },
    },
    { title: 'Look back', text: 'Check both totals again.', rule: 'Practice rule' },
  ],
}

function openLesson() {
  server.use(http.get('/api/lessons/play-turn', () => HttpResponse.json(lesson)))
  render(createApp(createMemoryHistory({ initialEntries: ['/lesson/play-turn'] })))
}

afterEach(() => {
  vi.restoreAllMocks()
})

it('focuses the roll and next buttons without scrolling after the answer and roll', async () => {
  const user = userEvent.setup()
  openLesson()
  const answer = await screen.findByRole('button', { name: 'Yours' })
  const focus = vi.spyOn(HTMLElement.prototype, 'focus')

  await user.click(answer)
  const roll = screen.getByRole('button', { name: 'Roll 1 dice' })
  expect(roll).toHaveFocus()
  expect(focus).toHaveBeenCalledWith({ preventScroll: true })

  focus.mockClear()
  await user.click(roll)
  const next = screen.getByRole('button', { name: 'Next step' })
  expect(next).toHaveFocus()
  expect(focus).toHaveBeenCalledWith({ preventScroll: true })
})

it('renders looks with the same source and label without logging an error', async () => {
  const error = vi.spyOn(console, 'error')
  openLesson()

  expect(await screen.findByText('your total')).toBeInTheDocument()
  expect(screen.getByText('your opponent’s total')).toBeInTheDocument()
  expect(error).not.toHaveBeenCalled()
})
