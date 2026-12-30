import { delay, HttpResponse, http } from 'msw'
import { answers, formats, player, progress, questions } from './data'
import { army, lessons, shootLesson, stratagems, turnLesson } from './lessons'

/** Fresh handlers per call, so settings, streaks and finished lessons never leak between tests. */
export function handlers() {
  let currentPlayer = player
  let streak = 0
  const finished = new Set<string>()

  return [
    http.get('/api/formats', () => HttpResponse.json(formats)),
    http.get('/api/training/progress', () => HttpResponse.json(progress)),
    http.get('/api/player', () => HttpResponse.json(currentPlayer)),
    http.put('/api/player', async ({ request }) => {
      currentPlayer = (await request.json()) as typeof player
      return new HttpResponse(null, { status: 204 })
    }),
    http.get('/api/training/session', ({ request }) => {
      const query = new URL(request.url).searchParams
      const skill = query.get('skill')
      const matching = questions.filter((question) => !skill || question.skill === skill)
      return HttpResponse.json(matching.slice(0, Number(query.get('size') ?? 10)))
    }),
    http.post('/api/training/answers', async ({ request }) => {
      const { cardKey, choice } = (await request.json()) as { cardKey: string; choice: string }
      const card = answers[cardKey]
      if (!card) return new HttpResponse(null, { status: 404 })

      const correct = choice === card.answer
      streak = correct ? streak + 1 : 0
      return HttpResponse.json({ ...card, correct, streak, xpEarned: correct ? 10 + streak : 2 })
    }),
    http.get('/api/lessons', () =>
      HttpResponse.json(
        lessons.map((lesson) => ({ ...lesson, done: lesson.done || finished.has(lesson.id) })),
      ),
    ),
    http.get('/api/lessons/:id', ({ params, request }) => {
      const lesson = [turnLesson, shootLesson].find(({ id }) => id === params.id)
      if (!lesson) return new HttpResponse(null, { status: 404 })
      const target = army.units.find(({ id }) => id === new URL(request.url).searchParams.get('target'))
      if (!target || !lesson.choice || !lesson.cast[0]) return HttpResponse.json(lesson)
      return HttpResponse.json({
        ...lesson,
        cast: [lesson.cast[0], target],
        choice: { ...lesson.choice, target: target.id },
      })
    }),
    http.post('/api/lessons/:id/finish', ({ params }) => {
      const id = String(params.id)
      const firstTime = !finished.has(id) && !lessons.some((lesson) => lesson.id === id && lesson.done)
      finished.add(id)
      return HttpResponse.json({ xpEarned: firstTime ? 50 : 10, firstTime })
    }),
    http.get('/api/army', () => HttpResponse.json(army)),
    http.get('/api/stratagems', () => HttpResponse.json(stratagems)),
  ]
}

export const failing = (path: string) => http.all(path, () => new HttpResponse(null, { status: 500 }))
export const loading = (path: string) => http.all(path, () => delay('infinite'))
