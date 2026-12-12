import dayjs from './dayjs'
import { readJSON, writeJSON, STORAGE_KEYS } from './storage'

export interface ToolUsageRecord {
  title: string
  url: string
  source: string
  openedAt: number
  hour: number
}

export interface PersonaSignalRecord {
  type: string
  meta?: string
  createdAt: number
}

const MAX_TOOL_HISTORY = 240
const MAX_SIGNAL_HISTORY = 240

const readList = <T>(key: string): T[] => {
  return readJSON<T[]>(key, [])
}

const writeList = <T>(key: string, value: T[]) => {
  writeJSON(key, value)
}

export const recordToolUsage = (
  item: Pick<ToolUsageRecord, 'title' | 'url'>,
  source = 'unknown'
) => {
  const history = readList<ToolUsageRecord>(STORAGE_KEYS.toolUsage)
  const now = dayjs()

  history.unshift({
    title: item.title,
    url: item.url,
    source,
    openedAt: now.valueOf(),
    hour: now.hour()
  })

  writeList(STORAGE_KEYS.toolUsage, history.slice(0, MAX_TOOL_HISTORY))
}

export const getToolUsageHistory = () => {
  return readList<ToolUsageRecord>(STORAGE_KEYS.toolUsage)
}

export const recordPersonaSignal = (type: string, meta?: string) => {
  const history = readList<PersonaSignalRecord>(STORAGE_KEYS.personaSignal)
  history.unshift({
    type,
    meta,
    createdAt: dayjs().valueOf()
  })

  writeList(STORAGE_KEYS.personaSignal, history.slice(0, MAX_SIGNAL_HISTORY))
}

export const getPersonaSignals = () => {
  return readList<PersonaSignalRecord>(STORAGE_KEYS.personaSignal)
}

export const getTimeBucket = (hour: number) => {
  if (hour < 5) {
    return '深夜'
  }

  if (hour < 9) {
    return '清晨'
  }

  if (hour < 12) {
    return '上午'
  }

  if (hour < 18) {
    return '下午'
  }

  return '夜晚'
}
