/**
 * 剪贴板统一封装
 */
import { toast } from './feedback'

export const copyText = async (text: string, successTitle = '已复制'): Promise<boolean> => {
  try {
    await uni.setClipboardData({ data: text })
    toast.success(successTitle, { duration: 1000 })
    return true
  } catch {
    toast.error('复制失败', { duration: 1000 })
    return false
  }
}
