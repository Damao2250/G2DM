import { describe, expect, it } from 'vitest'
import { getDefaultToolsList } from '../src/utils/defaultTools'
import { getTimeBucket } from '../src/utils/toolUsage'
import { getVisibleTools, moveToolItem, toggleToolVisibility } from '../src/utils/toolsManager'

describe('defaultTools', () => {
  it('returns a non-empty tool list with unique urls', () => {
    const tools = getDefaultToolsList()

    expect(tools.length).toBeGreaterThan(0)

    const urls = tools.map((tool) => tool.url)
    expect(new Set(urls).size).toBe(urls.length)
  })
})

describe('toolUsage.getTimeBucket', () => {
  it('maps hours to time buckets', () => {
    expect(getTimeBucket(0)).toBe('深夜')
    expect(getTimeBucket(6)).toBe('清晨')
    expect(getTimeBucket(10)).toBe('上午')
    expect(getTimeBucket(15)).toBe('下午')
    expect(getTimeBucket(20)).toBe('夜晚')
  })
})

describe('toolsManager helpers', () => {
  const tools = [
    { title: 'A', url: '/a', visible: true },
    { title: 'B', url: '/b', visible: false },
    { title: 'C', url: '/c', visible: true }
  ]

  it('moves an item to the target index', () => {
    expect(moveToolItem(tools, 0, 2).map((tool) => tool.title)).toEqual(['B', 'C', 'A'])
  })

  it('returns the original list for out-of-range moves', () => {
    expect(moveToolItem(tools, -1, 2)).toBe(tools)
  })

  it('toggles tool visibility', () => {
    expect(toggleToolVisibility(tools, 0)[0].visible).toBe(false)
  })

  it('filters hidden tools', () => {
    expect(getVisibleTools(tools).map((tool) => tool.title)).toEqual(['A', 'C'])
  })
})
