import { computed, ref } from 'vue'
import { readRaw, writeRaw, STORAGE_KEYS } from './storage'

export type ThemeMode = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

const themeMode = ref<ThemeMode>('system')
const systemTheme = ref<ResolvedTheme>('light')
let initialized = false

const getSystemTheme = (): ResolvedTheme => {
  // #ifdef H5
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  // #endif

  try {
    const info = uni.getSystemInfoSync()
    return info.theme === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

const applyTheme = (theme: ResolvedTheme) => {
  // #ifdef H5
  document.documentElement.classList.toggle('theme-dark', theme === 'dark')
  document.documentElement.classList.toggle('theme-light', theme === 'light')
  // #endif

  try {
    uni.setNavigationBarColor({
      frontColor: theme === 'dark' ? '#ffffff' : '#000000',
      backgroundColor: theme === 'dark' ? '#000000' : '#f2f2f7'
    })
  } catch {
    // 部分平台不支持，忽略即可
  }

  try {
    uni.setBackgroundColor({
      backgroundColor: theme === 'dark' ? '#000000' : '#f2f2f7'
    })
  } catch {
    // 部分平台不支持，忽略即可
  }
}

const initTheme = () => {
  if (initialized) {
    return
  }

  initialized = true
  themeMode.value = readRaw<ThemeMode>(STORAGE_KEYS.themeMode, 'system')
  systemTheme.value = getSystemTheme()
  applyTheme(themeMode.value === 'system' ? systemTheme.value : themeMode.value)

  // #ifdef H5
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', (event) => {
    systemTheme.value = event.matches ? 'dark' : 'light'

    if (themeMode.value === 'system') {
      applyTheme(systemTheme.value)
    }
  })
  // #endif

  try {
    uni.onThemeChange((res) => {
      systemTheme.value = res.theme === 'dark' ? 'dark' : 'light'

      if (themeMode.value === 'system') {
        applyTheme(systemTheme.value)
      }
    })
  } catch {
    // 部分平台不支持，忽略即可
  }
}

export const useTheme = () => {
  initTheme()
  applyTheme(themeMode.value === 'system' ? systemTheme.value : themeMode.value)

  const resolvedTheme = computed<ResolvedTheme>(() =>
    themeMode.value === 'system' ? systemTheme.value : themeMode.value
  )

  const themeClass = computed(() => (resolvedTheme.value === 'dark' ? 'theme-dark' : 'theme-light'))

  const setThemeMode = (mode: ThemeMode) => {
    themeMode.value = mode
    writeRaw(STORAGE_KEYS.themeMode, mode)
    applyTheme(mode === 'system' ? systemTheme.value : mode)
  }

  return {
    themeMode,
    resolvedTheme,
    themeClass,
    setThemeMode
  }
}
