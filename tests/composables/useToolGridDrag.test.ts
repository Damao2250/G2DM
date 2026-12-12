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

const mountComposable = (onSelect = vi.fn(), onReorder = vi.fn(), sortable = true) => {
  let result: ReturnType<typeof useToolGridDrag> | undefined

  const wrapper = mount({
    props: {
      sortable: { type: Boolean, default: sortable }
    },
    setup(props) {
      result = useToolGridDrag({
        items: () => items,
        sortable: () => props.sortable,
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

beforeEach(() => {
  registerFeedbackHost()
  vi.useFakeTimers()
  vi.stubGlobal('uni', {
    createSelectorQuery: () => createQuery(),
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

    result.handlePressStart(
      { type: 'touchstart', touches: [{ clientX: 10, clientY: 10 }] } as unknown as Event,
      0
    )
    vi.advanceTimersByTime(320)

    expect(result.isDragging.value).toBe(true)
    expect(result.draggingKey.value).toBe('/a')

    result.handlePressEnd({ type: 'touchend' } as unknown as Event)
    expect(result.isDragging.value).toBe(false)

    wrapper.unmount()
  })

  it('does not start dragging when sortable is false', () => {
    const { result, wrapper } = mountComposable(vi.fn(), vi.fn(), false)

    result.handlePressStart(
      { type: 'touchstart', touches: [{ clientX: 10, clientY: 10 }] } as unknown as Event,
      0
    )
    vi.advanceTimersByTime(320)

    expect(result.isDragging.value).toBe(false)

    wrapper.unmount()
  })
})
