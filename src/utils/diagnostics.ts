import { readJSON, writeJSON, STORAGE_KEYS } from './storage'

export interface DiagnosticError {
  message: string
  info?: string
  page: string
  createdAt: string
}

const MAX_ERRORS = 20

const getCurrentPage = () => {
  try {
    const pages = getCurrentPages()
    return pages[pages.length - 1]?.route || ''
  } catch {
    return ''
  }
}

export const recordError = (error: unknown, info?: string) => {
  const message = error instanceof Error ? error.message : String(error)
  const history = readJSON<DiagnosticError[]>(STORAGE_KEYS.errorLog, [])

  history.unshift({
    message,
    info,
    page: getCurrentPage(),
    createdAt: new Date().toISOString()
  })

  writeJSON(STORAGE_KEYS.errorLog, history.slice(0, MAX_ERRORS))
}

export const getErrorLog = () => readJSON<DiagnosticError[]>(STORAGE_KEYS.errorLog, [])

export const clearErrorLog = () => writeJSON(STORAGE_KEYS.errorLog, [])

export const formatErrorLog = () => {
  const errors = getErrorLog()

  if (errors.length === 0) {
    return '暂无错误记录'
  }

  return errors
    .map((error, index) => {
      const lines = [
        `${index + 1}. ${error.createdAt}`,
        `页面：${error.page || '未知'}`,
        `信息：${error.message}`
      ]

      if (error.info) {
        lines.push(`上下文：${error.info}`)
      }

      return lines.join('\n')
    })
    .join('\n\n')
}
