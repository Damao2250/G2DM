import { reactive } from 'vue'

export type ToastType = 'success' | 'error' | 'info' | 'loading'

export interface ToastState {
  visible: boolean
  type: ToastType
  title: string
  duration: number
}

export interface DialogState {
  visible: boolean
  title: string
  content: string
  confirmText: string
  cancelText: string
  confirmColor?: string
  showCancel: boolean
  resolve: ((confirmed: boolean) => void) | null
}

export const feedbackState = reactive({
  hostCount: 0,
  toast: {
    visible: false,
    type: 'info',
    title: '',
    duration: 1500
  } as ToastState,
  dialog: {
    visible: false,
    title: '',
    content: '',
    confirmText: '确定',
    cancelText: '取消',
    confirmColor: undefined,
    showCancel: true,
    resolve: null
  } as DialogState
})

let toastTimer: ReturnType<typeof setTimeout> | null = null

export const registerFeedbackHost = () => {
  feedbackState.hostCount += 1
}

export const unregisterFeedbackHost = () => {
  feedbackState.hostCount = Math.max(0, feedbackState.hostCount - 1)

  if (feedbackState.hostCount === 0) {
    hideToastState()
    resolveDialogState(false)
  }
}

export const hasFeedbackHost = () => feedbackState.hostCount > 0

export const showToastState = (type: ToastType, title: string, duration = 1500) => {
  if (toastTimer) {
    clearTimeout(toastTimer)
    toastTimer = null
  }

  feedbackState.toast = {
    visible: true,
    type,
    title,
    duration
  }

  if (duration > 0) {
    toastTimer = setTimeout(() => {
      feedbackState.toast.visible = false
      toastTimer = null
    }, duration)
  }
}

export const hideToastState = () => {
  if (toastTimer) {
    clearTimeout(toastTimer)
    toastTimer = null
  }

  feedbackState.toast.visible = false
}

export const showDialogState = (
  options: Omit<DialogState, 'visible' | 'resolve'>
): Promise<boolean> => {
  return new Promise((resolve) => {
    feedbackState.dialog = {
      ...options,
      visible: true,
      resolve
    }
  })
}

export const resolveDialogState = (confirmed: boolean) => {
  const resolve = feedbackState.dialog.resolve

  feedbackState.dialog.visible = false
  feedbackState.dialog.resolve = null
  resolve?.(confirmed)
}
