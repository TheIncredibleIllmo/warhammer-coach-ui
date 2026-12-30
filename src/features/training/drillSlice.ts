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
  /** The drill and the answer in progress. Replies to older ones are ignored. */
  requestId: string
  answerId: string
}

const initialState: DrillState = {
  status: 'loading',
  questions: [],
  index: 0,
  outcomes: [],
  answerFailed: false,
  requestId: '',
  answerId: '',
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
  {
    // Checked before anything is sent, so a double tap cannot answer a card twice.
    condition: ({ cardKey }, { getState }) => {
      const { status, questions, index } = (getState() as { drill: DrillState }).drill
      return status === 'asking' && questions[index]?.key === cardKey
    },
  },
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
      .addCase(answerCard.pending, (state, { meta }) => {
        state.answerId = meta.requestId
        state.status = 'checking'
        state.answerFailed = false
      })
      .addCase(answerCard.fulfilled, (state, { payload, meta }) => {
        const question = state.questions[state.index]
        if (!question || state.answerId !== meta.requestId) return
        state.outcomes.push({ question, reveal: payload })
        state.status = 'revealed'
      })
      .addCase(answerCard.rejected, (state, { meta }) => {
        if (state.answerId !== meta.requestId) return
        state.status = 'asking'
        state.answerFailed = true
      }),
})

export const { nextCard } = drillSlice.actions
export const drillReducer = drillSlice.reducer
