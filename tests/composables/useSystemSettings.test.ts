// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSystemSettings } from '../../src/pages/components/systemSettings/useSystemSettings'
import {
  feedbackState,
  registerFeedbackHost,
  unregisterFeedbackHost
} from '../../src/utils/feedbackStore'

const store = new Map<string, unknown>()

const installUniMock = () => {
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => store.set(key, value),
    getSystemInfo: () =>
      Promise.resolve({
        platform: 'devtools',
        system: 'macOS 14',
        model: 'Chrome',
        screenHeight: 844
      }),
    getStorageInfo: () => Promise.resolve({ keys: [], currentSize: 0, limitSize: 10240 }),
    getStorage: () => Promise.resolve({ data: '' }),
    setNavigationBarColor: vi.fn(),
    setBackgroundColor: vi.fn(),
    onThemeChange: vi.fn(),
    vibrateShort: vi.fn(),
    showActionSheet: (options: { success: (res: { tapIndex: number }) => void }) => {
      options.success({ tapIndex: 1 })
    }
  })
}

const mountComposable = () => {
  let result: ReturnType<typeof useSystemSettings> | undefined

  const wrapper = mount({
    setup() {
      result = useSystemSettings()
      return () => null
    }
  })

  if (!result) {
    throw new Error('composable did not initialize')
  }

  return { result, wrapper }
}

beforeEach(() => {
  store.clear()
  installUniMock()
  registerFeedbackHost()
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    })
  })
})

afterEach(() => {
  unregisterFeedbackHost()
  vi.unstubAllGlobals()
})

describe('useSystemSettings', () => {
  it('exposes theme options', () => {
    const { result, wrapper } = mountComposable()

    expect(result.themeOptions).toHaveLength(3)
    expect(result.themeOptions.map((item) => item.value)).toEqual(['system', 'light', 'dark'])

    wrapper.unmount()
  })

  it('toggles haptics and persists it', () => {
    const { result, wrapper } = mountComposable()

    result.toggleHaptics({ detail: { value: false } } as unknown as Event)

    expect(result.hapticsEnabled.value).toBe(false)
    expect(store.get('dm_haptics_enabled')).toBe(false)

    wrapper.unmount()
  })

  it('changes the backup reminder interval', () => {
    const { result, wrapper } = mountComposable()

    result.changeBackupReminderDays()

    expect(result.backupReminderDays.value).toBe(7)
    expect(store.get('dm_backup_reminder_days')).toBe(7)

    wrapper.unmount()
  })

  it('shows diagnostics in a dialog', () => {
    const { result, wrapper } = mountComposable()

    result.showDiagnostics()

    expect(feedbackState.dialog.visible).toBe(true)
    expect(feedbackState.dialog.title).toBe('诊断信息')
    expect(feedbackState.dialog.content).toContain('暂无错误记录')

    wrapper.unmount()
  })

  it('loads system info on mount', async () => {
    const { result, wrapper } = mountComposable()

    await Promise.resolve()
    await Promise.resolve()

    expect(result.systemInfo.value.platform).toBe('devtools')
    expect(result.systemInfo.value.osVersion).toBe('macOS 14')

    wrapper.unmount()
  })
})
