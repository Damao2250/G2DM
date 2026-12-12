import { dialog, toast } from '@/utils/feedback'
import { ref, onMounted } from 'vue'
import dayjs from '@/utils/dayjs'
import { readRaw, writeRaw, STORAGE_KEYS } from '@/utils/storage'
import { useTheme } from '@/utils/theme'

export const useCountdown = () => {
  const { themeClass } = useTheme()

  interface Event {
    title: string
    date: string
    daysUntil: number
    yearsPassed: number
    monthsPassed: number
    daysInMonth: number
    progressPercent: number
  }

  const events = ref<Event[]>([])

  const newEvent = ref({
    title: '',
    date: ''
  })

  const editingIndex = ref<number | null>(null)
  const editingEvent = ref({
    title: '',
    date: ''
  })

  const showLunar = ref(true)

  const STORAGE_KEY = STORAGE_KEYS.countdownEvents

  onMounted(() => {
    showLunar.value = readRaw<boolean>(STORAGE_KEYS.countdownShowLunar, true)
    loadEvents()
  })

  const toggleLunar = () => {
    showLunar.value = !showLunar.value
    writeRaw(STORAGE_KEYS.countdownShowLunar, showLunar.value)
  }

  /**
   * 从本地存储加载事件
   */
  const loadEvents = async () => {
    events.value = readRaw<Event[]>(STORAGE_KEY, [])
    updateAllEvents()
  }

  /**
   * 保存事件到本地存储
   */
  const saveEvents = async () => {
    const saved = writeRaw(STORAGE_KEY, events.value)

    if (!saved) {
      toast.show({
        title: '保存失败',
        icon: 'none'
      })
    }
  }

  /**
   * 计算日期差异
   */
  const calculateDays = (dateString: string) => {
    const targetDate = dayjs(dateString).startOf('day')
    const today = dayjs().startOf('day')
    return targetDate.diff(today, 'day')
  }

  /**
   * 计算年份差异
   */
  const calculateYears = (dateString: string) => {
    const targetDate = dayjs(dateString).startOf('day')
    const today = dayjs().startOf('day')

    const isFuture = targetDate.isAfter(today)
    const [start, end] = isFuture ? [today, targetDate] : [targetDate, today]

    return end.diff(start, 'year')
  }

  /**
   * 计算月份差异（不包括整年的月份）
   */
  const calculateMonths = (dateString: string) => {
    const targetDate = dayjs(dateString).startOf('day')
    const today = dayjs().startOf('day')

    const isFuture = targetDate.isAfter(today)
    const [start, end] = isFuture ? [today, targetDate] : [targetDate, today]

    // 计算总月数，然后减去整年的月数
    const totalMonths = end.diff(start, 'month')
    const years = end.diff(start, 'year')

    return totalMonths - years * 12
  }

  /**
   * 计算月内天数（不包括整月的天数）
   */
  const calculateDaysInMonth = (dateString: string) => {
    const targetDate = dayjs(dateString).startOf('day')
    const today = dayjs().startOf('day')

    const isFuture = targetDate.isAfter(today)
    const [start, end] = isFuture ? [today, targetDate] : [targetDate, today]

    // 计算扣除整年整月后的剩余天数
    const years = end.diff(start, 'year')
    const months = end.diff(start.add(years, 'year'), 'month')
    const daysInMonths = end.diff(start.add(years, 'year').add(months, 'month'), 'day')

    return daysInMonths
  }

  /**
   * 计算进度百分比
   */
  const calculateProgress = (dateString: string) => {
    const targetDate = dayjs(dateString).startOf('day')
    const today = dayjs().startOf('day')

    // 以“上一个纪念日”为起点，计算到“下一个纪念日”的进度
    let startDate = dayjs()
      .year(today.year())
      .month(targetDate.month())
      .date(targetDate.date())
      .startOf('day')

    if (today.isBefore(startDate)) {
      startDate = startDate.subtract(1, 'year')
    }

    const endDate = startDate.add(1, 'year')
    const totalDays = endDate.diff(startDate, 'day')
    const passedDays = today.diff(startDate, 'day')

    if (totalDays <= 0) {
      return 0
    }

    return Math.min(100, Math.max(0, (passedDays / totalDays) * 100))
  }

  /**
   * 更新所有事件的计算字段
   */
  const updateAllEvents = () => {
    events.value = events.value.map((event) => ({
      ...event,
      daysUntil: calculateDays(event.date),
      yearsPassed: calculateYears(event.date),
      monthsPassed: calculateMonths(event.date),
      daysInMonth: calculateDaysInMonth(event.date),
      progressPercent: calculateProgress(event.date)
    }))
  }

  /**
   * 日期选择器变化
   */
  const onDateChange = (event: Event) => {
    newEvent.value.date = (event as unknown as { detail: { value: string } }).detail.value
  }

  /**
   * 添加新事件
   */
  const addEvent = async () => {
    const title = newEvent.value.title.trim()

    if (!title) {
      toast.show({
        title: '请输入幸运日名称',
        icon: 'none'
      })
      return
    }

    if (title.length > 20) {
      toast.show({
        title: '名称最多20个字符',
        icon: 'none'
      })
      return
    }

    if (!newEvent.value.date) {
      toast.show({
        title: '请选择日期',
        icon: 'none'
      })
      return
    }

    const daysUntil = calculateDays(newEvent.value.date)

    events.value.push({
      title,
      date: newEvent.value.date,
      daysUntil,
      yearsPassed: calculateYears(newEvent.value.date),
      monthsPassed: calculateMonths(newEvent.value.date),
      daysInMonth: calculateDaysInMonth(newEvent.value.date),
      progressPercent: calculateProgress(newEvent.value.date)
    })

    // 按daysUntil排序：未来的从近到远，过去的从远到近
    events.value.sort((a, b) => {
      if (a.daysUntil >= 0 && b.daysUntil >= 0) {
        return a.daysUntil - b.daysUntil
      } else if (a.daysUntil < 0 && b.daysUntil < 0) {
        return b.daysUntil - a.daysUntil
      } else {
        return a.daysUntil >= 0 ? -1 : 1
      }
    })

    await saveEvents()

    toast.show({
      title: '已添加',
      duration: 1000
    })

    newEvent.value = { title: '', date: '' }
  }

  /**
   * 快捷添加
   */
  const addQuickEvent = (title: string) => {
    newEvent.value.title = title
    // 打开日期选择器
    toast.show({
      title: `已填入"${title}"，请选择日期`,
      icon: 'none'
    })
  }

  /**
   * 开始编辑事件
   */
  const startEdit = (index: number) => {
    editingIndex.value = index
    editingEvent.value = {
      title: events.value[index].title,
      date: events.value[index].date
    }
  }

  /**
   * 保存编辑
   */
  const saveEdit = async () => {
    if (!editingEvent.value.title.trim()) {
      toast.show({
        title: '请输入幸运日名称',
        icon: 'none'
      })
      return
    }

    if (editingEvent.value.title.length > 20) {
      toast.show({
        title: '名称最多20个字符',
        icon: 'none'
      })
      return
    }

    if (!editingEvent.value.date) {
      toast.show({
        title: '请选择日期',
        icon: 'none'
      })
      return
    }

    if (editingIndex.value !== null) {
      const index = editingIndex.value
      events.value[index].title = editingEvent.value.title.trim()
      events.value[index].date = editingEvent.value.date
      events.value[index].daysUntil = calculateDays(editingEvent.value.date)
      events.value[index].yearsPassed = calculateYears(editingEvent.value.date)
      events.value[index].monthsPassed = calculateMonths(editingEvent.value.date)
      events.value[index].daysInMonth = calculateDaysInMonth(editingEvent.value.date)
      events.value[index].progressPercent = calculateProgress(editingEvent.value.date)

      // 编辑后重新排序
      events.value.sort((a, b) => {
        if (a.daysUntil >= 0 && b.daysUntil >= 0) {
          return a.daysUntil - b.daysUntil
        } else if (a.daysUntil < 0 && b.daysUntil < 0) {
          return b.daysUntil - a.daysUntil
        } else {
          return a.daysUntil >= 0 ? -1 : 1
        }
      })

      await saveEvents()

      toast.show({
        title: '已保存',
        duration: 1000
      })

      editingIndex.value = null
      editingEvent.value = { title: '', date: '' }
    }
  }

  /**
   * 取消编辑
   */
  const cancelEdit = () => {
    editingIndex.value = null
    editingEvent.value = { title: '', date: '' }
  }

  /**
   * 删除事件
   */
  const deleteEvent = async (index: number) => {
    const confirmed = await dialog.confirm({
      title: '删除确认',
      content: `确定要删除"${events.value[index].title}"吗?`
    })

    if (!confirmed) {
      return
    }

    events.value.splice(index, 1)
    await saveEvents()
    toast.success('已删除', { duration: 1000 })
  }

  /**
   * 清空全部
   */
  const clearAll = async () => {
    const confirmed = await dialog.confirm({
      title: '清空确认',
      content: '确定要删除所有纪念日吗?',
      confirmText: '清空',
      confirmColor: '#ff3b30'
    })

    if (!confirmed) {
      return
    }

    events.value = []
    await saveEvents()
    toast.success('已清空', { duration: 1000 })
  }

  return {
    themeClass,
    events,
    newEvent,
    editingEvent,
    editingIndex,
    showLunar,
    toggleLunar,
    addEvent,
    addQuickEvent,
    saveEdit,
    cancelEdit,
    startEdit,
    deleteEvent,
    clearAll,
    onDateChange
  }
}
