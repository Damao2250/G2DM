import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  feedbackState,
  hasFeedbackHost,
  hideToastState,
  registerFeedbackHost,
  resolveDialogState,
  showDialogState,
  showToastState,
  unregisterFeedbackHost
} from '../src/utils/feedbackStore'

beforeEach(() => {
  hideToastState()
  feedbackState.hostCount = 0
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
})

describe('feedbackStore host', () => {
  it('tracks mounted hosts', () => {
    expect(hasFeedbackHost()).toBe(false)

    registerFeedbackHost()
    expect(feedbackState.hostCount).toBe(1)
    expect(hasFeedbackHost()).toBe(true)

    unregisterFeedbackHost()
    expect(feedbackState.hostCount).toBe(0)
    expect(hasFeedbackHost()).toBe(false)
  })

  it('never drops below zero hosts', () => {
    unregisterFeedbackHost()
    expect(feedbackState.hostCount).toBe(0)
  })
})

describe('feedbackStore toast', () => {
  it('shows a toast and hides it after the duration', () => {
    vi.useFakeTimers()

    showToastState('success', '保存成功', 1000)

    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'success',
      title: '保存成功'
    })

    vi.advanceTimersByTime(1000)
    expect(feedbackState.toast.visible).toBe(false)

    vi.useRealTimers()
  })

  it('keeps loading toasts visible until hidden', () => {
    vi.useFakeTimers()

    showToastState('loading', '加载中', 0)
    vi.advanceTimersByTime(5000)
    expect(feedbackState.toast.visible).toBe(true)

    hideToastState()
    expect(feedbackState.toast.visible).toBe(false)

    vi.useRealTimers()
  })
})

describe('feedbackStore dialog', () => {
  it('resolves true when confirmed', async () => {
    const promise = showDialogState({
      title: '确认',
      content: '确定吗？',
      confirmText: '确定',
      cancelText: '取消',
      showCancel: true
    })

    expect(feedbackState.dialog.visible).toBe(true)

    resolveDialogState(true)

    await expect(promise).resolves.toBe(true)
    expect(feedbackState.dialog.visible).toBe(false)
  })

  it('resolves false when the host unmounts', async () => {
    registerFeedbackHost()

    const promise = showDialogState({
      title: '确认',
      content: '确定吗？',
      confirmText: '确定',
      cancelText: '取消',
      showCancel: true
    })

    unregisterFeedbackHost()

    await expect(promise).resolves.toBe(false)
  })
})
