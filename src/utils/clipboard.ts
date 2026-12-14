/**
 * 剪贴板统一封装
 *
 * 注意：微信小程序的 `setClipboardData` 成功后会自动弹出系统提示「内容已复制」，
 * 这里不再叠加自定义 toast，避免出现双重提醒；H5 / App 没有系统提示，仍由本封装提示。
 */
import { toast } from './feedback'

export interface CopyTextOptions {
  /** 成功提示文案 */
  successTitle?: string
  /** 是否显示成功提示，默认 true（小程序端由系统提示接管） */
  showSuccessToast?: boolean
}

const normalizeOptions = (options: string | CopyTextOptions = {}): CopyTextOptions =>
  typeof options === 'string' ? { successTitle: options } : options

export const copyText = async (
  text: string,
  options: string | CopyTextOptions = {}
): Promise<boolean> => {
  const { successTitle = '已复制', showSuccessToast = true } = normalizeOptions(options)

  try {
    await uni.setClipboardData({ data: text })

    // #ifndef MP
    if (showSuccessToast) {
      toast.success(successTitle, { duration: 1000 })
    }
    // #endif

    return true
  } catch {
    toast.error('复制失败', { duration: 1000 })
    return false
  }
}
