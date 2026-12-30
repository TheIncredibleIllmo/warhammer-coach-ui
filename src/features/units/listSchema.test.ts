import { describe, expect, it } from 'vitest'
import { en } from '@/i18n/en'
import { es } from '@/i18n/es'
import { listErrorText, listSchema } from './listSchema'

describe('listSchema', () => {
  it('removes the spaces around the list', () => {
    expect(listSchema.parse({ text: '  My list \n' }).text).toBe('My list')
  })

  it('accepts 20,000 characters', () => {
    expect(listSchema.safeParse({ text: 'x'.repeat(20_000) }).success).toBe(true)
  })

  it('asks for a list when there are only spaces', () => {
    const { error } = listSchema.safeParse({ text: '   ' })
    expect(listErrorText(error?.issues ?? [], en.list)).toBe(en.list.missing)
    expect(listErrorText(error?.issues ?? [], es.list)).toBe(es.list.missing)
  })

  it('refuses more than 20,000 characters', () => {
    const { error } = listSchema.safeParse({ text: 'x'.repeat(20_001) })
    expect(listErrorText(error?.issues ?? [], en.list)).toBe(en.list.tooLong)
    expect(listErrorText(error?.issues ?? [], es.list)).toBe(es.list.tooLong)
  })
})
