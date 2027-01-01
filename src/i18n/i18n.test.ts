import { describe, expect, it } from 'vitest'
import { pickLanguage } from '@/app/preferences'
import { en } from './en'
import { es } from './es'

/** Every text with its place, functions called with sample values. */
function flatten(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]]
  if (typeof value === 'function') return [[path, value(3, 7, 9)]]
  return Object.entries(value as object).flatMap(([key, child]) => flatten(child, `${path}.${key}`))
}

/** Words that are the same in both languages. */
const same = ['.practice.goal', '.enemies.carries', '.strip.at']

describe('texts', () => {
  it('exist in both languages, and none was left in English', () => {
    const spanish = new Map(flatten(es))
    const english = flatten(en)

    expect([...spanish.keys()]).toEqual(english.map(([path]) => path))
    expect(english.filter(([path, text]) => spanish.get(path) === text && !same.includes(path))).toEqual([])
  })

  it('say dice, also for one, and never die', () => {
    expect(flatten(en).filter(([, text]) => /\bdie\b/i.test(text))).toEqual([])
    expect(en.lesson.roll(1)).toBe('Roll 1 dice')
    expect(en.lesson.rollForOpponent(1)).toBe('Roll for your opponent: 1 dice')
  })

  it('use every value they get in both languages', () => {
    const spanish = new Map(flatten(es))
    const numbers = (text = '') => text.match(/\d+/g)?.sort()

    for (const [path, text] of flatten(en)) expect(numbers(spanish.get(path)), path).toEqual(numbers(text))
  })
})

it.each([
  [['es-MX', 'en-US'], 'es-419'],
  [['en-MX', 'es-MX'], 'en-US'],
  [['fr-FR', 'es'], 'es-419'],
  [['est-EE'], 'en-US'],
  [[], 'en-US'],
])('picks the first language of the browser it speaks: %j', (wanted, expected) => {
  expect(pickLanguage(wanted)).toBe(expected)
})

describe('dice notation', () => {
  const weapon = { attacks: 'D6', strength: 4, ap: 0, damage: 'D3+1' }

  it('says in words what D6 and D3+1 roll, in both languages', () => {
    const english = en.enemies.hits(weapon)
    const spanish = es.enemies.hits(weapon)

    expect(english).toContain('D6 (roll 1 dice from 1 to 6)')
    expect(english).toContain('D3+1 (roll 1 dice from 1 to 3, then add 1)')
    expect(spanish).toContain('D6 (tira 1 dados del 1 al 6)')
    expect(spanish).toContain('D3+1 (tira 1 dados del 1 al 3, y suma 1)')
  })

  it('adds nothing to a fixed number', () => {
    expect(en.enemies.hits({ ...weapon, attacks: '2', damage: '1' })).not.toContain('roll')
  })
})
