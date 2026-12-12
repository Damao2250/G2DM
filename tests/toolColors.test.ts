import { describe, expect, it } from 'vitest'
import { getToolColor } from '../src/utils/toolColors'

describe('toolColors', () => {
  it('returns a stable color for the same key', () => {
    const first = getToolColor('/pages/components/timeNow/timeNow')
    const second = getToolColor('/pages/components/timeNow/timeNow')

    expect(second).toBe(first)
  })

  it('uses semantic colors for known tools', () => {
    expect(getToolColor('/pages/components/timeNow/timeNow').gradient).toContain('#007aff')
    expect(getToolColor('/pages/components/convertCurrency/convertCurrency').gradient).toContain(
      '#34c759'
    )
    expect(getToolColor('/pages/components/countdown/countdown').gradient).toContain('#ff9f0a')
  })

  it('falls back to a stable hash color for unknown tools', () => {
    const key = '/pages/components/unknown/unknown'
    const color = getToolColor(key)

    expect(color.gradient).toBeTruthy()
    expect(color.cardBackground).toContain('#ffffff')
    expect(getToolColor(key)).toBe(color)
  })

  it('returns different colors for different unknown keys', () => {
    const a = getToolColor('/unknown/a')
    const b = getToolColor('/unknown/b')

    expect(a.gradient).not.toBe(b.gradient)
  })
})
