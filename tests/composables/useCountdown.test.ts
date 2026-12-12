// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCountdown } from '../../src/pages/components/countdown/useCountdown'
import {
  registerFeedbackHost,
  resolveDialogState,
  unregisterFeedbackHost
} from '../../src/utils/feedbackStore'

const store = new Map<string, unknown>()

const installUniMock = () => {
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => store.set(key, value),
    getSystemInfoSync: () => ({ theme: 'light', platform: 'devtools' }),
    setNavigationBarColor: vi.fn(),
    setBackgroundColor: vi.fn(),
    onThemeChange: vi.fn(),
    vibrateShort: vi.fn()
  })
}

const mountComposable = () => {
  let result: ReturnType<typeof useCountdown> | undefined

  mount({
    setup() {
      result = useCountdown()
      return () => null
    }
  })

  if (!result) {
    throw new Error('composable did not initialize')
  }

  return result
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

describe('useCountdown', () => {
  it('adds an event and persists it', async () => {
    const countdown = mountComposable()

    countdown.newEvent.value = { title: '生日', date: '2030-01-01' }
    await countdown.addEvent()

    expect(countdown.events.value).toHaveLength(1)
    expect(countdown.events.value[0].title).toBe('生日')
    expect(store.get('countdown_events')).toEqual(countdown.events.value)
  })

  it('rejects an empty title', async () => {
    const countdown = mountComposable()

    countdown.newEvent.value = { title: '   ', date: '2030-01-01' }
    await countdown.addEvent()

    expect(countdown.events.value).toHaveLength(0)
  })

  it('toggles lunar display and persists it', () => {
    const countdown = mountComposable()
    const initial = countdown.showLunar.value

    countdown.toggleLunar()

    expect(countdown.showLunar.value).toBe(!initial)
    expect(store.get('countdown_show_lunar')).toBe(!initial)
  })

  it('updates the date from a picker event', () => {
    const countdown = mountComposable()

    countdown.onDateChange({ detail: { value: '2031-05-20' } } as unknown as Event)

    expect(countdown.newEvent.value.date).toBe('2031-05-20')
  })

  it('deletes an event after confirmation', async () => {
    const countdown = mountComposable()

    countdown.newEvent.value = { title: '纪念日', date: '2030-01-01' }
    await countdown.addEvent()

    const pending = countdown.deleteEvent(0)
    resolveDialogState(true)
    await pending

    expect(countdown.events.value).toHaveLength(0)
  })
})
