import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { type AnswerResult, api, type Question } from '@/api/client'

type Reveal = AnswerResult & { choice: string }
type Outcome = { question: Question; reveal: Reveal }

export type DrillState = {
  status: 'loading' | 'asking' | 'checking' | 'revealed' | 'finished' | 'failed'
  questions: Question[]
  index: number
  outcomes: Outcome[]
  answerFailed: boolean
  requestId: string
}

const initialState: DrillState = {
  status: 'loading',
  questions: [],
  index: 0,
  outcomes: [],
  answerFailed: false,
  requestId: '',
}

export const startDrill = createAsyncThunk('drill/start', async (skill: string | undefined) => {
  const { cardsPerSession } = await api.player()
  return api.session(skill, cardsPerSession)
})

export const answerCard = createAsyncThunk(
  'drill/answer',
  async ({ cardKey, choice }: { cardKey: string; choice: string }) => ({
    ...(await api.answer(cardKey, choice)),
    choice,
  }),
)

/** One running drill: loading, asking, checking, revealed, and round again until finished. */
const drillSlice = createSlice({
  name: 'drill',
  initialState,
  reducers: {
    nextCard(state) {
      if (state.status !== 'revealed') return
      state.index += 1
      state.status = state.index < state.questions.length ? 'asking' : 'finished'
    },
  },
  extraReducers: (builder) =>
    builder
      .addCase(startDrill.pending, (_, { meta }) => ({ ...initialState, requestId: meta.requestId }))
      .addCase(startDrill.fulfilled, (state, { payload, meta }) => {
        if (state.requestId !== meta.requestId) return
        state.questions = payload
        state.status = payload.length > 0 ? 'asking' : 'finished'
      })
      .addCase(startDrill.rejected, (state, { meta }) => {
        if (state.requestId === meta.requestId) state.status = 'failed'
      })
      .addCase(answerCard.pending, (state) => {
        state.status = 'checking'
        state.answerFailed = false
      })
      .addCase(answerCard.fulfilled, (state, { payload, meta }) => {
        const question = state.questions[state.index]
        if (question?.key !== meta.arg.cardKey) return
        state.outcomes.push({ question, reveal: payload })
        state.status = 'revealed'
      })
      .addCase(answerCard.rejected, (state) => {
        state.status = 'asking'
        state.answerFailed = true
      }),
})

export const { nextCard } = drillSlice.actions
export const drillReducer = drillSlice.reducer
