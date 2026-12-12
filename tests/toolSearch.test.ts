import { describe, expect, it } from 'vitest'
import { getDefaultToolsList } from '../src/utils/defaultTools'
import {
  buildToolSearchIndex,
  buildToolSearchText,
  matchesToolQuery
} from '../src/utils/toolSearch'

describe('toolSearch', () => {
  const tools = getDefaultToolsList()
  const index = buildToolSearchIndex(tools)

  const find = (query: string) =>
    tools.filter((tool) => matchesToolQuery(index.get(tool.url) ?? '', query))

  it('matches by title', () => {
    expect(find('金额').map((tool) => tool.title)).toContain('金额转大写')
  })

  it('matches by pinyin initials', () => {
    expect(find('je').map((tool) => tool.title)).toContain('金额转大写')
    expect(find('xyr').map((tool) => tool.title)).toContain('幸运日')
    expect(find('ewm').map((tool) => tool.title)).toContain('二维码分享')
  })

  it('matches by full pinyin', () => {
    expect(find('jine').map((tool) => tool.title)).toContain('金额转大写')
    expect(find('xingyunri').map((tool) => tool.title)).toContain('幸运日')
  })

  it('matches by alias', () => {
    expect(find('rmb').map((tool) => tool.title)).toContain('金额转大写')
    expect(find('qrcode').map((tool) => tool.title)).toContain('二维码分享')
    expect(find('settings').map((tool) => tool.title)).toContain('系统设置')
  })

  it('ignores spaces and punctuation in the query', () => {
    expect(find('base 64').map((tool) => tool.title)).toContain('base64/MD5')
    expect(find('sr/xz').map((tool) => tool.title)).toContain('生日/星座')
  })

  it('returns all tools for an empty query', () => {
    expect(find('')).toHaveLength(tools.length)
  })

  it('builds search text with title, pinyin and aliases', () => {
    const text = buildToolSearchText(tools[0])

    expect(text).toContain('金额转大写')
    expect(text).toContain('jinezhuandaxie')
    expect(text).toContain('jezdx')
  })
})
