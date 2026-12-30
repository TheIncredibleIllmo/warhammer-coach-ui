import { delay, HttpResponse, http } from 'msw'
import { answers, formats, player, progress, questions } from './data'

/** Fresh handlers per call, so saved settings and streaks never leak between tests. */
export function handlers() {
  let currentPlayer = player
  let streak = 0

  return [
    http.get('/api/formats', () => HttpResponse.json(formats)),
    http.get('/api/training/progress', () => HttpResponse.json(progress)),
    http.get('/api/player', () => HttpResponse.json(currentPlayer)),
    http.put('/api/player', async ({ request }) => {
      currentPlayer = (await request.json()) as typeof player
      return new HttpResponse(null, { status: 204 })
    }),
    http.get('/api/training/session', () => HttpResponse.json(questions)),
    http.post('/api/training/answers', async ({ request }) => {
      const { cardKey, choice } = (await request.json()) as { cardKey: string; choice: string }
      const card = answers[cardKey]
      if (!card) return new HttpResponse(null, { status: 404 })

      const correct = choice === card.answer
      streak = correct ? streak + 1 : 0
      return HttpResponse.json({ ...card, correct, streak, xpEarned: correct ? 10 + streak : 2 })
    }),
  ]
}

export const failing = (path: string) => http.all(path, () => new HttpResponse(null, { status: 500 }))
export const loading = (path: string) => http.all(path, () => delay('infinite'))
