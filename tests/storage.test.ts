import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  migrateStorage,
  readJSON,
  readRaw,
  STORAGE_SCHEMA_KEY,
  STORAGE_SCHEMA_VERSION,
  writeJSON,
  writeRaw
} from '../src/utils/storage'

const store = new Map<string, unknown>()

const installStorageMock = () => {
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => {
      store.set(key, value)
    }
  })
}

beforeEach(() => {
  store.clear()
  installStorageMock()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('storage', () => {
  it('reads and writes raw values', () => {
    expect(writeRaw('raw', { a: 1 })).toBe(true)
    expect(readRaw('raw', null)).toEqual({ a: 1 })
  })

  it('reads and writes JSON values', () => {
    expect(writeJSON('json', { a: 1 })).toBe(true)
    expect(store.get('json')).toBe('{"a":1}')
    expect(readJSON('json', null)).toEqual({ a: 1 })
  })

  it('supports legacy object values in readJSON', () => {
    store.set('legacy', { a: 1 })
    expect(readJSON('legacy', null)).toEqual({ a: 1 })
  })

  it('returns fallback for empty values', () => {
    expect(readJSON('missing', { fallback: true })).toEqual({ fallback: true })
    expect(readRaw('missing', 'fallback')).toBe('fallback')
  })

  it('returns fallback for invalid JSON', () => {
    store.set('bad', '{not-json')
    expect(readJSON('bad', { fallback: true })).toEqual({ fallback: true })
  })

  it('writes the storage schema version on first run', () => {
    expect(migrateStorage()).toBe(STORAGE_SCHEMA_VERSION)
    expect(store.get(STORAGE_SCHEMA_KEY)).toBe(STORAGE_SCHEMA_VERSION)
  })

  it('keeps the current schema version when already migrated', () => {
    store.set(STORAGE_SCHEMA_KEY, STORAGE_SCHEMA_VERSION)

    expect(migrateStorage()).toBe(STORAGE_SCHEMA_VERSION)
    expect(store.get(STORAGE_SCHEMA_KEY)).toBe(STORAGE_SCHEMA_VERSION)
  })

  it('returns false when storage write throws', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.stubGlobal('uni', {
      getStorageSync: () => undefined,
      setStorageSync: () => {
        throw new Error('quota exceeded')
      }
    })

    expect(writeRaw('x', 1)).toBe(false)
    expect(writeJSON('x', 1)).toBe(false)

    errorSpy.mockRestore()
  })
})
