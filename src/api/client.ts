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
export type Place = Schemas['Place']
export type Picture = NonNullable<Schemas['Picture']>
export type Rule = Schemas['Rule']
export type UnitGuide = Schemas['GetUnitResponse']
export type WeaponProfile = Schemas['Profile']
export type Keyword = Schemas['Keyword']
export type Explained = Schemas['Explained']
export type Example = Schemas['Example']
export type Stat = Schemas['Stat']
export type Army = Schemas['GetArmyResponse']
export type Problem = Schemas['HttpValidationProblemDetails']
export type ArmyList = Schemas['GetArmyListResponse']
export type ListSource = Schemas['ListSource']
export type Plan = Schemas['GetPlanResponse']
export type Swaps = Schemas['GetSwapsResponse']
export type Swap = Schemas['Swap']
export type PlanJob = Schemas['Job']
export type PlanRole = Schemas['Role']
export type PlanCheck = Schemas['Check']
export type StratagemAdvice = Schemas['StratagemAdvice']
export type Battlefield = Schemas['GetBattlefieldResponse']
export type Matchup = Schemas['Matchup']
export type BattleTable = Schemas['Table']
export type Score = Schemas['Score']
export type Codex = Schemas['GetCodexResponse']
export type Detachment = Schemas['Detachment']
export type PrintedStratagem = Schemas['PrintedStratagem']
export type OpponentSummary = Schemas['OpponentSummary']
export type Opponent = Schemas['GetOpponentResponse']
export type Enemy = Schemas['Enemy']
export type Strip = Schemas['Strip']
export type EnemyAnswer = Schemas['Answer']
export type EnemyWeapon = Schemas['EnemyWeapon']
/** The units and the weapon of a lesson. The API picks them when they are left out. */
export type Attack = Partial<Omit<Choice, 'melee'>>

const http = axios.create({ baseURL: '/api', timeout: 10_000 })

// The API answers in the language of the app, not in that of the browser.
http.interceptors.request.use((config) => {
  config.headers.set('Accept-Language', usePreferences.getState().language)
  return config
})

/** The address of a table's picture. The API only knows the names it sent. */
export const mapUrl = (map: string) => `/api/battlefield/maps/${encodeURIComponent(map)}`

/** The API answered, but does not have it. Not an outage, so trying again does not help. */
export const isMissing = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 404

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
  savePlace: async ({ id, attack, place }: { id: string; attack: Attack; place: Place }) => {
    const { unit, weapon, target } = attack
    await http.put(`/lessons/${encodeURIComponent(id)}/place`, place, { params: { unit, weapon, target } })
  },
  forgetPlace: async (id: string) => {
    await http.delete(`/lessons/${encodeURIComponent(id)}/place`)
  },
  rule: async (section: string) => (await http.get<Rule>(`/rules/${encodeURIComponent(section)}`)).data,
  unit: async (id: string) => (await http.get<UnitGuide>(`/army/units/${encodeURIComponent(id)}`)).data,
  army: async () => (await http.get<Army>('/army')).data,
  armyList: async () => (await http.get<ArmyList>('/army/list')).data,
  saveArmyList: async (text: string) => (await http.put<ArmyList>('/army/list', { text })).data,
  forgetArmyList: async () => {
    await http.delete('/army/list')
  },
  plan: async () => (await http.get<Plan>('/army/plan')).data,
  swaps: async () => (await http.get<Swaps>('/army/swaps')).data,
  battlefield: async () => (await http.get<Battlefield>('/battlefield')).data,
  codex: async () => (await http.get<Codex>('/codex')).data,
  opponents: async () => (await http.get<OpponentSummary[]>('/opponents')).data,
  opponent: async (id: string) => (await http.get<Opponent>(`/opponents/${encodeURIComponent(id)}`)).data,
  stratagems: async () => (await http.get<StratagemAdvice[]>('/stratagems')).data,
}
