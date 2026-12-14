import { getCurrentInstance, onMounted, onUnmounted, ref, watch } from 'vue'
import { haptic } from '@/utils/feedback'

export interface ToolGridItem {
  title: string
  url?: string
  icon?: string
  description?: string
  id?: string
  key?: string
  disabled?: boolean
}

export interface UseToolGridDragOptions {
  items: () => ToolGridItem[]
  sortable: () => boolean
  getScrollTop?: () => number
  /** 自定义滚动容器（如 scroll-view），不传则回退到页面滚动 */
  scrollTo?: (top: number) => void
  onSelect?: (item: ToolGridItem) => void
  onReorder?: (items: ToolGridItem[]) => void
  onReorderEnd?: (items: ToolGridItem[]) => void
  onDragStart?: () => void
  onDragEnd?: () => void
}

interface Point {
  x: number
  y: number
}

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

interface NodeRect {
  left?: number
  top?: number
  width?: number
  height?: number
}

interface PressEvent {
  type?: string
  touches?: Array<{ clientX: number; clientY: number }>
  changedTouches?: Array<{ clientX: number; clientY: number }>
  clientX?: number
  clientY?: number
  cancelable?: boolean
  preventDefault?: () => void
}

export const useToolGridDrag = (options: UseToolGridDragOptions) => {
  const LONG_PRESS_MS = 320
  const MOVE_CANCEL_PX = 8
  const AUTO_SCROLL_EDGE = 64
  const AUTO_SCROLL_MAX_SPEED = 10
  const AUTO_SCROLL_MIN_SPEED = 2
  const AUTO_SCROLL_MIN_MOVE = 12
  const AUTO_SCROLL_INTERVAL = 16
  const AUTO_SCROLL_STALL_TICKS = 8
  const SCROLL_SYNC_TOLERANCE = 8

  const instance = getCurrentInstance()
  const displayItems = ref<ToolGridItem[]>([])
  const draggingKey = ref<string | null>(null)
  const draggingIndex = ref<number | null>(null)
  const dragOffset = ref<Point>({ x: 0, y: 0 })
  const dragStart = ref<Point>({ x: 0, y: 0 })
  const dragStartScrollTop = ref(0)
  const dragScrollTop = ref(0)
  const lastDragPoint = ref<Point | null>(null)
  const dragRect = ref<Rect>({ left: 0, top: 0, width: 0, height: 0 })
  const gridRect = ref<Rect>({ left: 0, top: 0, width: 0, height: 0 })
  const cardSize = ref({ width: 0, height: 0, gap: 0 })
  const isDragging = ref(false)
  const dragMoved = ref(false)
  const dragOrderChanged = ref(false)
  const suppressClick = ref(false)

  let pressTimer: ReturnType<typeof setTimeout> | null = null
  let pressIndex = -1
  let pressStart: Point = { x: 0, y: 0 }
  let isTouchActive = false
  let touchClearTimer: ReturnType<typeof setTimeout> | null = null
  let suppressClickTimer: ReturnType<typeof setTimeout> | null = null
  let autoScrollTimer: ReturnType<typeof setInterval> | null = null
  let autoScrollDirection = 0
  let autoScrollSpeed = 0
  let lastObservedScroll: number | null = null
  let stalledScrollTicks = 0

  watch(
    () => options.items(),
    (items) => {
      displayItems.value = items
    },
    { immediate: true }
  )

  const getItemKey = (item: ToolGridItem) => item.url ?? item.id ?? item.key ?? item.title

  const getPoint = (event: Event): Point | null => {
    const pressEvent = event as unknown as PressEvent
    const touch = pressEvent.touches?.[0] ?? pressEvent.changedTouches?.[0]

    if (touch && typeof touch.clientX === 'number' && typeof touch.clientY === 'number') {
      return { x: touch.clientX, y: touch.clientY }
    }

    if (typeof pressEvent.clientX === 'number' && typeof pressEvent.clientY === 'number') {
      return { x: pressEvent.clientX, y: pressEvent.clientY }
    }

    return null
  }

  const clearPressTimer = () => {
    if (pressTimer) {
      clearTimeout(pressTimer)
      pressTimer = null
    }
  }

  const measureGrid = (index: number) => {
    const query = uni.createSelectorQuery()

    if (instance?.proxy) {
      query.in(instance.proxy)
    }

    query.select('.tools-grid').boundingClientRect()
    query.selectAll('.tool-item').boundingClientRect()
    query.exec((res) => {
      const grid = res[0] as NodeRect | null
      const cards = res[1] as NodeRect[] | null

      if (!grid || !cards || cards.length === 0) {
        return
      }

      // 测量与滚动基准保持同一时刻，避免 scroll-y 切换等重排导致位置偏移
      const measuredScrollTop = options.getScrollTop?.()

      if (typeof measuredScrollTop === 'number') {
        dragStartScrollTop.value = measuredScrollTop
        dragScrollTop.value = measuredScrollTop
      }

      gridRect.value = {
        left: grid.left ?? 0,
        top: grid.top ?? 0,
        width: grid.width ?? 0,
        height: grid.height ?? 0
      }

      const first = cards[0]
      const second = cards[1]
      const width = first.width ?? 0
      const height = first.height ?? 0
      const gap = second ? (second.left ?? 0) - (first.left ?? 0) - width : 0

      cardSize.value = { width, height, gap }

      const dragged = cards[index] ?? first
      dragRect.value = {
        left: dragged.left ?? 0,
        top: dragged.top ?? 0,
        width: dragged.width ?? width,
        height: dragged.height ?? height
      }
    })
  }

  const beginDrag = (index: number, point: Point) => {
    const item = displayItems.value[index]

    if (!item) {
      return
    }

    clearPressTimer()
    draggingKey.value = getItemKey(item)
    draggingIndex.value = index
    dragStart.value = point
    dragStartScrollTop.value = options.getScrollTop?.() ?? 0
    dragScrollTop.value = dragStartScrollTop.value
    lastDragPoint.value = point
    stopAutoScroll()
    dragOffset.value = { x: 0, y: 0 }
    dragMoved.value = false
    dragOrderChanged.value = false
    isDragging.value = true
    suppressClick.value = true

    measureGrid(index)
    options.onDragStart?.()

    haptic.light()
  }

  const handlePressStart = (event: Event, index: number) => {
    if (!options.sortable()) {
      return
    }

    const item = displayItems.value[index]

    if (!item || item.disabled) {
      return
    }

    const point = getPoint(event)

    if (!point) {
      return
    }

    if (event.type === 'touchstart') {
      isTouchActive = true

      if (touchClearTimer) {
        clearTimeout(touchClearTimer)
        touchClearTimer = null
      }
    } else if (isTouchActive) {
      return
    }

    clearPressTimer()
    pressIndex = index
    pressStart = point
    pressTimer = setTimeout(() => {
      beginDrag(pressIndex, pressStart)
    }, LONG_PRESS_MS)
  }

  const moveItem = (from: number, to: number) => {
    if (from === to) {
      return
    }

    const next = [...displayItems.value]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    displayItems.value = next
    draggingIndex.value = to
    dragOrderChanged.value = true
    options.onReorder?.(next)
  }

  const updateHoverIndex = (point: Point) => {
    const { width, height, gap } = cardSize.value

    if (!width || !height || !gridRect.value.width) {
      return
    }

    const colWidth = width + gap
    const rowHeight = height + gap
    const currentScrollTop = dragScrollTop.value
    const currentGridTop = gridRect.value.top - (currentScrollTop - dragStartScrollTop.value)
    const col = Math.floor((point.x - gridRect.value.left) / colWidth)
    const row = Math.floor((point.y - currentGridTop) / rowHeight)
    const cols = 2
    const rows = Math.ceil(displayItems.value.length / cols)
    const clampedCol = Math.max(0, Math.min(cols - 1, col))
    const clampedRow = Math.max(0, Math.min(rows - 1, row))
    const targetIndex = Math.max(
      0,
      Math.min(displayItems.value.length - 1, clampedRow * cols + clampedCol)
    )

    if (draggingIndex.value === null || targetIndex === draggingIndex.value) {
      return
    }

    moveItem(draggingIndex.value, targetIndex)
  }

  const handlePressMove = (event: Event) => {
    if (event.type === 'mousemove' && isTouchActive) {
      return
    }

    const point = getPoint(event)

    if (!point) {
      return
    }

    if (!isDragging.value) {
      if (
        pressTimer &&
        (Math.abs(point.x - pressStart.x) > MOVE_CANCEL_PX ||
          Math.abs(point.y - pressStart.y) > MOVE_CANCEL_PX)
      ) {
        clearPressTimer()
      }

      return
    }

    syncScrollTop()

    // uni-app H5 包装后的事件没有 cancelable 字段，但 preventDefault 可用；
    // 小程序端没有 preventDefault，滚动锁定由 scroll-view 的 scroll-y 控制
    if (typeof event.preventDefault === 'function') {
      event.preventDefault()
    }

    dragOffset.value = {
      x: point.x - dragStart.value.x,
      y: point.y - dragStart.value.y
    }
    dragMoved.value = true

    updateHoverIndex(point)
    updateAutoScroll(point)
  }

  const getViewportHeight = () => {
    try {
      return uni.getSystemInfoSync().windowHeight
    } catch {
      return 0
    }
  }

  const stopAutoScroll = () => {
    if (autoScrollTimer) {
      clearInterval(autoScrollTimer)
      autoScrollTimer = null
    }

    autoScrollDirection = 0
    autoScrollSpeed = 0
    lastObservedScroll = null
    stalledScrollTicks = 0
  }

  /**
   * 自动滚动是否没有真正生效（例如 scroll-y 关闭时 scroll-top 被忽略，或已到滚动边界）。
   * 连续多帧位置不变时停止自动滚动，并把虚拟滚动位置校正回真实位置。
   */
  const isScrollStalled = () => {
    if (typeof options.getScrollTop !== 'function') {
      return false
    }

    const actual = options.getScrollTop()

    if (lastObservedScroll !== null && Math.abs(actual - lastObservedScroll) < 1) {
      stalledScrollTicks += 1
    } else {
      stalledScrollTicks = 0
    }

    lastObservedScroll = actual

    if (stalledScrollTicks < AUTO_SCROLL_STALL_TICKS) {
      return false
    }

    dragScrollTop.value = actual
    stopAutoScroll()
    return true
  }

  const scrollPageBy = (delta: number) => {
    const current = dragScrollTop.value
    const next = Math.max(0, current + delta)

    if (next === current) {
      return false
    }

    dragScrollTop.value = next

    if (options.scrollTo) {
      options.scrollTo(next)
      return true
    }

    // #ifdef H5
    if (typeof window !== 'undefined') {
      window.scrollTo(0, next)
    }
    // #endif

    // #ifndef H5
    uni.pageScrollTo({
      scrollTop: next,
      duration: 0
    })
    // #endif

    return true
  }

  /**
   * 页面若被原生滚动（部分平台无法完全锁住），把实际滚动位置同步回来，
   * 保证悬浮索引计算始终基于真实位置。
   */
  const syncScrollTop = () => {
    if (autoScrollTimer) {
      return
    }

    const actual = options.getScrollTop?.()

    if (
      typeof actual === 'number' &&
      Math.abs(actual - dragScrollTop.value) > SCROLL_SYNC_TOLERANCE
    ) {
      dragScrollTop.value = actual
    }
  }

  const updateAutoScroll = (point: Point) => {
    lastDragPoint.value = point

    // 手指几乎没动时不要自动滚动，避免长按后页面立刻跟着滚
    const movedDistance = Math.hypot(point.x - dragStart.value.x, point.y - dragStart.value.y)

    if (movedDistance < AUTO_SCROLL_MIN_MOVE) {
      stopAutoScroll()
      return
    }

    const viewportHeight = getViewportHeight()

    if (!viewportHeight) {
      return
    }

    let direction = 0
    let distance = 0

    if (point.y < AUTO_SCROLL_EDGE) {
      direction = -1
      distance = AUTO_SCROLL_EDGE - point.y
    } else if (point.y > viewportHeight - AUTO_SCROLL_EDGE) {
      direction = 1
      distance = point.y - (viewportHeight - AUTO_SCROLL_EDGE)
    }

    if (direction === 0) {
      stopAutoScroll()
      return
    }

    autoScrollDirection = direction
    autoScrollSpeed = Math.max(
      AUTO_SCROLL_MIN_SPEED,
      Math.min(AUTO_SCROLL_MAX_SPEED, Math.round(distance / 6))
    )

    if (autoScrollTimer) {
      return
    }

    autoScrollTimer = setInterval(() => {
      if (!isDragging.value || autoScrollDirection === 0) {
        stopAutoScroll()
        return
      }

      if (isScrollStalled()) {
        return
      }

      const moved = scrollPageBy(autoScrollDirection * autoScrollSpeed)

      if (!moved) {
        stopAutoScroll()
        return
      }

      if (lastDragPoint.value) {
        updateHoverIndex(lastDragPoint.value)
      }
    }, AUTO_SCROLL_INTERVAL)
  }

  const handlePressEnd = (event?: Event) => {
    if (event?.type === 'mouseup' && isTouchActive) {
      return
    }

    clearPressTimer()

    if (event?.type === 'touchend' || event?.type === 'touchcancel') {
      if (touchClearTimer) {
        clearTimeout(touchClearTimer)
      }

      touchClearTimer = setTimeout(() => {
        isTouchActive = false
        touchClearTimer = null
      }, 400)
    }

    if (!isDragging.value) {
      return
    }

    const finalItems = displayItems.value
    stopAutoScroll()
    lastDragPoint.value = null
    isDragging.value = false
    draggingKey.value = null
    draggingIndex.value = null
    dragOffset.value = { x: 0, y: 0 }
    options.onDragEnd?.()

    if (dragMoved.value && dragOrderChanged.value) {
      options.onReorderEnd?.(finalItems)
    }

    if (suppressClickTimer) {
      clearTimeout(suppressClickTimer)
    }

    suppressClickTimer = setTimeout(() => {
      suppressClick.value = false
      suppressClickTimer = null
    }, 300)
  }

  const getItemStyle = (item: ToolGridItem) => {
    if (!isDragging.value || draggingKey.value !== getItemKey(item)) {
      return {}
    }

    return {
      position: 'fixed' as const,
      left: `${dragRect.value.left}px`,
      top: `${dragRect.value.top}px`,
      width: `${dragRect.value.width}px`,
      height: `${dragRect.value.height}px`,
      boxSizing: 'border-box' as const,
      transform: `translate(${dragOffset.value.x}px, ${dragOffset.value.y}px) scale(1.04)`,
      zIndex: 999,
      pointerEvents: 'none' as const,
      transition: 'none'
    }
  }

  const handleSelect = (item: ToolGridItem) => {
    if (suppressClick.value) {
      suppressClick.value = false
      return
    }

    if (item.disabled) {
      return
    }

    options.onSelect?.(item)
  }

  const onDocumentMouseMove = (event: Event) => {
    handlePressMove(event)
  }

  const onDocumentMouseUp = (event: Event) => {
    handlePressEnd(event)
  }

  onMounted(() => {
    // #ifdef H5
    document.addEventListener('mousemove', onDocumentMouseMove)
    document.addEventListener('mouseup', onDocumentMouseUp)
    // #endif
  })

  onUnmounted(() => {
    // #ifdef H5
    document.removeEventListener('mousemove', onDocumentMouseMove)
    document.removeEventListener('mouseup', onDocumentMouseUp)
    // #endif

    clearPressTimer()
    stopAutoScroll()

    if (touchClearTimer) {
      clearTimeout(touchClearTimer)
    }

    if (suppressClickTimer) {
      clearTimeout(suppressClickTimer)
    }
  })

  return {
    displayItems,
    isDragging,
    draggingKey,
    getItemKey,
    getItemStyle,
    handleSelect,
    handlePressStart,
    handlePressMove,
    handlePressEnd
  }
}
