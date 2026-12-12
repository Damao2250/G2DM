/**
 * 工具配色系统
 * 统一首页「最近使用」和「全部工具」的颜色，避免同一个工具出现两种颜色。
 * 色板基于 iOS 系统色，刻意避开紫色。
 */

export interface ToolColor {
  /** 图标渐变 */
  gradient: string
  /** 卡片背景：从浅色渐变到白色 */
  cardBackground: string
  /** 图标彩色阴影 */
  iconShadow: string
}

const palette: ToolColor[] = [
  {
    gradient: 'linear-gradient(135deg, #007aff 0%, #5ac8fa 100%)',
    cardBackground: 'linear-gradient(135deg, #f6faff 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(0, 122, 255, 0.28)'
  },
  {
    gradient: 'linear-gradient(135deg, #34c759 0%, #30d158 100%)',
    cardBackground: 'linear-gradient(135deg, #f6fcf7 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(52, 199, 89, 0.28)'
  },
  {
    gradient: 'linear-gradient(135deg, #ff9f0a 0%, #ffd60a 100%)',
    cardBackground: 'linear-gradient(135deg, #fffcf5 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(255, 159, 10, 0.28)'
  },
  {
    gradient: 'linear-gradient(135deg, #ff375f 0%, #ff6482 100%)',
    cardBackground: 'linear-gradient(135deg, #fff7f9 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(255, 55, 95, 0.26)'
  },
  {
    gradient: 'linear-gradient(135deg, #30b0c7 0%, #40c8e0 100%)',
    cardBackground: 'linear-gradient(135deg, #f5fbfc 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(48, 176, 199, 0.26)'
  },
  {
    gradient: 'linear-gradient(135deg, #63e6be 0%, #34c759 100%)',
    cardBackground: 'linear-gradient(135deg, #f5fdfa 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(52, 199, 89, 0.24)'
  },
  {
    gradient: 'linear-gradient(135deg, #ffd60a 0%, #ff9f0a 100%)',
    cardBackground: 'linear-gradient(135deg, #fffef6 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(255, 214, 10, 0.28)'
  },
  {
    gradient: 'linear-gradient(135deg, #ff3b30 0%, #ff6961 100%)',
    cardBackground: 'linear-gradient(135deg, #fff7f6 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(255, 59, 48, 0.26)'
  },
  {
    gradient: 'linear-gradient(135deg, #a2845e 0%, #c9a87c 100%)',
    cardBackground: 'linear-gradient(135deg, #fbf9f5 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(162, 132, 94, 0.24)'
  },
  {
    gradient: 'linear-gradient(135deg, #8e8e93 0%, #c7c7cc 100%)',
    cardBackground: 'linear-gradient(135deg, #f9f9fa 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(142, 142, 147, 0.22)'
  },
  {
    gradient: 'linear-gradient(135deg, #0a84ff 0%, #64d2ff 100%)',
    cardBackground: 'linear-gradient(135deg, #f5faff 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(10, 132, 255, 0.26)'
  },
  {
    gradient: 'linear-gradient(135deg, #ff6b6b 0%, #ff9f9f 100%)',
    cardBackground: 'linear-gradient(135deg, #fff8f7 0%, #ffffff 60%)',
    iconShadow: '0 8rpx 18rpx rgba(255, 107, 107, 0.24)'
  }
]

/**
 * 语义色：让常用工具拥有固定、易识别的颜色。
 * 未列出的工具会按 key 哈希到色板，保证颜色稳定。
 */
const semanticIndex: Record<string, number> = {
  '/pages/components/timeNow/timeNow': 0,
  '/pages/components/convertCurrency/convertCurrency': 1,
  '/pages/components/countdown/countdown': 2,
  '/pages/components/base64Conver/base64Conver': 3,
  '/pages/components/networkInfo/networkInfo': 4,
  '/pages/components/unitConvert/unitConvert': 5,
  '/pages/components/numberMerge/numberMerge': 6,
  '/pages/components/randomNumber/randomNumber': 7,
  '/pages/components/relativeCalculator/relativeCalculator': 8,
  '/pages/components/deviceInfo/deviceInfo': 9,
  '/pages/components/systemSettings/systemSettings': 9,
  '/pages/components/qrcodeShare/qrcodeShare': 10,
  '/pkg-device/compass/compass': 10,
  '/pages/components/discountCalculator/discountCalculator': 1,
  '/pages/components/matchCalculator/matchCalculator': 3,
  '/pages/components/randomDecider/randomDecider': 11,
  '/pages/components/birthdayCalculator/birthdayCalculator': 2,
  '/pkg-health/bmiCalculator/bmiCalculator': 5,
  '/pkg-more/moreTools/moreTools': 11
}

export function getToolColor(key: string): ToolColor {
  const semantic = semanticIndex[key]

  if (semantic !== undefined) {
    return palette[semantic]
  }

  let hash = 0

  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % palette.length
  }

  return palette[hash]
}
