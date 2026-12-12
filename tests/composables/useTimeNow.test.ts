// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useTimeNow } from '../../src/pages/components/timeNow/useTimeNow'
import {
  registerFeedbackHost,
  resolveDialogState,
  unregisterFeedbackHost
} from '../../src/utils/feedbackStore'

const store = new Map<string, unknown>()
const setClipboardData = vi.fn()

const installUniMock = () => {
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => store.set(key, value),
    getSystemInfoSync: () => ({ theme: 'light', platform: 'devtools' }),
    setNavigationBarColor: vi.fn(),
    setBackgroundColor: vi.fn(),
    onThemeChange: vi.fn(),
    vibrateShort: vi.fn(),
    setClipboardData
  })
}

const mountComposable = () => {
  let result: ReturnType<typeof useTimeNow> | undefined

  const wrapper = mount({
    setup() {
      result = useTimeNow()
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
  vi.useFakeTimers()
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
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('useTimeNow', () => {
  it('exposes formatted date and time', () => {
    const { result, wrapper } = mountComposable()

    expect(result.formattedDate.value).toBeTruthy()
    expect(result.formattedTime.value).toBeTruthy()
    expect(result.formatMainTime()).toBeTruthy()

    wrapper.unmount()
  })

  it('adds and removes records', () => {
    const { result, wrapper } = mountComposable()

    result.addRecord()
    expect(result.records.value).toHaveLength(1)
    expect(store.get('time_now_records')).toEqual(result.records.value)

    result.removeRecord(0)
    expect(result.records.value).toHaveLength(0)

    wrapper.unmount()
  })

  it('clears records after confirmation', async () => {
    const { result, wrapper } = mountComposable()

    result.addRecord()
    const pending = result.clearRecords()
    resolveDialogState(true)
    await pending

    expect(result.records.value).toHaveLength(0)

    wrapper.unmount()
  })

  it('copies the current time to clipboard', () => {
    const { result, wrapper } = mountComposable()

    result.copyTime('full')

    expect(setClipboardData).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.any(String) })
    )

    wrapper.unmount()
  })
})
