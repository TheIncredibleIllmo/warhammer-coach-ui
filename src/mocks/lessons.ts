import type { Actor, Army, Lesson, LessonSummary, Rule, StratagemAdvice, UnitGuide } from '@/api/client'

export const lineSquad: Actor = {
  id: 'line-squad',
  name: 'Line Squad',
  kind: 'infantry',
  models: 5,
  stats: [
    { label: 'M', value: '6"' },
    { label: 'T', value: '4' },
    { label: 'SV', value: '3+' },
    { label: 'W', value: '2' },
    { label: 'LD', value: '6+' },
    { label: 'OC', value: '2' },
  ],
}

const shieldSquad: Actor = {
  id: 'shield-squad',
  name: 'Shield Squad',
  kind: 'heavy',
  models: 5,
  stats: [
    { label: 'M', value: '5"' },
    { label: 'T', value: '5' },
    { label: 'SV', value: '2+' },
    { label: 'INV', value: '4+' },
    { label: 'W', value: '3' },
    { label: 'LD', value: '6+' },
    { label: 'OC', value: '1' },
  ],
}

export const walker: Actor = {
  id: 'iron-walker',
  name: 'Iron Walker',
  kind: 'walker',
  models: 1,
  stats: [
    { label: 'M', value: '8"' },
    { label: 'T', value: '9' },
    { label: 'SV', value: '3+' },
    { label: 'W', value: '10' },
    { label: 'LD', value: '6+' },
    { label: 'OC', value: '4' },
  ],
}

export const army: Army = {
  name: 'Practice army',
  isYours: false,
  units: [
    {
      ...lineSquad,
      weapons: [
        { name: 'Long Rifle', melee: false, later: null },
        { name: 'Boots and Blades', melee: true, later: null },
      ],
    },
    { ...shieldSquad, weapons: [{ name: 'Heavy Rifle', melee: false, later: null }] },
    {
      ...walker,
      weapons: [
        { name: 'Twin Cannon', melee: false, later: null },
        { name: 'Fire Spout', melee: false, later: null },
        {
          name: 'Heat Beam',
          melee: false,
          later: 'It uses [MELTA 2], which has no lesson yet.',
        },
      ],
    },
  ],
}

export const lessons: LessonSummary[] = [
  {
    id: 'turn',
    title: 'How a turn works',
    pitch: 'Five phases, always in the same order.',
    drill: 'turn',
    done: true,
  },
  {
    id: 'shoot',
    title: 'Shooting phase',
    pitch: 'One attack, one roll at a time.',
    drill: 'wound',
    done: false,
  },
  {
    id: 'stratagems',
    title: 'Your first stratagems',
    pitch: 'Three tricks to start with, and when to use them.',
    drill: 'stratagem',
    done: false,
  },
]

const start = { seed: 1, step: 0, picks: [], rolled: [] }

export const turnLesson: Lesson = {
  place: start,
  id: 'turn',
  title: 'How a turn works',
  drill: 'turn',
  cast: [],
  steps: [
    {
      title: 'Five phases, always in this order',
      text: 'You play a whole turn, then your opponent does.',
      rule: '07.02',
      table: [
        { when: '1. Command', result: 'Get a Command Point', applies: false },
        { when: '2. Movement', result: 'Move each unit once', applies: false },
      ],
      tip: 'Say the name of each phase out loud when it starts.',
    },
  ],
}

/** Two steps are enough to show every part: numbers, table, decision, dice and models that fall. */
export const shootLesson: Lesson = {
  place: start,
  id: 'shoot',
  title: 'Shooting phase',
  drill: 'wound',
  cast: [lineSquad, lineSquad],
  choice: { melee: false, unit: 'line-squad', weapon: 'Long Rifle', target: 'line-squad' },
  steps: [
    {
      title: 'Roll 1 of 3: to hit',
      text: 'Do you hit at all? Every dice that shows this number or more is a hit.',
      rule: '05.01',
      look: [
        { of: 'Long Rifle', label: 'Ballistic Skill (BS)', value: '3+', means: 'the lowest dice that hits' },
      ],
      table: [
        { when: 'A 3 or more', result: 'Hits', applies: true },
        { when: 'A 1', result: 'Always misses', applies: false },
      ],
      ask: {
        text: 'Which dice hit?',
        options: ['2+', '3+', '4+', '5+', '6+'],
        answer: '3+',
        why: 'The Ballistic Skill (BS) is 3+, so 3 or more hits.',
        help: 'Look for BS on the card of the weapon. That number is what each dice must show.',
      },
      roll: {
        yours: true,
        dice: [3, 5, 1, 2, 6],
        target: 3,
        result: '3 hits. The dice that missed are out.',
      },
    },
    {
      title: 'Take off the damage',
      text: 'Each wound that got through does its Damage to one model.',
      picture: 'Cover',
      rule: '05.04',
      look: [
        { of: 'This attack', label: 'Got through', value: '4', means: 'wounds that were not saved' },
        { of: 'Line Squad', label: 'Wounds (W)', value: '2', means: 'what one model can take', enemy: true },
      ],
      ask: {
        text: 'How many of the 5 models fall?',
        options: ['1', '2', '3'],
        answer: '2',
        why: 'It takes 2 wounds to remove one model, so 2 models fall.',
      },
      fallen: 2,
      tip: 'Finish one model before you start on the next.',
    },
  ],
}

/** Invented text: real rules never enter the repo. */
export const rule: Rule = {
  section: '05.01',
  title: 'Practice rule',
  paragraphs: [
    'Roll your dice on the table.',
    '1. Look: Which ones are high enough?',
    '▪ A die on the floor counts for nothing.',
  ],
}

export const walkerGuide: UnitGuide = {
  id: walker.id,
  name: walker.name,
  kind: walker.kind,
  models: 1,
  stats: [
    { label: 'M', value: '8"', means: 'how far it moves' },
    { label: 'T', value: '9', means: 'how hard it is to hurt' },
  ],
  weapons: [
    {
      name: 'Twin Cannon',
      weapon: 'Twin Cannon',
      mode: null,
      count: 1,
      melee: false,
      inWords: 'One of them, 8 dice. A 3 or more hits, up to 24" away.',
      stats: [
        { label: 'Range', value: '24"', means: 'how far it reaches' },
        { label: 'A', value: '8', means: 'dice for each weapon' },
      ],
      keywords: [
        {
          name: 'TWIN-LINKED',
          means: 'You may roll a failed wound roll again.',
          rule: '24.38',
          example: null,
          words: [],
        },
        {
          name: 'RAPID FIRE 2',
          means: 'Get close: 2 more dice per weapon within half range. That is the 2 in the name.',
          rule: '24.30',
          example: {
            text: 'The Twin Cannon reaches 24", so half its range is 12".',
            dice: null,
            sums: [
              {
                when: 'The target is at 12" or closer',
                parts: '8 attacks + 2 from RAPID FIRE',
                result: '10 dice',
              },
              { when: 'The target is farther away', parts: '8 attacks', result: '8 dice' },
            ],
            distance: { mark: 12, end: 24, near: '10 dice', far: '8 dice' },
          },
          words: [{ name: 'Cover', means: 'Terrain that protects a unit.', choices: [] }],
        },
      ],
      against: [
        {
          target: 'A crowd of light soldiers',
          facts: '10 models with 1 wound each.',
          result: 'Usually removes 4 of 10 models',
          share: 0.4,
          strength: 'Fair',
          best: true,
        },
        {
          target: 'A big vehicle',
          facts: '1 model with 12 wounds.',
          result: 'Usually takes none of its wounds',
          share: 0,
          strength: 'None',
          best: false,
        },
      ],
      notCounted: [],
    },
    {
      name: 'Crushing Claw',
      weapon: 'Crushing Claw',
      mode: null,
      count: 1,
      melee: true,
      inWords: 'One of them, 5 dice. A 3 or more hits, in combat.',
      stats: [{ label: 'A', value: '5', means: 'dice for each weapon' }],
      keywords: [],
      against: [
        {
          target: 'A crowd of light soldiers',
          facts: '10 models with 1 wound each.',
          result: 'Usually removes 3 of 10 models',
          share: 0.3,
          strength: 'Fair',
          best: false,
        },
        {
          target: 'A big vehicle',
          facts: '1 model with 12 wounds.',
          result: 'Usually takes 7 of its 12 wounds',
          share: 0.58,
          strength: 'Strong',
          best: true,
        },
      ],
      notCounted: [],
    },
    {
      name: 'Arc Lamp - Steady',
      weapon: 'Arc Lamp',
      mode: 'Steady',
      count: 1,
      melee: false,
      inWords: 'Roll 2 dice. You hit on a 3 or more, up to 18" away.',
      stats: [
        { label: 'Range', value: '18"', means: 'how far it reaches' },
        { label: 'A', value: '2', means: 'dice for each weapon' },
      ],
      keywords: [],
      against: [
        {
          target: 'A crowd of light soldiers',
          facts: '10 models with 1 wound each.',
          result: 'Usually removes 1 of 10 models',
          share: 0.1,
          strength: 'Weak',
          best: true,
        },
      ],
      notCounted: [],
    },
    {
      name: 'Arc Lamp - Flare',
      weapon: 'Arc Lamp',
      mode: 'Flare',
      count: 1,
      melee: false,
      inWords: 'Roll 2 dice. You hit on a 3 or more, up to 18" away.',
      stats: [
        { label: 'Range', value: '18"', means: 'how far it reaches' },
        { label: 'A', value: '2', means: 'dice for each weapon' },
      ],
      keywords: [],
      against: [
        {
          target: 'A crowd of light soldiers',
          facts: '10 models with 1 wound each.',
          result: 'Usually removes 2 of 10 models',
          share: 0.2,
          strength: 'Weak',
          best: true,
        },
      ],
      notCounted: [],
    },
    {
      name: 'Practice Ray',
      weapon: 'Practice Ray',
      mode: null,
      count: 0,
      melee: false,
      inWords: 'One of them, 1 dice. A 3 or more hits, up to 48" away.',
      stats: [{ label: 'A', value: '1', means: 'dice for each weapon' }],
      keywords: [
        {
          name: 'LETHAL HITS',
          means: 'A 6 to hit may wound by itself.',
          rule: '24.23',
          example: null,
          words: [],
        },
      ],
      against: [
        {
          target: 'A crowd of light soldiers',
          facts: '10 models with 1 wound each.',
          result: 'Usually removes nobody',
          share: 0,
          strength: 'None',
          best: false,
        },
        {
          target: 'A big vehicle',
          facts: '1 model with 12 wounds.',
          result: 'Usually takes none of its wounds',
          share: 0,
          strength: 'None',
          best: false,
        },
      ],
      notCounted: ['LETHAL HITS'],
    },
  ],
  swaps: ['The Twin Cannon can be replaced with one of the following:\n- 1 Practice Ray\n- 1 Practice Net'],
  core: [{ name: 'Deadly Demise 1', means: 'It may explode when it is destroyed.', rule: '24.08' }],
  abilities: [
    {
      name: 'Old Engine',
      text: 'This invented unit starts slowly.',
      plain: 'Do not count on it in round one.',
    },
    { name: 'Loud Horn', text: 'Everybody hears this invented unit.', plain: null },
  ],
  explained: [
    {
      name: 'Old Engine',
      means: 'Do not count on it in round one.',
      rule: null,
      text: 'This invented unit starts slowly.',
      example: {
        text: 'In round one it moves 4" instead of 8".',
        dice: null,
        sums: [{ when: 'Round one', parts: '8" - 4"', result: '4"' }],
        distance: null,
      },
      words: [
        {
          name: 'Engine songs',
          means: 'A song for the crew. Pick one.',
          choices: [
            { name: 'Loud', means: 'Move farther' },
            { name: 'Quiet', means: 'Hide better' },
          ],
        },
      ],
    },
    {
      name: 'Loud Horn',
      means: null,
      rule: null,
      text: 'Everybody hears this invented unit.',
      example: null,
    },
    {
      name: 'Deadly Demise 1',
      means: 'It may explode when it is destroyed.',
      rule: '24.08',
      text: null,
      example: {
        text: 'It is destroyed and you roll one dice.',
        dice: [
          { value: 6, works: true, note: 'it explodes' },
          { value: 5, works: false, note: 'nothing happens' },
        ],
        sums: null,
        distance: null,
      },
    },
  ],
}

type GuideSpec = {
  id: string
  name: string
  kind: UnitGuide['kind']
  models: number
  move: string
  toughness: string
  weapon: { name: string; melee: boolean; range?: string; attacks: string; inWords: string }
}

function makeGuide(spec: GuideSpec): UnitGuide {
  const { id, name, kind, models, move, toughness, weapon } = spec
  const stats = weapon.range
    ? [
        { label: 'Range', value: weapon.range, means: 'how far it reaches' },
        { label: 'A', value: weapon.attacks, means: 'dice for each weapon' },
      ]
    : [{ label: 'A', value: weapon.attacks, means: 'dice for each weapon' }]

  return {
    id,
    name,
    kind,
    models,
    stats: [
      { label: 'M', value: move, means: 'how far it moves' },
      { label: 'T', value: toughness, means: 'how hard it is to hurt' },
    ],
    weapons: [
      {
        name: weapon.name,
        weapon: weapon.name,
        mode: null,
        count: 1,
        melee: weapon.melee,
        inWords: weapon.inWords,
        stats,
        keywords: [],
        against: [
          {
            target: 'A crowd of light soldiers',
            facts: '10 models with 1 wound each.',
            result: 'Usually removes 2 of 10 models',
            share: 0.2,
            strength: 'Weak',
            best: true,
          },
          {
            target: 'A big vehicle',
            facts: '1 model with 12 wounds.',
            result: 'Usually takes none of its wounds',
            share: 0,
            strength: 'None',
            best: false,
          },
        ],
        notCounted: [],
      },
    ],
    swaps: [],
    core: [],
    abilities: [],
    explained: [],
  }
}

export const unitGuides: UnitGuide[] = [
  walkerGuide,
  makeGuide({
    id: 'captain-hale',
    name: 'Captain Hale',
    kind: 'infantry',
    models: 1,
    move: '6"',
    toughness: '4',
    weapon: {
      name: 'Command Blade',
      melee: true,
      attacks: '5',
      inWords: 'One of them, 5 dice. A 2 or more hits, in combat.',
    },
  }),
  makeGuide({
    id: 'ridge-carrier',
    name: 'Ridge Carrier',
    kind: 'vehicle',
    models: 1,
    move: '12"',
    toughness: '9',
    weapon: {
      name: 'Hull Gun',
      melee: false,
      range: '24"',
      attacks: '6',
      inWords: 'One of them, 6 dice. A 3 or more hits, up to 24" away.',
    },
  }),
  makeGuide({
    id: 'line-squad',
    name: 'Line Squad',
    kind: 'infantry',
    models: 5,
    move: '6"',
    toughness: '4',
    weapon: {
      name: 'Long Rifle',
      melee: false,
      range: '24"',
      attacks: '2',
      inWords: 'Two dice per model. A 3 or more hits, up to 24" away.',
    },
  }),
  makeGuide({
    id: 'blade-pack',
    name: 'Blade Pack',
    kind: 'infantry',
    models: 5,
    move: '8"',
    toughness: '4',
    weapon: {
      name: 'Twin Blades',
      melee: true,
      attacks: '4',
      inWords: 'Four dice per model. A 3 or more hits, in combat.',
    },
  }),
  makeGuide({
    id: 'sky-scouts',
    name: 'Sky Scouts',
    kind: 'infantry',
    models: 5,
    move: '12"',
    toughness: '4',
    weapon: {
      name: 'Scout Carbine',
      melee: false,
      range: '24"',
      attacks: '2',
      inWords: 'Two dice per model. A 3 or more hits, up to 24" away.',
    },
  }),
  makeGuide({
    id: 'shield-squad',
    name: 'Shield Squad',
    kind: 'heavy',
    models: 5,
    move: '5"',
    toughness: '5',
    weapon: {
      name: 'Heavy Rifle',
      melee: false,
      range: '24"',
      attacks: '2',
      inWords: 'Two dice per model. A 3 or more hits, up to 24" away.',
    },
  }),
  makeGuide({
    id: 'vanguard-walker',
    name: 'Vanguard Walker',
    kind: 'walker',
    models: 1,
    move: '8"',
    toughness: '9',
    weapon: {
      name: 'Twin Cannon',
      melee: false,
      range: '24"',
      attacks: '8',
      inWords: 'One of them, 8 dice. A 3 or more hits, up to 24" away.',
    },
  }),
]

export const stratagems: StratagemAdvice[] = [
  {
    stratagem: {
      id: 'command-reroll',
      name: 'Command Re-roll',
      cost: 1,
      turn: 'Either turn',
      turnName: 'Either turn',
      phase: 'Any',
      when: 'Either turn, any phase',
      level: 1,
      rule: '15.02',
      does: 'Roll one dice again. For a charge, both dice.',
      moment: 'Your best unit rolls too low for its charge',
      tip: 'Save it for a roll that really matters.',
    },
    usable: true,
    units: [],
  },
  {
    stratagem: {
      id: 'smokescreen',
      name: 'Smokescreen',
      cost: 1,
      turn: "Opponent's turn",
      turnName: "Opponent's turn",
      phase: 'Shooting',
      when: "Opponent's turn, Shooting phase",
      level: 2,
      rule: '15.10',
      does: 'A unit with smoke is harder to hit for the whole phase.',
      moment: 'Your opponent starts the Shooting phase and your tank stands in the open',
      tip: 'Use it before they pick a target.',
    },
    usable: true,
    units: ['Iron Walker'],
  },
  {
    stratagem: {
      id: 'practice-trick',
      name: 'Practice Trick',
      cost: 1,
      turn: 'Your turn',
      turnName: 'Your turn',
      phase: 'Charge',
      when: 'Your turn, Charge phase',
      level: 1,
      rule: 'Practice detachment',
      does: 'An invented trick for tests.',
      moment: 'Your squad is about to charge',
      tip: 'Try it once.',
      source: 'Practice detachment',
    },
    usable: false,
    units: [],
  },
]
