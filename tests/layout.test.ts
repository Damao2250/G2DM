import { afterEach, describe, expect, it, vi } from 'vitest'

const loadLayout = async (systemInfo: Record<string, unknown> | Error) => {
  vi.resetModules()

  vi.stubGlobal('uni', {
    getSystemInfoSync: () => {
      if (systemInfo instanceof Error) {
        throw systemInfo
      }
      return systemInfo
    }
  })

  return import('@/utils/layout')
}

describe('layout', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('返回真实状态栏高度', async () => {
    const { getStatusBarHeight } = await loadLayout({ statusBarHeight: 44, windowWidth: 390 })
    expect(getStatusBarHeight()).toBe(44)
  })

  it('状态栏高度缺失时回退到 20px', async () => {
    const { getStatusBarHeight } = await loadLayout({ windowWidth: 390 })
    expect(getStatusBarHeight()).toBe(20)
  })

  it('读取失败时回退到默认值', async () => {
    const { getStatusBarHeight, rpx2px } = await loadLayout(new Error('boom'))
    expect(getStatusBarHeight()).toBe(20)
    expect(rpx2px(750)).toBe(375)
  })

  it('按窗口宽度换算 rpx', async () => {
    const { rpx2px } = await loadLayout({ statusBarHeight: 44, windowWidth: 390 })
    expect(rpx2px(750)).toBe(390)
    expect(rpx2px(24)).toBeCloseTo(12.48, 2)
  })

  it('头部内边距 = 状态栏高度 + 额外留白', async () => {
    const { getHeaderPaddingTop } = await loadLayout({ statusBarHeight: 44, windowWidth: 375 })
    expect(getHeaderPaddingTop(24)).toBe(56)
    expect(getHeaderPaddingTop()).toBe(56)
  })

  it('缓存系统信息，避免重复读取', async () => {
    const getSystemInfoSync = vi.fn(() => ({ statusBarHeight: 44, windowWidth: 375 }))
    vi.resetModules()
    vi.stubGlobal('uni', { getSystemInfoSync })

    const { getStatusBarHeight, rpx2px } = await import('@/utils/layout')
    getStatusBarHeight()
    rpx2px(24)
    expect(getSystemInfoSync).toHaveBeenCalledTimes(1)
  })
})
