import type {
  AnswerResult,
  ArmyList,
  GameFormat,
  Plan,
  Player,
  Progress,
  Question,
  Swaps,
} from '@/api/client'

export const player: Player = { callsign: 'Recruit', faction: 'custodes', cardsPerSession: 10 }

export const practiceArmyList: ArmyList = {
  name: 'Practice army',
  source: 'Practice',
  inUse: true,
  points: 980,
  limit: 1000,
  detachments: 'Practice Force',
  units: [
    { name: 'Line Squad', points: 180, id: 'line-squad' },
    { name: 'Iron Walker', points: 240, id: 'iron-walker' },
    { name: 'Sky Scouts', points: 120, id: null },
  ],
}

export const savedArmyList: ArmyList = {
  name: 'Iron Vanguard',
  source: 'Saved',
  inUse: true,
  points: 990,
  limit: 1000,
  detachments: 'Shield Company',
  units: [
    { name: 'Vanguard Walker', points: 240, id: 'vanguard-walker' },
    { name: 'Line Squad', points: 180, id: 'line-squad' },
    { name: 'Ridge Riders', points: 150, id: null },
  ],
}

/** The practice army gets no ideas: its units are invented. */
export const noSwaps: Swaps = { spare: null, swaps: [] }

export const savedSwaps: Swaps = {
  spare: 10,
  swaps: [
    {
      unitId: 'line-squad',
      unit: 'Line Squad',
      from: 'Long Rifle',
      to: 'Rail Lance',
      count: 1,
      points: 10,
      changes: [
        { target: 'a crowd of light soldiers', before: 1.5, after: 0.9, of: 10 },
        { target: 'an armored squad', before: 0.6, after: 1.4, of: 10 },
        { target: 'a big vehicle', before: 0.1, after: 2.8, of: 12 },
      ],
      why: 'Better against an armored squad and a big vehicle. Worse against a crowd of light soldiers.',
      careful: [],
      notCounted: ['RAPID FIRE 1'],
    },
    {
      unitId: 'vanguard-walker',
      unit: 'Vanguard Walker',
      from: null,
      to: 'Shoulder Rocket',
      count: 1,
      points: null,
      changes: [
        { target: 'a crowd of light soldiers', before: 0, after: 0, of: 10 },
        { target: 'an armored squad', before: 0, after: 1.1, of: 10 },
        { target: 'a big vehicle', before: 0, after: 2.2, of: 12 },
      ],
      why: 'Better against an armored squad and a big vehicle.',
      careful: ['You can fire the Shoulder Rocket only once in the whole battle.'],
      notCounted: [],
    },
  ],
}

export const practicePlan: Plan = {
  name: 'Practice army',
  isYours: false,
  jobs: [
    {
      id: 'captain-hale',
      name: 'Captain Hale',
      role: 'Lead',
      do: 'Keep this model with your main squad to boost its rolls.',
      why: 'It gives the attached unit a steadier hit and charge.',
    },
    {
      id: 'ridge-carrier',
      name: 'Ridge Carrier',
      role: 'Carry',
      do: 'Move a fragile squad behind cover toward the middle objective.',
      why: 'Fast movement and a tough hull protect its passengers.',
    },
    {
      id: 'iron-walker',
      name: 'Iron Walker',
      role: 'Hunt',
      do: 'Line up a clear shot at the toughest enemy vehicle first.',
      why: 'High Strength and damage make it your best anti-tank piece.',
    },
    {
      id: 'line-squad',
      name: 'Line Squad',
      role: 'Hold',
      do: 'Stand on your home or middle objective and stay in cover.',
      why: 'Its combined Objective Control is the highest in your list.',
    },
    {
      id: 'blade-pack',
      name: 'Blade Pack',
      role: 'Fight',
      do: 'Stage behind a ruin and charge once the enemy moves close.',
      why: 'It deals most of its damage in the Fight phase.',
    },
    {
      id: 'sky-scouts',
      name: 'Sky Scouts',
      role: 'Shoot',
      do: 'Use long range to clear light enemy squads from objectives.',
      why: 'Its shooting output beats its close combat profile.',
    },
  ],
  checks: [
    {
      question: 'Can you deal with heavy vehicles?',
      covered: true,
      answer: 'Your best shot averages 6 damage into a tough hull each turn.',
      units: ['Iron Walker'],
    },
    {
      question: 'Can you hold objectives?',
      covered: true,
      answer: 'You have 20 total Objective Control across your line units.',
      units: ['Line Squad', 'Ridge Carrier'],
    },
    {
      question: 'Can you stop fast flankers?',
      covered: false,
      answer: 'Only one melee unit can screen your backfield. Keep it ready.',
      units: ['Blade Pack'],
    },
    {
      question: 'Do you have enough long-range shots?',
      covered: false,
      answer: 'Most weapons reach 24 inches or less. Use ruins to close safely.',
      units: ['Sky Scouts', 'Iron Walker'],
    },
  ],
}

export const savedPlan: Plan = {
  name: 'Iron Vanguard',
  isYours: true,
  jobs: [
    {
      id: 'vanguard-walker',
      name: 'Vanguard Walker',
      role: 'Hunt',
      do: 'Focus fire on the enemy center piece early.',
      why: 'Its twin cannon carries the list against tough targets.',
    },
    {
      id: 'line-squad',
      name: 'Line Squad',
      role: 'Hold',
      do: 'Anchor the nearest objective and force the opponent forward.',
      why: 'High Objective Control scores points every turn.',
    },
  ],
  checks: [
    {
      question: 'Can you deal with heavy vehicles?',
      covered: true,
      answer: 'Your twin cannon averages 7 damage into heavy armor.',
      units: ['Vanguard Walker'],
    },
  ],
}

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
      lesson: 'turn',
    },
    {
      id: 'hit',
      name: 'Hit rolls',
      pitch: 'Read the shot, then the cover.',
      cards: 8,
      seen: 8,
      due: 0,
      percent: 60,
      lesson: 'shoot',
    },
    {
      id: 'wound',
      name: 'Wound rolls',
      pitch: 'Strength against Toughness, by reflex.',
      cards: 20,
      seen: 9,
      due: 4,
      percent: 24,
      lesson: 'shoot',
    },
    {
      id: 'save',
      name: 'Save rolls',
      pitch: 'Armor, AP and the save that ignores it.',
      cards: 18,
      seen: 2,
      due: 0,
      percent: 4,
      lesson: 'shoot',
    },
    {
      id: 'control',
      name: 'Objectives',
      pitch: 'Count control and take the ground.',
      cards: 10,
      seen: 0,
      due: 0,
      percent: 0,
      lesson: 'objective',
    },
  ],
}

export const questions: Question[] = [
  {
    key: 'wound-4-8',
    skill: 'wound',
    help: 'Compare S with T. Equal is 4+.',
    lesson: 'shoot',
    text: 'What do you need to wound?',
    facts: [
      { label: 'Strength', value: '4', of: 'Long Rifle (Line Squad)', kind: 'infantry' },
      { label: 'Toughness', value: '8' },
    ],
    options: ['2+', '3+', '4+', '5+', '6+'],
  },
  {
    key: 'turn-advance-charge',
    skill: 'turn',
    help: 'Say the phases in order.',
    lesson: 'turn',
    text: 'Can it charge this turn?',
    facts: [{ label: 'Situation', value: 'Your unit advanced' }],
    options: ['Yes', 'No'],
  },
  {
    key: 'wound-8-4',
    skill: 'wound',
    help: 'Compare S with T. Equal is 4+.',
    lesson: 'shoot',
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
    help: 'Look at the skill of the weapon.',
    lesson: 'shoot',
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
    help: 'Add the AP to the Save.',
    lesson: 'shoot',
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
    help: 'Multiply the models by their OC.',
    lesson: 'objective',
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
