import { describe, expect, it } from 'vitest'
import { getLunarText } from '../src/utils/lunar'

describe('getLunarText', () => {
  it('converts known solar dates to lunar text', () => {
    expect(getLunarText('2024-02-10')).toBe('一月初一')
    expect(getLunarText('2023-01-22')).toBe('一月初一')
    expect(getLunarText('2024-09-17')).toBe('八月十五')
    expect(getLunarText('2026-12-12')).toBe('十一月初四')
  })

  it('uses numeric month names instead of traditional names', () => {
    expect(getLunarText('2026-12-12')).not.toContain('冬月')
    expect(getLunarText('2024-02-10')).not.toContain('正月')
  })

  it('handles leap months', () => {
    expect(getLunarText('2023-03-22')).toBe('闰二月初一')
    expect(getLunarText('2020-05-23')).toBe('闰四月初一')
  })

  it('returns empty string for invalid input', () => {
    expect(getLunarText('')).toBe('')
    expect(getLunarText('bad')).toBe('')
    expect(getLunarText('2024-13-01')).toBe('')
    expect(getLunarText('2024-02-30')).toBe('')
  })
})
