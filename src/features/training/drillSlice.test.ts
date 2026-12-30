import { configureStore } from '@reduxjs/toolkit'
import { delay, HttpResponse, http } from 'msw'
import { describe, expect, it } from 'vitest'
import { api } from '@/api/client'
import { player } from '@/mocks/data'
import { failing } from '@/mocks/handlers'
import { server } from '@/mocks/setupTests'
import { answerCard, drillReducer, nextCard, startDrill } from './drillSlice'

const createStore = () => configureStore({ reducer: { drill: drillReducer } })

describe('drill', () => {
  it('asks every card once and then finishes', async () => {
    const store = createStore()
    const drill = () => store.getState().drill

    await store.dispatch(startDrill(undefined))
    expect(drill().status).toBe('asking')

    for (const { key } of drill().questions) {
      await store.dispatch(answerCard({ cardKey: key, choice: 'No' }))
      expect(drill().status).toBe('revealed')
      store.dispatch(nextCard())
    }

    expect(drill().status).toBe('finished')
    expect(drill().outcomes).toHaveLength(drill().questions.length)
    expect(
      drill()
        .outcomes.filter((o) => o.reveal.correct)
        .map((o) => o.question.skill),
    ).toEqual(['turn'])
  })

  it('asks only the chosen skill, and no more cards than the player wants', async () => {
    const store = createStore()
    await store.dispatch(startDrill('wound'))
    expect(new Set(store.getState().drill.questions.map((q) => q.skill))).toEqual(new Set(['wound']))

    await api.savePlayer({ ...player, cardsPerSession: 5 })
    await store.dispatch(startDrill(undefined))
    expect(store.getState().drill.questions).toHaveLength(5)
  })

  it('counts a card once when it is answered twice at the same moment', async () => {
    const store = createStore()
    await store.dispatch(startDrill('wound'))

    const answer = { cardKey: 'wound-4-8', choice: '6+' }
    await Promise.all([store.dispatch(answerCard(answer)), store.dispatch(answerCard(answer))])

    expect(store.getState().drill.outcomes).toHaveLength(1)
    expect(store.getState().drill.outcomes[0]?.reveal.streak).toBe(1)
  })

  it.each([200, 500])('ignores a late answer (%i) from the drill before', async (status) => {
    server.use(
      http.post('/api/training/answers', async () => {
        await delay(50)
        return HttpResponse.json({ correct: true }, { status })
      }),
    )
    const store = createStore()
    await store.dispatch(startDrill('wound'))

    const late = store.dispatch(answerCard({ cardKey: 'wound-4-8', choice: '6+' }))
    await store.dispatch(startDrill('wound'))
    await late

    expect(store.getState().drill).toMatchObject({ status: 'asking', answerFailed: false, outcomes: [] })
  })

  it('ignores a skip while the card is still open', async () => {
    const store = createStore()
    await store.dispatch(startDrill('wound'))

    store.dispatch(nextCard())

    expect(store.getState().drill.index).toBe(0)
  })

  it('keeps the card open when the answer could not be checked', async () => {
    const store = createStore()
    await store.dispatch(startDrill('wound'))
    server.use(failing('/api/training/answers'))

    await store.dispatch(answerCard({ cardKey: 'wound-4-8', choice: '6+' }))

    expect(store.getState().drill).toMatchObject({ status: 'asking', answerFailed: true, outcomes: [] })
  })

  it('reports a session that did not load', async () => {
    server.use(failing('/api/training/session'))
    const store = createStore()

    await store.dispatch(startDrill('wound'))

    expect(store.getState().drill.status).toBe('failed')
  })
})
