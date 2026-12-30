import type { AnswerResult, Duel, DuelStep, GameFormat, Player, Progress, Question } from '@/api/client'

export const player: Player = { callsign: 'Recruit', faction: 'custodes', cardsPerSession: 10 }

export const formats: GameFormat[] = [
  {
    id: 'combat-patrol',
    name: 'Combat Patrol',
    points: 0,
    detachmentPoints: 0,
    rounds: 5,
    table: '44" x 30"',
    playable: false,
  },
  {
    id: 'incursion',
    name: 'Incursion',
    points: 1000,
    detachmentPoints: 2,
    rounds: 5,
    table: '44" x 60"',
    playable: true,
  },
  {
    id: 'strike-force',
    name: 'Strike Force',
    points: 2000,
    detachmentPoints: 3,
    rounds: 5,
    table: '44" x 60"',
    playable: false,
  },
]

export const progress: Progress = {
  armyPoints: 340,
  goalPoints: 1000,
  xp: 412,
  streak: 6,
  bestStreak: 14,
  skills: [
    {
      id: 'turn',
      name: 'Turn flow',
      pitch: 'Know what your unit may do next.',
      cards: 16,
      seen: 16,
      due: 3,
      percent: 72,
    },
    {
      id: 'hit',
      name: 'Hit rolls',
      pitch: 'Read the shot, then the cover.',
      cards: 8,
      seen: 8,
      due: 0,
      percent: 60,
    },
    {
      id: 'wound',
      name: 'Wound rolls',
      pitch: 'Strength against Toughness, by reflex.',
      cards: 20,
      seen: 9,
      due: 4,
      percent: 24,
    },
    {
      id: 'save',
      name: 'Save rolls',
      pitch: 'Armour, AP and the save that ignores it.',
      cards: 18,
      seen: 2,
      due: 0,
      percent: 4,
    },
    {
      id: 'control',
      name: 'Objectives',
      pitch: 'Count control and take the ground.',
      cards: 10,
      seen: 0,
      due: 0,
      percent: 0,
    },
  ],
}

export const questions: Question[] = [
  {
    key: 'wound-4-8',
    skill: 'wound',
    text: 'What do you need to wound?',
    facts: [
      { label: 'Strength', value: '4' },
      { label: 'Toughness', value: '8' },
    ],
    options: ['2+', '3+', '4+', '5+', '6+'],
  },
  {
    key: 'turn-advance-charge',
    skill: 'turn',
    text: 'Can it charge this turn?',
    facts: [{ label: 'Situation', value: 'Your unit advanced' }],
    options: ['Yes', 'No'],
  },
  {
    key: 'wound-8-4',
    skill: 'wound',
    text: 'What do you need to wound?',
    facts: [
      { label: 'Strength', value: '8' },
      { label: 'Toughness', value: '4' },
    ],
    options: ['2+', '3+', '4+', '5+', '6+'],
  },
  {
    key: 'hit-3-cover',
    skill: 'hit',
    text: 'What do you need to hit?',
    facts: [
      { label: 'Ballistic Skill', value: '3+' },
      { label: 'Target', value: 'In cover' },
    ],
    options: ['2+', '3+', '4+', '5+', '6+'],
  },
  {
    key: 'save-2-1-4',
    skill: 'save',
    text: 'What do you need to save?',
    facts: [
      { label: 'Save', value: '2+' },
      { label: 'AP', value: '-1' },
      { label: 'Invulnerable', value: '4+' },
    ],
    options: ['2+', '3+', '4+', '5+', '6+', 'No save'],
  },
  {
    key: 'control-10x2-1x8',
    skill: 'control',
    text: 'Who controls the objective?',
    facts: [
      { label: 'Your unit', value: '10 models, OC 2' },
      { label: 'Enemy unit', value: '1 model, OC 8' },
    ],
    options: ['You', 'Opponent', 'Nobody'],
  },
]

export const answers: Record<string, Pick<AnswerResult, 'answer' | 'why' | 'rule'>> = {
  'wound-4-8': {
    answer: '6+',
    why: 'Strength 4 is half or less of Toughness 8, so you need 6+.',
    rule: '05.02',
  },
  'turn-advance-charge': {
    answer: 'No',
    why: 'Advancing buys distance and costs you the charge.',
    rule: '09.06',
  },
  'wound-8-4': {
    answer: '2+',
    why: 'Strength 8 is at least double Toughness 4, so you need 2+.',
    rule: '05.02',
  },
  'hit-3-cover': {
    answer: '4+',
    why: 'Cover makes Ballistic Skill one worse, so 3+ becomes 4+.',
    rule: '13.08',
  },
  'save-2-1-4': {
    answer: '3+',
    why: 'AP -1 turns the 2+ save into 3+, still better than the 4+ invulnerable save.',
    rule: '05.04',
  },
  'control-10x2-1x8': {
    answer: 'You',
    why: 'Add up Objective Control: you have 20, they have 8.',
    rule: '14.02',
  },
}

export const duels: Duel[] = [
  {
    key: 'duel-10-3-4-4-3-1-0',
    attacks: 10,
    facts: [
      { label: 'Attacks', value: '10' },
      { label: 'Ballistic Skill', value: '3+' },
      { label: 'Strength', value: '4' },
      { label: 'Toughness', value: '4' },
      { label: 'Save', value: '3+' },
      { label: 'AP', value: '-1' },
    ],
  },
  {
    key: 'duel-8-4-8-4-5-3-0',
    attacks: 8,
    facts: [
      { label: 'Attacks', value: '8' },
      { label: 'Ballistic Skill', value: '4+' },
      { label: 'Strength', value: '8' },
      { label: 'Toughness', value: '4' },
      { label: 'Save', value: '5+' },
      { label: 'AP', value: '-3' },
    ],
  },
]

export const duelRolls: Record<string, { steps: DuelStep[]; through: number; average: number }> = {
  'duel-10-3-4-4-3-1-0': {
    steps: [
      { name: 'Hit', needed: '3+', dice: [1, 2, 3, 3, 4, 4, 5, 5, 6, 6] },
      { name: 'Wound', needed: '4+', dice: [1, 2, 3, 4, 4, 5, 6, 6] },
      { name: 'Save', needed: '4+', dice: [1, 2, 3, 4, 6] },
    ],
    through: 3,
    average: 1.7,
  },
  'duel-8-4-8-4-5-3-0': {
    steps: [
      { name: 'Hit', needed: '4+', dice: [1, 2, 3, 4, 4, 5, 5, 6] },
      { name: 'Wound', needed: '2+', dice: [1, 2, 3, 4, 6] },
      { name: 'Save', needed: 'No save', dice: [] },
    ],
    through: 4,
    average: 3.3,
  },
}
