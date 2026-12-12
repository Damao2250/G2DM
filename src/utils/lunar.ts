import solarLunar from 'solarlunar'

const MONTH_NAMES = [
  '一月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月'
]

/**
 * 将 YYYY-MM-DD 转成农历文本，例如「一月初一」「八月十五」。
 * 统一使用数字月份，不使用正月/冬月/腊月等传统别称。
 * 无效日期返回空字符串。
 */
export const getLunarText = (dateString: string): string => {
  if (!dateString) {
    return ''
  }

  const [year, month, day] = dateString.split('-').map(Number)

  if (!year || !month || !day) {
    return ''
  }

  const result = solarLunar.solar2lunar(year, month, day)

  if (result === -1) {
    return ''
  }

  const monthName = MONTH_NAMES[result.lMonth - 1] ?? `${result.lMonth}月`
  const prefix = result.isLeap ? '闰' : ''

  return `${prefix}${monthName}${result.dayCn}`
}
