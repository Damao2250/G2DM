import { afterEach, describe, expect, it, vi } from 'vitest'

type SetupOptions = {
  systemTheme?: 'light' | 'dark'
  storedMode?: 'system' | 'light' | 'dark'
}

const setupTheme = async (options: SetupOptions = {}) => {
  vi.resetModules()

  const store = new Map<string, unknown>()
  if (options.storedMode) {
    store.set('dm_theme_mode', options.storedMode)
  }

  const classList = { toggle: vi.fn() }

  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => {
      store.set(key, value)
    },
    getSystemInfoSync: () => ({ theme: options.systemTheme ?? 'light' }),
    setNavigationBarColor: vi.fn(),
    setBackgroundColor: vi.fn(),
    onThemeChange: vi.fn()
  })

  vi.stubGlobal('document', {
    documentElement: { classList },
    createElement: () => ({})
  })

  vi.stubGlobal('window', {
    matchMedia: () => ({
      matches: options.systemTheme === 'dark',
      addEventListener: vi.fn()
    })
  })

  const { useTheme } = await import('../src/utils/theme')

  return { ...useTheme(), store, classList }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('theme', () => {
  it('follows the system theme by default', async () => {
    const theme = await setupTheme({ systemTheme: 'dark' })

    expect(theme.themeMode.value).toBe('system')
    expect(theme.resolvedTheme.value).toBe('dark')
    expect(theme.themeClass.value).toBe('theme-dark')
  })

  it('switches to light mode and persists it', async () => {
    const theme = await setupTheme({ systemTheme: 'dark' })

    theme.setThemeMode('light')

    expect(theme.themeMode.value).toBe('light')
    expect(theme.resolvedTheme.value).toBe('light')
    expect(theme.themeClass.value).toBe('theme-light')
    expect(theme.store.get('dm_theme_mode')).toBe('light')
  })

  it('restores a persisted mode', async () => {
    const theme = await setupTheme({ systemTheme: 'light', storedMode: 'dark' })

    expect(theme.themeMode.value).toBe('dark')
    expect(theme.resolvedTheme.value).toBe('dark')
    expect(theme.themeClass.value).toBe('theme-dark')
  })
})
