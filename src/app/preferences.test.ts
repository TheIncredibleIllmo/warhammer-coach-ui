import { describe, expect, it } from 'vitest'
import { pickLanguage } from './preferences'

describe('pickLanguage', () => {
  it('takes Spanish from any country', () => {
    expect(pickLanguage(['es-MX'])).toBe('es-419')
  })
  it('takes English from any country', () => {
    expect(pickLanguage(['en-GB'])).toBe('en-US')
  })
  it('skips a language the app does not speak', () => {
    expect(pickLanguage(['fr-FR', 'es-ES', 'en-US'])).toBe('es-419')
  })
  it('falls back to English', () => {
    expect(pickLanguage(['fr-FR'])).toBe('en-US')
    expect(pickLanguage([])).toBe('en-US')
  })
})
