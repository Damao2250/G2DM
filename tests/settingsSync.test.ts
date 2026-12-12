import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getDefaultToolsList } from '../src/utils/defaultTools'
import { STORAGE_KEYS } from '../src/utils/storage'
import {
  SETTINGS_SYNC_PREFIX,
  applySettingsPayload,
  buildToolsFromPayload,
  decodeSettingsPayload,
  encodeSettingsPayload,
  type SettingsSyncPayload
} from '../src/utils/settingsSync'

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

const createPayload = (overrides: Partial<SettingsSyncPayload> = {}): SettingsSyncPayload => ({
  v: 1,
  o: [2, 0, 1],
  h: [1],
  t: 'dark',
  ha: false,
  ...overrides
})

describe('settingsSync.encodeSettingsPayload', () => {
  it('encodes order, visibility and preferences', () => {
    const defaults = getDefaultToolsList()
    const tools = [defaults[2], defaults[0], defaults[1]]

    const text = encodeSettingsPayload({
      tools,
      themeMode: 'dark',
      hapticsEnabled: false
    })

    expect(text.startsWith(SETTINGS_SYNC_PREFIX)).toBe(true)

    const payload = decodeSettingsPayload(text)

    expect(payload.t).toBe('dark')
    expect(payload.ha).toBe(false)
    expect(payload.o.slice(0, 3)).toEqual([2, 0, 1])
    expect(payload.o).toHaveLength(defaults.length)
  })
})

describe('settingsSync.decodeSettingsPayload', () => {
  it('round-trips a payload', () => {
    const payload = createPayload()
    const text = `${SETTINGS_SYNC_PREFIX}${JSON.stringify(payload)}`

    expect(decodeSettingsPayload(text)).toEqual(payload)
  })

  it('accepts raw JSON without prefix', () => {
    const payload = createPayload()

    expect(decodeSettingsPayload(JSON.stringify(payload))).toEqual(payload)
  })

  it('rejects invalid JSON', () => {
    expect(() => decodeSettingsPayload('{not-json')).toThrow('同步内容不是有效的 JSON')
  })

  it('rejects unsupported versions', () => {
    expect(() => decodeSettingsPayload(JSON.stringify(createPayload({ v: 2 })))).toThrow(
      '同步版本不支持'
    )
  })

  it('rejects invalid theme modes', () => {
    expect(() =>
      decodeSettingsPayload(
        JSON.stringify(createPayload({ t: 'purple' as SettingsSyncPayload['t'] }))
      )
    ).toThrow('主题设置无效')
  })

  it('rejects invalid arrays', () => {
    expect(() =>
      decodeSettingsPayload(JSON.stringify({ ...createPayload(), o: 'bad' as unknown as number[] }))
    ).toThrow('同步数据无效')
  })
})

describe('settingsSync.buildToolsFromPayload', () => {
  it('applies order and visibility, and appends missing tools', () => {
    const defaults = getDefaultToolsList()
    const tools = buildToolsFromPayload(createPayload())

    expect(tools).toHaveLength(defaults.length)
    expect(tools[0].url).toBe(defaults[2].url)
    expect(tools[1].url).toBe(defaults[0].url)
    expect(tools[2].url).toBe(defaults[1].url)
    expect(tools[2].visible).toBe(false)
  })
})

describe('settingsSync.applySettingsPayload', () => {
  it('persists tools, theme and haptics', async () => {
    const defaults = getDefaultToolsList()

    await applySettingsPayload(createPayload({ t: 'light', ha: true }))

    expect(store.get(STORAGE_KEYS.themeMode)).toBe('light')
    expect(store.get(STORAGE_KEYS.hapticsEnabled)).toBe(true)

    const config = store.get(STORAGE_KEYS.toolsConfig) as {
      tools: Array<{ url: string; visible?: boolean }>
    }

    expect(config.tools[0].url).toBe(defaults[2].url)
    expect(config.tools[2].visible).toBe(false)
  })
})
