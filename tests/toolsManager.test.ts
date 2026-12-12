import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from '../src/utils/storage'
import {
  getDefaultToolsList,
  getToolsList,
  resetToolsOrder,
  saveToolsOrder
} from '../src/utils/toolsManager'

const store = new Map<string, unknown>()

beforeEach(() => {
  store.clear()
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => {
      store.set(key, value)
    },
    removeStorageSync: (key: string) => {
      store.delete(key)
    }
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('toolsManager persistence', () => {
  it('returns defaults when no config exists', async () => {
    const tools = await getToolsList()

    expect(tools).toEqual(getDefaultToolsList())
  })

  it('merges saved order and visibility with defaults', async () => {
    const defaults = getDefaultToolsList()
    const saved = [
      { ...defaults[1], visible: false },
      { ...defaults[0], visible: true }
    ]

    store.set(STORAGE_KEYS.toolsConfig, { tools: saved })

    const tools = await getToolsList()

    expect(tools[0].url).toBe(defaults[1].url)
    expect(tools[0].visible).toBe(false)
    expect(tools[1].url).toBe(defaults[0].url)
    expect(tools).toHaveLength(defaults.length)
  })

  it('ignores unknown and duplicate urls in saved config', async () => {
    const defaults = getDefaultToolsList()

    store.set(STORAGE_KEYS.toolsConfig, {
      tools: [
        { ...defaults[0] },
        { ...defaults[0] },
        { title: 'Unknown', url: '/unknown', visible: true }
      ]
    })

    const tools = await getToolsList()

    expect(tools.filter((tool) => tool.url === defaults[0].url)).toHaveLength(1)
    expect(tools.some((tool) => tool.url === '/unknown')).toBe(false)
  })

  it('saves and resets tool order', async () => {
    const defaults = getDefaultToolsList()

    await saveToolsOrder(defaults)
    expect(store.has(STORAGE_KEYS.toolsConfig)).toBe(true)

    await resetToolsOrder()
    expect(store.has(STORAGE_KEYS.toolsConfig)).toBe(false)
  })
})
