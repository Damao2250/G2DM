import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from '../src/utils/storage'
import {
  getPersonaSignals,
  getTimeBucket,
  getToolUsageHistory,
  recordPersonaSignal,
  recordToolUsage
} from '../src/utils/toolUsage'

const store = new Map<string, unknown>()

beforeEach(() => {
  store.clear()
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => {
      store.set(key, value)
    }
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('toolUsage', () => {
  it('records tool usage at the front of the history', () => {
    recordToolUsage({ title: 'A', url: '/a' }, 'home')
    recordToolUsage({ title: 'B', url: '/b' }, 'search')

    const history = getToolUsageHistory()

    expect(history).toHaveLength(2)
    expect(history[0].title).toBe('B')
    expect(history[0].source).toBe('search')
    expect(history[0].hour).toBeGreaterThanOrEqual(0)
    expect(history[0].hour).toBeLessThan(24)
  })

  it('caps tool history at 240 records', () => {
    const existing = Array.from({ length: 240 }, (_, index) => ({
      title: `T${index}`,
      url: `/t${index}`,
      source: 'test',
      openedAt: index,
      hour: 0
    }))

    store.set(STORAGE_KEYS.toolUsage, JSON.stringify(existing))
    recordToolUsage({ title: 'new', url: '/new' })

    const history = getToolUsageHistory()

    expect(history).toHaveLength(240)
    expect(history[0].title).toBe('new')
  })

  it('records persona signals with a timestamp', () => {
    recordPersonaSignal('test', 'meta')

    const signals = getPersonaSignals()

    expect(signals[0]).toMatchObject({ type: 'test', meta: 'meta' })
    expect(typeof signals[0].createdAt).toBe('number')
  })

  it('maps hour boundaries to time buckets', () => {
    expect(getTimeBucket(4)).toBe('深夜')
    expect(getTimeBucket(5)).toBe('清晨')
    expect(getTimeBucket(8)).toBe('清晨')
    expect(getTimeBucket(9)).toBe('上午')
    expect(getTimeBucket(11)).toBe('上午')
    expect(getTimeBucket(12)).toBe('下午')
    expect(getTimeBucket(17)).toBe('下午')
    expect(getTimeBucket(18)).toBe('夜晚')
    expect(getTimeBucket(23)).toBe('夜晚')
  })
})
