export const BACKUP_START_MARKER = 'DM_TOOLBOX_BACKUP_START'
export const BACKUP_END_MARKER = 'DM_TOOLBOX_BACKUP_END'
export const BACKUP_SCHEMA_VERSION = 1
export const MAX_BACKUP_KEYS = 500

export interface BackupPayload {
  schemaVersion: number
  appVersion: string
  createdAt: string
  storage: Record<string, unknown>
}

export const buildBackupText = (payload: BackupPayload): string => {
  const jsonText = JSON.stringify(payload)

  return [
    '【DM工具箱备份】',
    '请完整复制下方内容，不要修改。',
    BACKUP_START_MARKER,
    jsonText,
    BACKUP_END_MARKER
  ].join('\n')
}

export const parseBackupText = (rawText: string): BackupPayload => {
  const text = (rawText || '').trim()

  if (!text) {
    throw new Error('备份内容为空')
  }

  let jsonText = text
  const startIndex = text.indexOf(BACKUP_START_MARKER)
  const endIndex = text.indexOf(BACKUP_END_MARKER)

  if (startIndex >= 0 && endIndex > startIndex) {
    jsonText = text.slice(startIndex + BACKUP_START_MARKER.length, endIndex).trim()
  }

  let parsed: Partial<BackupPayload>

  try {
    parsed = JSON.parse(jsonText) as Partial<BackupPayload>
  } catch {
    throw new Error('备份内容不是有效的 JSON')
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('备份格式无效')
  }

  if (typeof parsed.schemaVersion !== 'number' || parsed.schemaVersion < 1) {
    throw new Error('备份版本无效')
  }

  if (parsed.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new Error('备份版本过新，请升级应用后再导入')
  }

  if (typeof parsed.appVersion !== 'string') {
    throw new Error('备份应用版本无效')
  }

  if (typeof parsed.createdAt !== 'string' || Number.isNaN(new Date(parsed.createdAt).getTime())) {
    throw new Error('备份时间无效')
  }

  if (!parsed.storage || typeof parsed.storage !== 'object' || Array.isArray(parsed.storage)) {
    throw new Error('备份数据无效')
  }

  const keys = Object.keys(parsed.storage)

  if (keys.length > MAX_BACKUP_KEYS) {
    throw new Error('备份数据项过多')
  }

  return {
    schemaVersion: parsed.schemaVersion,
    appVersion: parsed.appVersion,
    createdAt: parsed.createdAt,
    storage: parsed.storage as Record<string, unknown>
  }
}
