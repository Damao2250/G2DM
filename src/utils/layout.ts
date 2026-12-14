/**
 * 布局尺寸工具：状态栏高度 / rpx 换算
 *
 * 背景：小程序里 CSS 变量 `--status-bar-height` 固定为 20px，
 * 在刘海屏机型上远小于真实状态栏高度，导致自定义导航栏的标题
 * 被顶到屏幕最上方、和状态栏挤在一起。
 * 这里统一读取真实状态栏高度，供自定义头部计算安全的内边距。
 */

interface WindowMetrics {
  statusBarHeight: number
  windowWidth: number
}

// 兜底值：小程序状态栏通常为 20px，窗口宽度按 iPhone 逻辑宽度估算
const DEFAULT_STATUS_BAR_HEIGHT = 20
const DEFAULT_WINDOW_WIDTH = 375

let cachedMetrics: WindowMetrics | null = null

const readMetrics = (): WindowMetrics => {
  if (cachedMetrics) {
    return cachedMetrics
  }

  let statusBarHeight = 0
  let windowWidth = DEFAULT_WINDOW_WIDTH

  try {
    const info = uni.getSystemInfoSync()
    statusBarHeight = Number(info?.statusBarHeight) || 0
    windowWidth = Number(info?.windowWidth) || DEFAULT_WINDOW_WIDTH
  } catch {
    // 读取失败时使用兜底值
  }

  cachedMetrics = { statusBarHeight, windowWidth }
  return cachedMetrics
}

/** 真实状态栏高度（px），读取失败时回退到 20px */
export const getStatusBarHeight = (): number => {
  const { statusBarHeight } = readMetrics()
  return statusBarHeight > 0 ? statusBarHeight : DEFAULT_STATUS_BAR_HEIGHT
}

/** rpx 转 px（用于计算内联样式） */
export const rpx2px = (rpx: number): number => {
  const { windowWidth } = readMetrics()
  return (rpx * windowWidth) / 750
}

/**
 * 自定义导航栏顶部内边距（px）：真实状态栏高度 + 额外留白
 * @param extraRpx 状态栏下方的额外留白，单位 rpx
 */
export const getHeaderPaddingTop = (extraRpx = 24): number =>
  getStatusBarHeight() + rpx2px(extraRpx)

/** 仅供测试使用：重置缓存 */
export const resetLayoutCache = () => {
  cachedMetrics = null
}
