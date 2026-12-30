import { configureStore } from '@reduxjs/toolkit'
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
