import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dialog, haptic, toast } from '../src/utils/feedback'
import { feedbackState, hideToastState, resolveDialogState } from '../src/utils/feedbackStore'

const vibrateShort = vi.fn()
const getStorageSync = vi.fn()

beforeEach(() => {
  vi.resetAllMocks()
  hideToastState()
  feedbackState.toast = { visible: false, type: 'info', title: '', duration: 1500 }
  feedbackState.dialog = {
    visible: false,
    title: '',
    content: '',
    confirmText: '确定',
    cancelText: '取消',
    confirmColor: undefined,
    showCancel: true,
    resolve: null
  }
  vi.stubGlobal('uni', { vibrateShort, getStorageSync })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('feedback.toast', () => {
  it('shows a success toast and triggers light haptic', () => {
    toast.success('保存成功')

    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'success',
      title: '保存成功',
      duration: 1500
    })
    expect(vibrateShort).toHaveBeenCalledWith({ type: 'light' })
  })

  it('shows an error toast and triggers medium haptic', () => {
    toast.error('保存失败', { duration: 2000 })

    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'error',
      title: '保存失败',
      duration: 2000
    })
    expect(vibrateShort).toHaveBeenCalledWith({ type: 'medium' })
  })

  it('shows an info toast without haptic', () => {
    toast.info('提示')

    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'info',
      title: '提示',
      duration: 1500
    })
    expect(vibrateShort).not.toHaveBeenCalled()
  })

  it('shows and hides loading', () => {
    toast.loading('生成中...')
    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'loading',
      title: '生成中...',
      duration: 0
    })

    toast.hide()
    expect(feedbackState.toast.visible).toBe(false)
  })
})

describe('feedback.dialog', () => {
  it('resolves true when confirmed', async () => {
    const promise = dialog.confirm({ content: '确定吗？' })

    expect(feedbackState.dialog).toMatchObject({
      visible: true,
      content: '确定吗？',
      showCancel: true
    })

    resolveDialogState(true)
    await expect(promise).resolves.toBe(true)
  })

  it('resolves false when cancelled', async () => {
    const promise = dialog.confirm({ content: '确定吗？' })

    resolveDialogState(false)
    await expect(promise).resolves.toBe(false)
  })

  it('shows an alert without cancel button', async () => {
    const promise = dialog.alert({ title: '提示', content: '内容' })

    expect(feedbackState.dialog).toMatchObject({
      visible: true,
      title: '提示',
      content: '内容',
      showCancel: false
    })

    resolveDialogState(true)
    await expect(promise).resolves.toBeUndefined()
  })
})

describe('feedback.haptic', () => {
  it('supports light and medium', () => {
    haptic.light()
    haptic.medium()

    expect(vibrateShort.mock.calls).toEqual([[{ type: 'light' }], [{ type: 'medium' }]])
  })
})
