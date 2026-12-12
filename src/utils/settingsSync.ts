import { getDefaultToolsList, type ToolItem } from './defaultTools'
import { getToolsList, saveToolsOrder } from './toolsManager'
import { readRaw, writeRaw, STORAGE_KEYS } from './storage'
import type { ThemeMode } from './theme'

export const SETTINGS_SYNC_PREFIX = 'DM_SYNC:'
const SETTINGS_SYNC_VERSION = 1

export interface SettingsSyncPayload {
  v: number
  o: number[]
  h: number[]
  t: ThemeMode
  ha: boolean
}

/**
 * 把工具顺序、显隐和偏好编码成紧凑的二维码文本。
 * 使用默认工具索引而不是完整 URL，避免二维码过密。
 */
export const encodeSettingsPayload = (options: {
  tools: ToolItem[]
  themeMode: ThemeMode
  hapticsEnabled: boolean
}): string => {
  const defaults = getDefaultToolsList()
  const indexMap = new Map(defaults.map((tool, index) => [tool.url, index]))
  const order: number[] = []
  const hidden: number[] = []

  for (const tool of options.tools) {
    const index = indexMap.get(tool.url)

    if (index === undefined) {
      continue
    }

    order.push(index)

    if (tool.visible === false) {
      hidden.push(index)
    }
  }

  for (let index = 0; index < defaults.length; index++) {
    if (!order.includes(index)) {
      order.push(index)
    }
  }

  const payload: SettingsSyncPayload = {
    v: SETTINGS_SYNC_VERSION,
    o: order,
    h: hidden,
    t: options.themeMode,
    ha: options.hapticsEnabled
  }

  return `${SETTINGS_SYNC_PREFIX}${JSON.stringify(payload)}`
}

export const decodeSettingsPayload = (raw: string): SettingsSyncPayload => {
  const text = (raw || '').trim()
  const json = text.startsWith(SETTINGS_SYNC_PREFIX)
    ? text.slice(SETTINGS_SYNC_PREFIX.length)
    : text

  let parsed: Partial<SettingsSyncPayload>

  try {
    parsed = JSON.parse(json) as Partial<SettingsSyncPayload>
  } catch {
    throw new Error('同步内容不是有效的 JSON')
  }

  if (!parsed || parsed.v !== SETTINGS_SYNC_VERSION) {
    throw new Error('同步版本不支持')
  }

  if (!Array.isArray(parsed.o) || !Array.isArray(parsed.h)) {
    throw new Error('同步数据无效')
  }

  if (!['system', 'light', 'dark'].includes(parsed.t as string)) {
    throw new Error('主题设置无效')
  }

  if (typeof parsed.ha !== 'boolean') {
    throw new Error('震动设置无效')
  }

  return {
    v: SETTINGS_SYNC_VERSION,
    o: parsed.o.filter((index) => Number.isInteger(index)),
    h: parsed.h.filter((index) => Number.isInteger(index)),
    t: parsed.t as ThemeMode,
    ha: parsed.ha
  }
}

export const buildToolsFromPayload = (payload: SettingsSyncPayload): ToolItem[] => {
  const defaults = getDefaultToolsList()
  const hiddenSet = new Set(payload.h)
  const seen = new Set<number>()
  const tools: ToolItem[] = []

  for (const index of payload.o) {
    if (index < 0 || index >= defaults.length || seen.has(index)) {
      continue
    }

    seen.add(index)
    tools.push({ ...defaults[index], visible: !hiddenSet.has(index) })
  }

  for (let index = 0; index < defaults.length; index++) {
    if (!seen.has(index)) {
      tools.push({ ...defaults[index], visible: !hiddenSet.has(index) })
    }
  }

  return tools
}

export const applySettingsPayload = async (payload: SettingsSyncPayload): Promise<void> => {
  const tools = buildToolsFromPayload(payload)

  await saveToolsOrder(tools)
  writeRaw(STORAGE_KEYS.themeMode, payload.t)
  writeRaw(STORAGE_KEYS.hapticsEnabled, payload.ha)
}

export const getCurrentSettingsPayload = async (): Promise<string> => {
  const tools = await getToolsList()
  const themeMode = readRaw<ThemeMode>(STORAGE_KEYS.themeMode, 'system')
  const hapticsEnabled = readRaw<boolean>(STORAGE_KEYS.hapticsEnabled, true)

  return encodeSettingsPayload({ tools, themeMode, hapticsEnabled })
}
