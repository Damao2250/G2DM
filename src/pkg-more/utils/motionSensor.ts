/**
 * 传感器工具（分包本地副本）
 *
 * 微信小程序分包之间不能互相引用，而主包不应携带只有分包用到的 JS
 * （开发者工具「代码质量」会报 CONTAINS_OTHER_PKG_JS）。
 * 因此 pkg-device 与 pkg-more 各保留一份，修改时请同步：
 * - src/pkg-device/utils/motionSensor.ts
 * - src/pkg-more/utils/motionSensor.ts
 */
interface RawSensorAxes {
  x?: number | string | null
  y?: number | string | null
  z?: number | string | null
}

interface CompassPayload {
  direction?: number | string | null
}

interface UniSensorApi {
  onCompassChange?: (callback: (payload: CompassPayload) => void) => void
  offCompassChange?: () => void
  onAccelerometerChange?: (callback: (payload: RawSensorAxes) => void) => void
  offAccelerometerChange?: () => void
  startCompass?: (options: { success?: () => void; fail?: () => void }) => void
  stopCompass?: () => void
  startAccelerometer?: (options: {
    interval?: 'game' | 'ui' | 'normal'
    success?: () => void
    fail?: () => void
  }) => void
  stopAccelerometer?: () => void
}

export interface SensorAxes {
  x: number
  y: number
  z: number
}

export const createSensorApi = () => uni as typeof uni & UniSensorApi

const FULL_CIRCLE = 360

const toFiniteNumber = (value: unknown) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string' && value.trim()) {
    const parsed = Number.parseFloat(value)

    if (Number.isFinite(parsed)) {
      return parsed
    }
  }

  return null
}

const toAxes = (payload: RawSensorAxes): SensorAxes | null => {
  const x = toFiniteNumber(payload.x)
  const y = toFiniteNumber(payload.y)
  const z = toFiniteNumber(payload.z)

  if (x === null || y === null || z === null) {
    return null
  }

  return { x, y, z }
}

// pkg-more 内只在本文件使用，无需导出
const normalizeAngle = (angle: number) => ((angle % FULL_CIRCLE) + FULL_CIRCLE) % FULL_CIRCLE

export const getDirectionName = (angle: number): string => {
  const safeAngle = normalizeAngle(angle)
  const directions = [
    { name: '北', min: 337.5, max: FULL_CIRCLE },
    { name: '北', min: 0, max: 22.5 },
    { name: '东北', min: 22.5, max: 67.5 },
    { name: '东', min: 67.5, max: 112.5 },
    { name: '东南', min: 112.5, max: 157.5 },
    { name: '南', min: 157.5, max: 202.5 },
    { name: '西南', min: 202.5, max: 247.5 },
    { name: '西', min: 247.5, max: 292.5 },
    { name: '西北', min: 292.5, max: 337.5 }
  ]

  for (const direction of directions) {
    if (safeAngle >= direction.min && safeAngle <= direction.max) {
      return direction.name
    }
  }

  return '北'
}

export const getTiltFromAxes = (axes: SensorAxes) => {
  const { x, y, z } = axes
  const roll = Math.atan2(y, Math.sqrt(x * x + z * z)) * (180 / Math.PI)
  const pitch = Math.atan2(-x, Math.sqrt(y * y + z * z)) * (180 / Math.PI)
  const yaw = Math.atan2(z, Math.sqrt(x * x + y * y)) * (180 / Math.PI)

  return {
    pitch,
    roll,
    yaw
  }
}

export const registerCompassListener = (
  api: ReturnType<typeof createSensorApi>,
  callback: (angle: number) => void
) => {
  if (typeof api.onCompassChange !== 'function') {
    return false
  }

  api.onCompassChange((payload) => {
    const direction = toFiniteNumber(payload.direction)

    if (direction !== null) {
      callback(normalizeAngle(direction))
    }
  })

  return true
}

export const registerAccelerometerListener = (
  api: ReturnType<typeof createSensorApi>,
  callback: (axes: SensorAxes) => void
) => {
  if (typeof api.onAccelerometerChange !== 'function') {
    return false
  }

  api.onAccelerometerChange((payload) => {
    const axes = toAxes(payload)

    if (axes) {
      callback(axes)
    }
  })

  return true
}

export const startCompassSensor = async (api: ReturnType<typeof createSensorApi>) => {
  if (typeof api.startCompass !== 'function') {
    return false
  }

  return await new Promise<boolean>((resolve) => {
    api.startCompass?.({
      success: () => resolve(true),
      fail: () => resolve(false)
    })
  })
}

export const startAccelerometerSensor = async (api: ReturnType<typeof createSensorApi>) => {
  if (typeof api.startAccelerometer !== 'function') {
    return false
  }

  const startWithOptions = (options?: { interval?: 'game' | 'ui' | 'normal' }) =>
    new Promise<boolean>((resolve) => {
      api.startAccelerometer?.({
        ...options,
        success: () => resolve(true),
        fail: () => resolve(false)
      })
    })

  if (await startWithOptions({ interval: 'normal' })) {
    return true
  }

  return await startWithOptions()
}

export const stopCompassSensor = (api: ReturnType<typeof createSensorApi>) => {
  api.offCompassChange?.()
  api.stopCompass?.()
}

export const stopAccelerometerSensor = (api: ReturnType<typeof createSensorApi>) => {
  api.offAccelerometerChange?.()
  api.stopAccelerometer?.()
}
