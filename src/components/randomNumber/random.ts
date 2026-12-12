import dayjs from '@/utils/dayjs'

/**
 * 增强的随机数生成器 - 结合多个随机源
 */
export const getSecureRandom = () => {
  const now = dayjs().valueOf()
  const timeSeed = (now * Math.random()) % 1

  let mixedRandom = 0
  for (let i = 0; i < 3; i++) {
    mixedRandom += Math.random()
  }
  mixedRandom = mixedRandom % 1

  const objSeed = (Math.random() + dayjs().millisecond() / 1000) % 1
  const combined = (timeSeed + mixedRandom + objSeed) / 3

  let seed = Math.floor(combined * 0xffffffff)
  seed ^= seed << 13
  seed ^= seed >> 17
  seed ^= seed << 5

  return Math.abs(seed / 0xffffffff)
}

/**
 * 生成指定范围内的随机整数
 */
export const getRandomInt = (min: number, max: number): number => {
  const random = getSecureRandom()
  return Math.floor(random * (max - min + 1)) + min
}

/**
 * 动画滚动用的轻量随机数，避免每帧都走增强随机源
 */
export const getRandomIntFast = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
