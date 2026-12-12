/**
 * 本地存储统一封装
 * - 集中管理 storage key，避免字符串散落
 * - 同时支持「对象直存」与「JSON 字符串」两种历史格式
 */

export const STORAGE_SCHEMA_VERSION = 1
export const STORAGE_SCHEMA_KEY = 'dm_storage_schema'

export const STORAGE_KEYS = {
  toolsConfig: 'tools_config',
  toolUsage: 'tool_usage_history_v1',
  personaSignal: 'persona_signal_history_v1',
  countdownEvents: 'countdown_events',
  countdownShowLunar: 'countdown_show_lunar',
  convertHistory: 'convertHistory',
  timeRecords: 'time_now_records',
  matrixBest: 'num_merge_best_val',
  timeCapsules: 'time_capsules_v1',
  backupLastExportAt: 'dm_backup_last_export_at',
  backupLastReminderAt: 'dm_backup_last_reminder_at',
  backupReminderDays: 'dm_backup_reminder_days',
  themeMode: 'dm_theme_mode',
  hapticsEnabled: 'dm_haptics_enabled',
  searchHistory: 'dm_search_history',
  onboardingDone: 'dm_onboarding_done',
  errorLog: 'dm_error_log'
} as const

export const STORAGE_KEY_LABELS: Record<string, string> = {
  [STORAGE_KEYS.toolsConfig]: '工具顺序与显隐',
  [STORAGE_KEYS.toolUsage]: '工具使用记录',
  [STORAGE_KEYS.personaSignal]: '人格画像信号',
  [STORAGE_KEYS.countdownEvents]: '幸运日记录',
  [STORAGE_KEYS.countdownShowLunar]: '农历显示设置',
  [STORAGE_KEYS.convertHistory]: '金额转换历史',
  [STORAGE_KEYS.timeRecords]: '时间记录',
  [STORAGE_KEYS.matrixBest]: '口算最佳成绩',
  [STORAGE_KEYS.timeCapsules]: '时间胶囊',
  [STORAGE_KEYS.backupLastExportAt]: '最近备份时间',
  [STORAGE_KEYS.backupLastReminderAt]: '最近备份提醒',
  [STORAGE_KEYS.backupReminderDays]: '备份提醒周期',
  [STORAGE_KEYS.themeMode]: '主题模式',
  [STORAGE_KEYS.hapticsEnabled]: '震动反馈',
  [STORAGE_KEYS.searchHistory]: '搜索历史',
  [STORAGE_KEYS.onboardingDone]: '新手引导状态',
  [STORAGE_KEYS.errorLog]: '错误诊断日志'
}

/**
 * 本地存储结构迁移。新增数据结构变更时在这里追加版本分支。
 */
export const migrateStorage = () => {
  const currentVersion = Number(uni.getStorageSync(STORAGE_SCHEMA_KEY) || 0)

  if (currentVersion >= STORAGE_SCHEMA_VERSION) {
    return currentVersion
  }

  // v0 -> v1：初始版本，暂无字段变更，仅写入版本号。
  uni.setStorageSync(STORAGE_SCHEMA_KEY, STORAGE_SCHEMA_VERSION)

  return STORAGE_SCHEMA_VERSION
}

export const getByteSize = (value: string): number => {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(value).length
  }

  return encodeURIComponent(value).replace(/%[0-9A-F]{2}/g, 'x').length
}

export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B'
  }

  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const isEmptyValue = (value: unknown) => value === undefined || value === null || value === ''

const parseJSON = <T>(value: unknown, fallback: T): T => {
  if (isEmptyValue(value)) {
    return fallback
  }

  if (typeof value !== 'string') {
    return value as T
  }

  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

/**
 * 读取 JSON 字符串格式的数据（兼容历史对象格式）
 */
export const readJSON = <T>(key: string, fallback: T): T => {
  try {
    return parseJSON<T>(uni.getStorageSync(key), fallback)
  } catch {
    return fallback
  }
}

/**
 * 以 JSON 字符串格式写入数据
 */
export const writeJSON = <T>(key: string, value: T): boolean => {
  try {
    uni.setStorageSync(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`写入本地记录失败: ${key}`, error)
    return false
  }
}

/**
 * 读取原始格式数据（对象/数组直接存储）
 */
export const readRaw = <T>(key: string, fallback: T): T => {
  try {
    const value = uni.getStorageSync(key)
    return isEmptyValue(value) ? fallback : (value as T)
  } catch {
    return fallback
  }
}

/**
 * 以原始格式写入数据（对象/数组直接存储）
 */
export const writeRaw = <T>(key: string, value: T): boolean => {
  try {
    uni.setStorageSync(key, value)
    return true
  } catch (error) {
    console.error(`写入本地记录失败: ${key}`, error)
    return false
  }
}
