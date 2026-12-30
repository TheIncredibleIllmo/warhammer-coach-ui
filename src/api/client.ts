import axios from 'axios'
import type { components } from './schema'

type Schemas = components['schemas']
export type Fact = Schemas['Fact']
export type Question = Schemas['Question']
export type AnswerResult = Schemas['AnswerCardResponse']
export type Progress = Schemas['GetProgressResponse']
export type SkillProgress = Schemas['SkillProgress']
export type GameFormat = Schemas['GameFormat']
export type Player = Schemas['GetPlayerResponse']
export type Duel = Schemas['GetDuelResponse']
export type DuelRoll = Schemas['RollDuelResponse']
export type DuelStep = Schemas['DuelStep']

const http = axios.create({ baseURL: '/api', timeout: 10_000 })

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
  duel: async (after?: string) =>
    (await http.get<Duel>('/training/duel', { params: after ? { after } : undefined })).data,
  rollDuel: async (key: string, guess: number) =>
    (await http.post<DuelRoll>('/training/duel/rolls', { key, guess })).data,
}
