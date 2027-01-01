import { delay, HttpResponse, http } from 'msw'
import type { Place } from '@/api/client'
import { battlefield, tableDrawing } from './battlefield'
import { codex } from './codex'
import {
  answers,
  formats,
  noSwaps,
  player,
  practiceArmyList,
  practicePlan,
  progress,
  questions,
  savedArmyList,
  savedPlan,
  savedSwaps,
} from './data'
import { army, lessons, rule, shootLesson, stratagems, turnLesson, unitGuides } from './lessons'
import { enemyCast, opponent, opponents } from './opponents'

/** Fresh handlers per call, so settings, streaks and finished lessons never leak between tests. */
export function handlers() {
  let currentPlayer = player
  let currentArmyList = practiceArmyList
  let currentPlan = practicePlan
  let streak = 0
  const finished = new Set<string>()
  const places = new Map<string, Place>()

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
        lessons.map((lesson) => {
          const place = places.get(lesson.id)
          const steps = [turnLesson, shootLesson].find(({ id }) => id === lesson.id)?.steps.length ?? 0
          return {
            ...lesson,
            done: lesson.done || finished.has(lesson.id),
            halfway: place ? { step: place.step + 1, steps } : null,
          }
        }),
      ),
    ),
    http.get('/api/lessons/:id', ({ params, request }) => {
      const lesson = [turnLesson, shootLesson].find(({ id }) => id === params.id)
      if (!lesson) return new HttpResponse(null, { status: 404 })
      const query = new URL(request.url).searchParams
      const target = [...army.units, ...enemyCast].find(({ id }) => id === query.get('target'))
      const attacker = army.units.find(({ id }) => id === query.get('unit')) ?? lesson.cast[0]
      const place = places.get(lesson.id) ?? lesson.place
      if (!target || !lesson.choice || !attacker) return HttpResponse.json({ ...lesson, place })
      return HttpResponse.json({
        ...lesson,
        place,
        cast: [attacker, target],
        choice: {
          ...lesson.choice,
          unit: attacker.id,
          weapon: query.get('weapon') ?? lesson.choice.weapon,
          target: target.id,
        },
      })
    }),
    http.post('/api/lessons/:id/finish', ({ params }) => {
      const id = String(params.id)
      const firstTime = !finished.has(id) && !lessons.some((lesson) => lesson.id === id && lesson.done)
      finished.add(id)
      places.delete(id)
      return HttpResponse.json({ xpEarned: firstTime ? 50 : 10, firstTime })
    }),
    http.put('/api/lessons/:id/place', async ({ params, request }) => {
      places.set(String(params.id), (await request.json()) as Place)
      return new HttpResponse(null, { status: 204 })
    }),
    http.delete('/api/lessons/:id/place', ({ params }) => {
      places.delete(String(params.id))
      return new HttpResponse(null, { status: 204 })
    }),
    http.get('/api/rules/:section', ({ params }) =>
      params.section === rule.section ? HttpResponse.json(rule) : new HttpResponse(null, { status: 404 }),
    ),
    http.get('/api/army/units/:id', ({ params }) => {
      const guide = unitGuides.find(({ id }) => id === params.id)
      return guide ? HttpResponse.json(guide) : new HttpResponse(null, { status: 404 })
    }),
    http.get('/api/army', () => HttpResponse.json(army)),
    http.get('/api/army/list', () => HttpResponse.json(currentArmyList)),
    http.get('/api/army/plan', () => HttpResponse.json(currentPlan)),
    http.get('/api/army/swaps', () =>
      HttpResponse.json(currentArmyList === savedArmyList ? savedSwaps : noSwaps),
    ),
    http.put('/api/army/list', async ({ request }) => {
      const { text } = (await request.json()) as { text: string }
      if (!text.includes('Points')) {
        return HttpResponse.json(
          { title: 'We found no units in this text.', status: 400, errors: {} },
          { status: 400 },
        )
      }
      currentArmyList = savedArmyList
      currentPlan = savedPlan
      return HttpResponse.json(currentArmyList)
    }),
    http.delete('/api/army/list', () => {
      currentArmyList = practiceArmyList
      currentPlan = practicePlan
      return new HttpResponse(null, { status: 204 })
    }),
    http.get('/api/battlefield', () => HttpResponse.json(battlefield)),
    http.get('/api/battlefield/maps/:id', () =>
      HttpResponse.text(tableDrawing, { headers: { 'Content-Type': 'image/svg+xml' } }),
    ),
    http.get('/api/codex', () => HttpResponse.json(codex)),
    http.get('/api/opponents', () => HttpResponse.json(opponents)),
    http.get('/api/opponents/:id', ({ params }) =>
      params.id === opponent.id ? HttpResponse.json(opponent) : new HttpResponse(null, { status: 404 }),
    ),
    http.get('/api/stratagems', () => HttpResponse.json(stratagems)),
  ]
}

export const failing = (path: string) => http.all(path, () => new HttpResponse(null, { status: 500 }))
export const loading = (path: string) => http.all(path, () => delay('infinite'))
