import { describe, expect, it } from 'vitest'
import { getDefaultToolsList } from '../src/utils/defaultTools'
import { getToolIconName } from '../src/utils/toolIcons'

describe('toolIcons', () => {
  it('maps known titles', () => {
    expect(getToolIconName('金额转大写')).toBe('money-circle')
    expect(getToolIconName('幸运日')).toBe('calendar')
    expect(getToolIconName('系统设置')).toBe('setting')
  })

  it('trims whitespace before lookup', () => {
    expect(getToolIconName('  幸运日  ')).toBe('calendar')
  })

  it('returns empty string for unknown titles', () => {
    expect(getToolIconName('不存在的工具')).toBe('')
    expect(getToolIconName('')).toBe('')
  })

  it('covers every default tool', () => {
    for (const tool of getDefaultToolsList()) {
      expect(getToolIconName(tool.title), `missing icon for ${tool.title}`).not.toBe('')
    }
  })
})
