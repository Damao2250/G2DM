import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { copyText } from '../src/utils/clipboard'
import { feedbackState, hideToastState } from '../src/utils/feedbackStore'

const setClipboardData = vi.fn()
const vibrateShort = vi.fn()
const getStorageSync = vi.fn()

beforeEach(() => {
  vi.resetAllMocks()
  hideToastState()
  feedbackState.toast = { visible: false, type: 'info', title: '', duration: 1500 }
  vi.stubGlobal('uni', {
    setClipboardData,
    vibrateShort,
    getStorageSync
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('clipboard.copyText', () => {
  it('copies text and shows a success toast', async () => {
    setClipboardData.mockResolvedValue(undefined)

    await expect(copyText('hello')).resolves.toBe(true)

    expect(setClipboardData).toHaveBeenCalledWith({ data: 'hello' })
    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'success',
      title: '已复制'
    })
  })

  it('supports a custom success title', async () => {
    setClipboardData.mockResolvedValue(undefined)

    await expect(copyText('hello', '复制成功')).resolves.toBe(true)

    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'success',
      title: '复制成功'
    })
  })

  it('returns false and shows an error toast when copying fails', async () => {
    setClipboardData.mockRejectedValue(new Error('denied'))

    await expect(copyText('hello')).resolves.toBe(false)

    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'error',
      title: '复制失败'
    })
  })
})
