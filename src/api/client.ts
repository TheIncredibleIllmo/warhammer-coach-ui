import axios from 'axios'
import { usePreferences } from '@/app/preferences'
import type { components } from './schema'

type Schemas = components['schemas']
export type Fact = Schemas['Fact']
export type Question = Schemas['Question']
export type AnswerResult = Schemas['AnswerCardResponse']
export type Progress = Schemas['GetProgressResponse']
export type SkillProgress = Schemas['SkillProgress']
export type GameFormat = Schemas['GameFormat']
export type Player = Schemas['GetPlayerResponse']
export type LessonSummary = Schemas['LessonSummary']
export type Lesson = Schemas['GetLessonResponse']
export type LessonDone = Schemas['FinishLessonResponse']
export type Step = Schemas['Step']
export type Look = Schemas['Look']
export type Row = Schemas['Row']
export type DiceRoll = Schemas['DiceRoll']
export type Actor = Schemas['Actor']
export type Choice = Schemas['Choice']
export type Army = Schemas['GetArmyResponse']
export type StratagemAdvice = Schemas['StratagemAdvice']
/** The units and the weapon of a lesson. The API picks them when they are left out. */
export type Attack = Partial<Omit<Choice, 'melee'>>

const http = axios.create({ baseURL: '/api', timeout: 10_000 })

// The API answers in the language of the app, not in that of the browser.
http.interceptors.request.use((config) => {
  config.headers.set('Accept-Language', usePreferences.getState().language)
  return config
})

export const api = {
  formats: async () => (await http.get<GameFormat[]>('/formats')).data,
  progress: async () => (await http.get<Progress>('/training/progress')).data,
  player: async () => (await http.get<Player>('/player')).data,
  savePlayer: async (player: Player) => {
    await http.put('/player', player)
  },
  session: async (skill?: string, size?: number) =>
    (await http.get<Question[]>('/training/session', { params: { skill, size } })).data,
  answer: async (cardKey: string, choice: string) =>
    (await http.post<AnswerResult>('/training/answers', { cardKey, choice })).data,
  lessons: async () => (await http.get<LessonSummary[]>('/lessons')).data,
  lesson: async (id: string, attack: Attack) =>
    (await http.get<Lesson>(`/lessons/${encodeURIComponent(id)}`, { params: attack })).data,
  finishLesson: async (id: string) =>
    (await http.post<LessonDone>(`/lessons/${encodeURIComponent(id)}/finish`)).data,
  army: async () => (await http.get<Army>('/army')).data,
  stratagems: async () => (await http.get<StratagemAdvice[]>('/stratagems')).data,
}
