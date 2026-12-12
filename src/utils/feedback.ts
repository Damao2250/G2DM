/**
 * 统一反馈层：toast / dialog / loading / haptic
 * 页面挂载 FeedbackHost 后使用自定义 iOS 风格组件。
 */
import { readRaw, STORAGE_KEYS } from './storage'
import { hasFeedbackHost, hideToastState, showDialogState, showToastState } from './feedbackStore'

export interface ToastOptions {
  title: string
  icon?: 'success' | 'error' | 'none' | 'loading'
  duration?: number
}

export interface DialogOptions {
  title?: string
  content: string
  confirmText?: string
  cancelText?: string
  confirmColor?: string
}

const DEFAULT_TOAST_DURATION = 1500

const isDev = (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV === true

const warnMissingHost = () => {
  if (isDev && !hasFeedbackHost()) {
    console.warn('[feedback] 页面未挂载 FeedbackHost，toast/dialog 不会显示')
  }
}

const vibrate = (type: 'light' | 'medium') => {
  if (!readRaw(STORAGE_KEYS.hapticsEnabled, true)) {
    return
  }

  try {
    uni.vibrateShort({ type })
  } catch {
    // 部分平台不支持震动，忽略即可
  }
}

export const haptic = {
  light: () => vibrate('light'),
  medium: () => vibrate('medium')
}

const showToast = (options: ToastOptions) => {
  warnMissingHost()

  const { title, icon = 'none', duration = DEFAULT_TOAST_DURATION } = options

  if (icon === 'success') {
    haptic.light()
  } else if (icon === 'error') {
    haptic.medium()
  }

  const type =
    icon === 'success'
      ? 'success'
      : icon === 'error'
        ? 'error'
        : icon === 'loading'
          ? 'loading'
          : 'info'
  showToastState(type, title, duration)
}

export const toast = {
  show: showToast,
  success: (title: string, options: Omit<ToastOptions, 'title' | 'icon'> = {}) =>
    showToast({ ...options, title, icon: 'success' }),
  error: (title: string, options: Omit<ToastOptions, 'title' | 'icon'> = {}) =>
    showToast({ ...options, title, icon: 'error' }),
  info: (title: string, options: Omit<ToastOptions, 'title' | 'icon'> = {}) =>
    showToast({ ...options, title, icon: 'none' }),
  loading: (title = '加载中...') => {
    warnMissingHost()
    showToastState('loading', title, 0)
  },
  hide: () => {
    hideToastState()
  }
}

export const dialog = {
  confirm: (options: DialogOptions): Promise<boolean> => {
    warnMissingHost()

    return showDialogState({
      title: options.title ?? '',
      content: options.content,
      confirmText: options.confirmText ?? '确定',
      cancelText: options.cancelText ?? '取消',
      confirmColor: options.confirmColor,
      showCancel: true
    })
  },
  alert: (options: DialogOptions): Promise<void> => {
    warnMissingHost()

    return showDialogState({
      title: options.title ?? '',
      content: options.content,
      confirmText: options.confirmText ?? '知道了',
      cancelText: options.cancelText ?? '取消',
      confirmColor: options.confirmColor,
      showCancel: false
    }).then(() => undefined)
  }
}
