import { afterEach, describe, expect, it, vi } from 'vitest'
import { installErrorHandler } from '../src/utils/errorHandler'
import { feedbackState, hideToastState } from '../src/utils/feedbackStore'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  hideToastState()
})

describe('errorHandler', () => {
  it('installs a Vue error handler that logs and shows a toast', () => {
    const vibrateShort = vi.fn()
    const getStorageSync = vi.fn()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.stubGlobal('uni', { vibrateShort, getStorageSync })

    const app: {
      config: { errorHandler?: (error: unknown, instance: unknown, info: string) => void }
    } = { config: {} }

    installErrorHandler(app)

    expect(typeof app.config.errorHandler).toBe('function')

    app.config.errorHandler?.(new Error('boom'), null, 'render')

    expect(errorSpy).toHaveBeenCalled()
    expect(feedbackState.toast).toMatchObject({
      visible: true,
      type: 'error',
      title: '出了点问题，请稍后重试'
    })
  })
})
