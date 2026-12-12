import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearErrorLog, formatErrorLog, getErrorLog, recordError } from '../src/utils/diagnostics'
import { STORAGE_KEYS } from '../src/utils/storage'

const store = new Map<string, unknown>()

beforeEach(() => {
  store.clear()
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => {
      store.set(key, value)
    }
  })
  vi.stubGlobal('getCurrentPages', () => [{ route: 'pages/index/index' }])
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('diagnostics', () => {
  it('records an error with page and info', () => {
    recordError(new Error('boom'), 'render')

    const log = getErrorLog()
    expect(log).toHaveLength(1)
    expect(log[0]).toMatchObject({
      message: 'boom',
      info: 'render',
      page: 'pages/index/index'
    })
  })

  it('keeps at most 20 errors', () => {
    for (let index = 0; index < 25; index++) {
      recordError(new Error(`error-${index}`))
    }

    const log = getErrorLog()
    expect(log).toHaveLength(20)
    expect(log[0].message).toBe('error-24')
  })

  it('formats an empty log', () => {
    expect(formatErrorLog()).toBe('暂无错误记录')
  })

  it('formats recorded errors', () => {
    recordError(new Error('boom'), 'render')

    const text = formatErrorLog()
    expect(text).toContain('boom')
    expect(text).toContain('pages/index/index')
    expect(text).toContain('render')
  })

  it('clears the log', () => {
    recordError(new Error('boom'))
    clearErrorLog()

    expect(getErrorLog()).toEqual([])
    expect(store.get(STORAGE_KEYS.errorLog)).toBe('[]')
  })
})
