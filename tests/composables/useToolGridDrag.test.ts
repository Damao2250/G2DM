// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useToolGridDrag } from '../../src/components/useToolGridDrag'
import { registerFeedbackHost, unregisterFeedbackHost } from '../../src/utils/feedbackStore'

const items = [
  { title: 'A', url: '/a' },
  { title: 'B', url: '/b' },
  { title: 'C', url: '/c' }
]

const createQuery = () => {
  const query = {
    in: vi.fn(() => query),
    select: vi.fn(() => query),
    selectAll: vi.fn(() => query),
    boundingClientRect: vi.fn(() => query),
    exec: vi.fn((callback: (result: unknown[]) => void) => {
      callback([
        { left: 0, top: 0, width: 300, height: 400 },
        items.map((_, index) => ({ left: index * 100, top: 0, width: 100, height: 100 }))
      ])
    })
  }

  return query
}

interface MountOptions {
  sortable?: boolean
  scrollTo?: (top: number) => void
  getScrollTop?: () => number
}

const mountComposable = (onSelect = vi.fn(), onReorder = vi.fn(), options: MountOptions = {}) => {
  let result: ReturnType<typeof useToolGridDrag> | undefined

  const wrapper = mount({
    props: {
      sortable: { type: Boolean, default: options.sortable ?? true }
    },
    setup(props) {
      result = useToolGridDrag({
        items: () => items,
        sortable: () => props.sortable,
        getScrollTop: options.getScrollTop,
        scrollTo: options.scrollTo,
        onSelect,
        onReorder
      })
      return () => null
    }
  })

  if (!result) {
    throw new Error('composable did not initialize')
  }

  return { result, wrapper, onSelect, onReorder }
}

const touch = (type: string, x: number, y: number, extra: Record<string, unknown> = {}) =>
  ({
    type,
    touches: [{ clientX: x, clientY: y }],
    ...extra
  }) as unknown as Event

beforeEach(() => {
  registerFeedbackHost()
  vi.useFakeTimers()
  vi.stubGlobal('uni', {
    createSelectorQuery: () => createQuery(),
    getSystemInfoSync: () => ({ windowHeight: 800 }),
    vibrateShort: vi.fn()
  })
})

afterEach(() => {
  unregisterFeedbackHost()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('useToolGridDrag', () => {
  it('syncs items and resolves stable keys', () => {
    const { result, wrapper } = mountComposable()

    expect(result.displayItems.value).toHaveLength(3)
    expect(result.getItemKey(items[0])).toBe('/a')

    wrapper.unmount()
  })

  it('emits select for enabled items', () => {
    const { result, wrapper, onSelect } = mountComposable()

    result.handleSelect(items[0])

    expect(onSelect).toHaveBeenCalledWith(items[0])

    wrapper.unmount()
  })

  it('starts dragging after a long press', () => {
    const { result, wrapper } = mountComposable()

    result.handlePressStart(touch('touchstart', 10, 10), 0)
    vi.advanceTimersByTime(320)

    expect(result.isDragging.value).toBe(true)
    expect(result.draggingKey.value).toBe('/a')

    result.handlePressEnd({ type: 'touchend' } as unknown as Event)
    expect(result.isDragging.value).toBe(false)

    wrapper.unmount()
  })

  it('does not start dragging when sortable is false', () => {
    const { result, wrapper } = mountComposable(vi.fn(), vi.fn(), { sortable: false })

    result.handlePressStart(touch('touchstart', 10, 10), 0)
    vi.advanceTimersByTime(320)

    expect(result.isDragging.value).toBe(false)

    wrapper.unmount()
  })

  it('prevents default on touchmove when the event supports it', () => {
    const { result, wrapper } = mountComposable()

    result.handlePressStart(touch('touchstart', 10, 10), 0)
    vi.advanceTimersByTime(320)

    const preventDefault = vi.fn()
    result.handlePressMove(touch('touchmove', 10, 40, { preventDefault }))

    expect(preventDefault).toHaveBeenCalled()

    wrapper.unmount()
  })

  it('does not auto scroll when the finger stays still', () => {
    const scrollTo = vi.fn()
    const { result, wrapper } = mountComposable(vi.fn(), vi.fn(), { scrollTo })

    result.handlePressStart(touch('touchstart', 10, 10), 0)
    vi.advanceTimersByTime(320)
    vi.advanceTimersByTime(1000)

    expect(scrollTo).not.toHaveBeenCalled()

    wrapper.unmount()
  })

  it('auto scrolls through the provided scrollTo when dragging near the edge', () => {
    const scrollTo = vi.fn()
    const { result, wrapper } = mountComposable(vi.fn(), vi.fn(), { scrollTo })

    result.handlePressStart(touch('touchstart', 10, 10), 0)
    vi.advanceTimersByTime(320)

    result.handlePressMove(touch('touchmove', 10, 790))
    vi.advanceTimersByTime(100)

    expect(scrollTo).toHaveBeenCalled()
    expect(scrollTo.mock.calls[0][0]).toBeGreaterThan(0)

    result.handlePressEnd({ type: 'touchend' } as unknown as Event)
    wrapper.unmount()
  })

  it('stops auto scrolling when the finger leaves the edge', () => {
    const scrollTo = vi.fn()
    const { result, wrapper } = mountComposable(vi.fn(), vi.fn(), { scrollTo })

    result.handlePressStart(touch('touchstart', 10, 10), 0)
    vi.advanceTimersByTime(320)

    result.handlePressMove(touch('touchmove', 10, 790))
    vi.advanceTimersByTime(100)
    const callsAtEdge = scrollTo.mock.calls.length

    result.handlePressMove(touch('touchmove', 10, 400))
    vi.advanceTimersByTime(200)

    expect(scrollTo.mock.calls.length).toBe(callsAtEdge)

    result.handlePressEnd({ type: 'touchend' } as unknown as Event)
    wrapper.unmount()
  })
})
