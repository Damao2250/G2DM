import { recordError } from './diagnostics'
import { toast } from './feedback'

let uniHandlerInstalled = false
let lastErrorAt = 0

const ERROR_TOAST_INTERVAL = 3000

const notifyError = (error: unknown, info?: string) => {
  recordError(error, info)

  const now = Date.now()

  if (now - lastErrorAt < ERROR_TOAST_INTERVAL) {
    return
  }

  lastErrorAt = now
  toast.error('出了点问题，请稍后重试')
}

/**
 * 安装 Vue 全局错误处理。
 */
export const installErrorHandler = (app: {
  config: {
    errorHandler?: (error: unknown, instance: unknown, info: string) => void
  }
}) => {
  app.config.errorHandler = (error, instance, info) => {
    console.error('[Vue error]', error, info, instance)
    notifyError(error, info)
  }
}

/**
 * 安装 uni 全局错误处理。部分平台不支持 onError，忽略即可。
 */
export const installUniErrorHandler = () => {
  if (uniHandlerInstalled) {
    return
  }

  uniHandlerInstalled = true

  try {
    uni.onError((error) => {
      console.error('[Uni error]', error)
      notifyError(error, 'uni.onError')
    })
  } catch {
    // 部分平台不支持 onError，忽略即可
  }
}
