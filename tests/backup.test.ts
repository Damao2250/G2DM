import { describe, expect, it } from 'vitest'
import {
  BACKUP_END_MARKER,
  BACKUP_SCHEMA_VERSION,
  BACKUP_START_MARKER,
  MAX_BACKUP_KEYS,
  buildBackupText,
  parseBackupText,
  type BackupPayload
} from '../src/utils/backup'

const createPayload = (overrides: Partial<BackupPayload> = {}): BackupPayload => ({
  schemaVersion: BACKUP_SCHEMA_VERSION,
  appVersion: '0.1.9',
  createdAt: '2026-12-12T00:00:00.000Z',
  storage: { dm_theme_mode: 'dark', tools_config: { tools: [] } },
  ...overrides
})

describe('backup.buildBackupText', () => {
  it('wraps the payload with markers', () => {
    const text = buildBackupText(createPayload())

    expect(text).toContain(BACKUP_START_MARKER)
    expect(text).toContain(BACKUP_END_MARKER)
    expect(text).toContain('"schemaVersion":1')
  })
})

describe('backup.parseBackupText', () => {
  it('round-trips a backup payload', () => {
    const payload = createPayload()
    const parsed = parseBackupText(buildBackupText(payload))

    expect(parsed).toEqual(payload)
  })

  it('accepts raw JSON without markers', () => {
    const payload = createPayload()
    const parsed = parseBackupText(JSON.stringify(payload))

    expect(parsed).toEqual(payload)
  })

  it('rejects empty content', () => {
    expect(() => parseBackupText('')).toThrow('备份内容为空')
  })

  it('rejects invalid JSON', () => {
    expect(() => parseBackupText('{not-json')).toThrow('备份内容不是有效的 JSON')
  })

  it('rejects missing storage', () => {
    expect(() =>
      parseBackupText(
        JSON.stringify({
          schemaVersion: 1,
          appVersion: '0.1.9',
          createdAt: '2026-12-12T00:00:00.000Z'
        })
      )
    ).toThrow('备份数据无效')
  })

  it('rejects invalid schema versions', () => {
    expect(() => parseBackupText(JSON.stringify(createPayload({ schemaVersion: 0 })))).toThrow(
      '备份版本无效'
    )
    expect(() => parseBackupText(JSON.stringify(createPayload({ schemaVersion: 99 })))).toThrow(
      '备份版本过新'
    )
  })

  it('rejects invalid timestamps', () => {
    expect(() => parseBackupText(JSON.stringify(createPayload({ createdAt: 'bad' })))).toThrow(
      '备份时间无效'
    )
  })

  it('rejects too many storage keys', () => {
    const storage = Object.fromEntries(
      Array.from({ length: MAX_BACKUP_KEYS + 1 }, (_, index) => [`key_${index}`, index])
    )

    expect(() => parseBackupText(JSON.stringify(createPayload({ storage })))).toThrow(
      '备份数据项过多'
    )
  })
})
