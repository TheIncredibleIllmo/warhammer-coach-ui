import { expect, fn } from 'storybook/test'
import { questions } from '@/mocks/data'
import preview from '../../../.storybook/preview'
import { QuestionCard } from './QuestionCard'

const [wound, turn] = questions
if (!wound || !turn) throw new Error('Mock questions are missing')

const meta = preview.meta({ component: QuestionCard, args: { question: wound, onPick: fn() } })

export const DiceQuestion = meta.story({})
export const YesNoQuestion = meta.story({ args: { question: turn } })
export const Checking = meta.story({ args: { busy: true } })
export const AnsweredRight = meta.story({ args: { result: { choice: '6+', answer: '6+' } } })
export const AnsweredWrong = meta.story({ args: { result: { choice: '4+', answer: '6+' } } })

DiceQuestion.test('passes the picked answer on', async ({ canvas, userEvent, args }) => {
  await userEvent.click(canvas.getByRole('button', { name: '6+' }))
  await expect(args.onPick).toHaveBeenCalledWith('6+')
})

AnsweredWrong.test('shows both the pick and the right answer', async ({ canvas }) => {
  await expect(canvas.getByRole('button', { name: '4+, Your pick' })).toBeVisible()
  await expect(canvas.getByRole('button', { name: '6+, Right' })).toBeVisible()
})
