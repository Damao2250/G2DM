import { dialog, toast } from '@/utils/feedback'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import dayjs, { type Dayjs } from '@/utils/dayjs'
import { readRaw, writeRaw, STORAGE_KEYS } from '@/utils/storage'
import { useTheme } from '@/utils/theme'

export const useTimeNow = () => {
  const { themeClass } = useTheme()

  // 时间相关的 ref
  const currentTime = ref<Dayjs>(dayjs())
  const worldTime = ref<Dayjs>(dayjs())
  let timer: number | null = null
  let worldTimer: number | null = null

  // UI 状态
  const currentFormat = ref<'full' | 'short' | '12h'>('full')
  const showCopyHint = ref(false)
  const records = ref<string[]>([])

  // 格式选项
  const formatOptions = [
    { label: '完整格式', value: 'full' as const },
    { label: '简洁格式', value: 'short' as const },
    { label: '12小时制', value: '12h' as const }
  ]

  // 生命周期
  onMounted(() => {
    updateTime()
    records.value = readRaw<string[]>(STORAGE_KEYS.timeRecords, [])

    // 主时间每 100ms 更新一次，兼顾毫秒显示与性能
    timer = setInterval(() => {
      updateTime()
    }, 100) as unknown as number

    // 世界时间只需要秒级精度，单独用 1s 定时器，避免每次毫秒刷新都重算 10 个城市
    worldTimer = setInterval(() => {
      worldTime.value = dayjs()
    }, 1000) as unknown as number
  })

  onBeforeUnmount(() => {
    if (timer) {
      clearInterval(timer)
    }

    if (worldTimer) {
      clearInterval(worldTimer)
    }
  })

  // 时间更新函数
  const updateTime = () => {
    currentTime.value = dayjs()
  }

  // 通用时间分量提取和格式化
  const getTimeParts = (time: Dayjs) => {
    return {
      year: time.year(),
      month: time.format('MM'),
      day: time.format('DD'),
      hours: time.format('HH'),
      minutes: time.format('mm'),
      seconds: time.format('ss'),
      milliseconds: time.format('SSS')
    }
  }

  // 完整格式：YYYY-MM-DD HH:MM:SS.mmm
  const formatFull = (time: Dayjs): string => {
    const { year, month, day, hours, minutes, seconds, milliseconds } = getTimeParts(time)
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`
  }

  // 简洁格式：YYYY-MM-DD HH:MM:SS
  const formatShort = (time: Dayjs): string => {
    const { year, month, day, hours, minutes, seconds } = getTimeParts(time)
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  }

  // 12小时制：MM-DD HH:MM:SS AM/PM
  const format12Hour = (time: Dayjs): string => {
    return time.format('MM-DD hh:mm:ss A')
  }

  // 格式化主显示时间
  const formatMainTime = (): string => {
    const time = currentTime.value

    switch (currentFormat.value) {
      case 'short':
        return formatShort(time)
      case '12h':
        return format12Hour(time)
      default:
        return formatFull(time)
    }
  }

  // 星期数组缓存
  const DAYS_OF_WEEK = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

  // 计算属性
  const dayOfWeek = computed(() => {
    return DAYS_OF_WEEK[currentTime.value.day()]
  })

  const dayOfYear = computed(() => {
    return currentTime.value.diff(currentTime.value.startOf('year'), 'day') + 1
  })

  const timestamp = computed(() => {
    return currentTime.value.valueOf().toString()
  })

  const timezone = computed(() => {
    const offset = currentTime.value.utcOffset()
    const hours = Math.floor(Math.abs(offset) / 60)
    const minutes = Math.abs(offset) % 60
    const sign = offset >= 0 ? '+' : '-'
    return `UTC${sign}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  })

  const currentYear = computed(() => {
    return currentTime.value.format('YYYY')
  })

  const currentMonth = computed(() => {
    const month = currentTime.value.month() + 1
    return `${month}月`
  })

  const season = computed(() => {
    const month = currentTime.value.month() + 1
    if (month >= 3 && month <= 5) return '春季'
    if (month >= 6 && month <= 8) return '夏季'
    if (month >= 9 && month <= 11) return '秋季'
    return '冬季'
  })

  const weekNumber = computed(() => {
    return currentTime.value.week()
  })

  // 完整格式分行显示
  const formattedDate = computed(() => {
    return currentTime.value.format('YYYY-MM-DD')
  })

  const formattedTime = computed(() => {
    return currentTime.value.format('HH:mm:ss.SSS')
  })

  // 复制函数
  const copyMainTime = () => {
    copyToClipboard(formatMainTime())
  }

  const copyTimestamp = () => {
    copyToClipboard(timestamp.value)
  }

  const copyTime = (type: 'full' | 'date' | 'time' | 'timestamp') => {
    const time = currentTime.value
    let text = ''

    switch (type) {
      case 'full':
        text = formatFull(time)
        break
      case 'date': {
        const { year, month, day } = getTimeParts(time)
        text = `${year}-${month}-${day}`
        break
      }
      case 'time': {
        const { hours, minutes, seconds } = getTimeParts(time)
        text = `${hours}:${minutes}:${seconds}`
        break
      }
      case 'timestamp':
        text = timestamp.value
        break
    }

    copyToClipboard(text)
  }

  const copyToClipboard = (text: string) => {
    uni.setClipboardData({
      data: text,
      success: () => {
        showCopyHint.value = true
        toast.success('已复制', { duration: 1000 })
        setTimeout(() => {
          showCopyHint.value = false
        }, 2000)
      },
      fail: () => {
        toast.show({
          title: '复制失败',
          icon: 'error',
          duration: 1000
        })
      }
    })
  }

  // 记录相关函数
  const addRecord = () => {
    const fullTime = formatFull(currentTime.value)
    records.value.unshift(fullTime)
    writeRaw(STORAGE_KEYS.timeRecords, records.value)
    toast.show({
      title: '已记录',
      duration: 800
    })
  }

  const removeRecord = (index: number) => {
    records.value.splice(index, 1)
    writeRaw(STORAGE_KEYS.timeRecords, records.value)
  }

  const clearRecords = async () => {
    const confirmed = await dialog.confirm({
      title: '确认清空',
      content: '确定要清空所有记录吗？'
    })

    if (!confirmed) {
      return
    }

    records.value = []
    writeRaw(STORAGE_KEYS.timeRecords, records.value)
    toast.success('已清空', { duration: 800 })
  }

  const copyRecord = (record: string) => {
    copyToClipboard(record)
  }

  // 世界时间数据
  const worldCities = [
    { name: '北京', offset: 8 },
    { name: '东京', offset: 9 },
    { name: '悉尼', offset: 11 },
    { name: '迪拜', offset: 4 },
    { name: '莫斯科', offset: 3 },
    { name: '巴黎', offset: 1 },
    { name: '伦敦', offset: 0 },
    { name: '纽约', offset: -4 },
    { name: '洛杉矶', offset: -7 },
    { name: '旧金山', offset: -7 }
  ]

  const worldCitiesInfo = computed(() => {
    const time = worldTime.value
    const localOffset = time.utcOffset() / 60

    return worldCities.map((city) => {
      const cityTime = time.utc().utcOffset(city.offset * 60)
      const hours = cityTime.hour()
      const minutes = cityTime.minute()
      const seconds = cityTime.second()
      const milliseconds = cityTime.millisecond()

      // Day or Night (6:00 - 18:00 is Day)
      const isDay = hours >= 6 && hours < 18

      // Offset diff
      const diffHours = city.offset - localOffset
      let diffText = ''
      if (diffHours === 0) {
        diffText = '时间相同'
      } else if (diffHours > 0) {
        diffText = `比本地快 ${Math.round(diffHours)} 小时`
      } else {
        diffText = `比本地慢 ${Math.round(Math.abs(diffHours))} 小时`
      }

      // Analog clock degrees
      const secondFull = seconds + milliseconds / 1000
      const secondDeg = secondFull * 6
      const minuteDeg = minutes * 6 + secondFull * 0.1
      const hourDeg = (hours % 12) * 30 + minutes * 0.5

      return {
        ...city,
        isDay,
        timeStr: cityTime.format('HH:mm'),
        diffText,
        secondDeg,
        minuteDeg,
        hourDeg
      }
    })
  })

  return {
    themeClass,
    currentFormat,
    formattedDate,
    formattedTime,
    formatMainTime,
    dayOfWeek,
    dayOfYear,
    showCopyHint,
    addRecord,
    formatOptions,
    copyMainTime,
    copyTimestamp,
    timestamp,
    timezone,
    currentYear,
    season,
    currentMonth,
    weekNumber,
    copyTime,
    records,
    clearRecords,
    copyRecord,
    removeRecord,
    worldCitiesInfo
  }
}
