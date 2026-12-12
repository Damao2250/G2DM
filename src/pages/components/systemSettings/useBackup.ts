import { dialog, toast } from '@/utils/feedback'
import { computed, ref, type Ref } from 'vue'
import { STORAGE_KEYS } from '@/utils/storage'
import {
  BACKUP_END_MARKER,
  BACKUP_START_MARKER,
  buildBackupText,
  parseBackupText,
  type BackupPayload
} from '@/utils/backup'

export const useBackup = (options: {
  appVersion: Ref<string>
  onRestored?: () => void
  onRestart?: () => void
}) => {
  const { appVersion, onRestored, onRestart } = options

  interface WechatFileSystemManager {
    writeFile: (options: {
      filePath: string
      data: string
      encoding: string
      success: () => void
      fail: (err: unknown) => void
    }) => void
    readFile: (options: {
      filePath: string
      encoding: string
      success: (res: { data?: string }) => void
      fail: (err: unknown) => void
    }) => void
  }

  interface WechatTempFile {
    path?: string
    tempFilePath?: string
  }

  interface WechatApi {
    env?: { USER_DATA_PATH?: string }
    getFileSystemManager?: () => WechatFileSystemManager
    getSystemInfoSync?: () => { platform?: string }
    shareFileMessage?: (options: {
      filePath: string
      fileName: string
      success: () => void
      fail: (err: { errMsg?: string }) => void
    }) => void
    chooseMessageFile?: (options: {
      count: number
      type: string
      extension: string[]
      success: (res: { tempFiles?: WechatTempFile[] }) => void
      fail: (err: unknown) => void
    }) => void
  }

  const getWechatApi = (): WechatApi | undefined => (globalThis as unknown as { wx?: WechatApi }).wx

  const lastBackupTime = ref('从未备份')
  const backupReminderDays = ref(30)
  const lastBackupFilePath = ref('')
  const lastBackupFileName = ref('')
  const BACKUP_LAST_EXPORT_AT_KEY = STORAGE_KEYS.backupLastExportAt
  const BACKUP_LAST_REMINDER_AT_KEY = STORAGE_KEYS.backupLastReminderAt
  const BACKUP_REMINDER_DAYS_KEY = STORAGE_KEYS.backupReminderDays

  const canShareLastBackupFile = computed(() => !!lastBackupFilePath.value)

  const formatDateTime = (value: string | number) => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
      return '未知时间'
    }

    const yyyy = date.getFullYear()
    const mm = `${date.getMonth() + 1}`.padStart(2, '0')
    const dd = `${date.getDate()}`.padStart(2, '0')
    const hh = `${date.getHours()}`.padStart(2, '0')
    const mi = `${date.getMinutes()}`.padStart(2, '0')
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}`
  }

  const getAllStorageData = async () => {
    const info = await uni.getStorageInfo()
    const data: Record<string, unknown> = {}

    if (!info.keys || info.keys.length === 0) {
      return data
    }

    for (const key of info.keys) {
      try {
        const res = await uni.getStorage({ key })
        data[key] = res.data
      } catch {
        // 跳过读取失败的缓存项，避免中断整包导出
      }
    }

    return data
  }

  const loadBackupStatus = () => {
    const lastExportAt = uni.getStorageSync(BACKUP_LAST_EXPORT_AT_KEY) as string
    const reminderDays = Number(uni.getStorageSync(BACKUP_REMINDER_DAYS_KEY) || 30)

    backupReminderDays.value = Number.isFinite(reminderDays) && reminderDays > 0 ? reminderDays : 30
    lastBackupTime.value = lastExportAt ? formatDateTime(lastExportAt) : '从未备份'
  }

  const saveBackupExportTime = () => {
    const now = new Date().toISOString()
    uni.setStorageSync(BACKUP_LAST_EXPORT_AT_KEY, now)
    lastBackupTime.value = formatDateTime(now)
  }

  const afterExportReminder = () => {
    void dialog.alert({
      title: '备份导出成功',
      content: '建议马上把备份内容发到微信文件传输助手，避免误删或换机后丢失。',
      confirmText: '知道了'
    })
  }

  const afterClipboardExportReminder = () => {
    void dialog.alert({
      title: '剪切板导出成功',
      content: '备份内容已复制到剪切板，请尽快粘贴并保存到你常用的安全位置。',
      confirmText: '知道了'
    })
  }

  const exportToClipboard = async () => {
    try {
      const storage = await getAllStorageData()
      const payload: BackupPayload = {
        schemaVersion: 1,
        appVersion: appVersion.value,
        createdAt: new Date().toISOString(),
        storage
      }
      await uni.setClipboardData({
        data: buildBackupText(payload)
      })
      saveBackupExportTime()
      afterClipboardExportReminder()
    } catch {
      toast.show({
        title: '导出失败，请稍后再试',
        icon: 'none'
      })
    }
  }

  const exportToFile = async () => {
    try {
      const storage = await getAllStorageData()
      const payload: BackupPayload = {
        schemaVersion: 1,
        appVersion: appVersion.value,
        createdAt: new Date().toISOString(),
        storage
      }
      const backupText = buildBackupText(payload)
      const timestamp = Date.now()
      const fileName = `dm_toolbox_backup_${timestamp}.txt`

      let exported = false
      let hasShownExportGuide = false

      // #ifdef MP-WEIXIN
      const wxApi = getWechatApi()
      if (wxApi?.getFileSystemManager && wxApi?.env?.USER_DATA_PATH) {
        const fs = wxApi.getFileSystemManager()
        const filePath = `${wxApi.env.USER_DATA_PATH}/${fileName}`
        let verifiedSize = 0
        let shareFailReason = ''

        const isDevtools = (() => {
          try {
            if (!wxApi?.getSystemInfoSync) {
              return false
            }
            const info = wxApi.getSystemInfoSync()
            return info?.platform === 'devtools'
          } catch {
            return false
          }
        })()

        await new Promise<void>((resolve, reject) => {
          fs.writeFile({
            filePath,
            data: backupText,
            encoding: 'utf8',
            success: () => resolve(),
            fail: (err: unknown) => reject(err)
          })
        })

        const verifyResult = await new Promise<{ ok: boolean; size: number }>((resolve) => {
          fs.readFile({
            filePath,
            encoding: 'utf8',
            success: (res: { data?: string }) => {
              const content = String(res.data || '')
              resolve({
                ok: content.includes(BACKUP_START_MARKER) && content.includes(BACKUP_END_MARKER),
                size: content.length
              })
            },
            fail: () => resolve({ ok: false, size: 0 })
          })
        })

        if (!verifyResult.ok) {
          throw new Error('备份文件写入校验失败')
        }

        verifiedSize = verifyResult.size
        lastBackupFilePath.value = filePath
        lastBackupFileName.value = fileName

        if (wxApi?.shareFileMessage) {
          try {
            await shareLastBackupFile()
            void dialog.alert({
              title: '文件已就绪',
              content: `备份已写入并校验成功\n大小：${Math.max(1, Math.round(verifiedSize / 1024))}KB\n已拉起分享面板，请选择微信文件传输助手完成发送。`,
              confirmText: '知道了'
            })
            hasShownExportGuide = true
          } catch (shareError) {
            shareFailReason =
              (shareError as { errMsg?: string } | null)?.errMsg || 'shareFileMessage 调用失败'
            // 分享失败时继续尝试其他方式
          }
        }

        if (!hasShownExportGuide) {
          await uni.setClipboardData({
            data: `备份文件：${fileName}\n路径：${filePath}`
          })
          void dialog.alert({
            title: '备份文件已生成',
            content: `备份已写入并校验成功\n文件名：${fileName}\n大小：${Math.max(1, Math.round(verifiedSize / 1024))}KB\n分享失败：${shareFailReason || '当前环境不支持'}${isDevtools ? '\n当前为微信开发者工具，通常无法直接调起分享。' : ''}\n请点击“发送备份文件”按钮再次触发分享（必须手动点击）。`,
            confirmText: '知道了'
          })
          hasShownExportGuide = true
        }

        exported = true
      }
      // #endif

      // #ifdef H5
      if (!exported) {
        const blob = new Blob([backupText], { type: 'text/plain;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = fileName
        link.click()
        window.URL.revokeObjectURL(url)
        exported = true
      }
      // #endif

      if (!exported) {
        await uni.setClipboardData({ data: backupText })
        toast.show({
          title: '当前环境已降级到剪切板导出',
          icon: 'none',
          duration: 1800
        })
      }

      saveBackupExportTime()
      if (!hasShownExportGuide) {
        afterExportReminder()
      }
    } catch {
      toast.show({
        title: '文件导出失败',
        icon: 'none'
      })
    }
  }

  const shareLastBackupFile = async () => {
    const wxApi = getWechatApi()
    if (!lastBackupFilePath.value || !lastBackupFileName.value) {
      toast.show({
        title: '请先执行文件导出',
        icon: 'none'
      })
      throw new Error('没有可分享的备份文件')
    }

    if (!wxApi?.shareFileMessage) {
      toast.show({
        title: '当前环境不支持文件分享',
        icon: 'none'
      })
      throw new Error('环境不支持 shareFileMessage')
    }

    await new Promise<void>((resolve, reject) => {
      wxApi.shareFileMessage({
        filePath: lastBackupFilePath.value,
        fileName: lastBackupFileName.value,
        success: () => resolve(),
        fail: (err: unknown) => reject(err)
      })
    })
  }

  const confirmAndRestoreBackup = async (rawText: string) => {
    const payload = parseBackupText(rawText)
    const keys = Object.keys(payload.storage)

    if (keys.length === 0) {
      throw new Error('备份中没有可恢复的数据')
    }

    const confirmed = await dialog.confirm({
      title: '确认导入备份',
      content: `将恢复 ${keys.length} 项本地数据，并覆盖当前内容，是否继续？`,
      confirmText: '继续导入',
      confirmColor: '#ff3b30'
    })

    if (!confirmed) {
      return
    }

    const currentInfo = await uni.getStorageInfo()
    const currentKeys = currentInfo.keys || []
    const backupKeys = new Set(keys)

    // 先写入备份中的 key，避免先 clearStorage 导致中途失败时数据丢失
    for (const key of keys) {
      await uni.setStorage({
        key,
        data: payload.storage[key]
      })
    }

    // 再移除备份中不存在的 key
    for (const key of currentKeys) {
      if (!backupKeys.has(key)) {
        await uni.removeStorage({ key })
      }
    }

    loadBackupStatus()
    onRestored?.()

    void dialog
      .confirm({
        title: '导入完成',
        content: '本地数据已恢复，建议重启应用以确保所有模块读取到最新状态。',
        confirmText: '立即重启',
        cancelText: '稍后'
      })
      .then((confirmed) => {
        if (confirmed) {
          onRestart?.()
        }
      })
  }

  const readWechatMessageFile = async () => {
    const wxApi = getWechatApi()
    if (!wxApi?.chooseMessageFile || !wxApi?.getFileSystemManager) {
      throw new Error('当前环境不支持微信聊天文件导入')
    }

    const chooseResult = await new Promise<{ tempFiles?: WechatTempFile[] }>((resolve, reject) => {
      wxApi.chooseMessageFile?.({
        count: 1,
        type: 'file',
        extension: ['txt', 'json'],
        success: (res) => resolve(res),
        fail: (err: unknown) => reject(err)
      })
    })

    const file = chooseResult?.tempFiles?.[0]
    const path = file?.path || file?.tempFilePath
    if (!path) {
      throw new Error('未选择到有效文件')
    }

    const fs = wxApi.getFileSystemManager()
    const content = await new Promise<string>((resolve, reject) => {
      fs.readFile({
        filePath: path,
        encoding: 'utf8',
        success: (res) => resolve(res.data || ''),
        fail: (err: unknown) => reject(err)
      })
    })

    return content
  }

  const importFromFile = async () => {
    try {
      let importedText = ''

      // #ifdef MP-WEIXIN
      importedText = await readWechatMessageFile()
      // #endif

      // #ifdef H5
      if (!importedText) {
        importedText = await new Promise<string>((resolve, reject) => {
          const input = document.createElement('input')
          input.type = 'file'
          input.accept = '.txt,.json'
          input.onchange = () => {
            const file = input.files?.[0]
            if (!file) {
              reject(new Error('未选择文件'))
              return
            }

            const reader = new FileReader()
            reader.onload = () => resolve(String(reader.result || ''))
            reader.onerror = () => reject(new Error('文件读取失败'))
            reader.readAsText(file, 'utf-8')
          }
          input.click()
        })
      }
      // #endif

      if (!importedText) {
        throw new Error('当前环境不支持文件导入')
      }

      await confirmAndRestoreBackup(importedText)
    } catch {
      toast.show({
        title: '文件导入失败',
        icon: 'none'
      })
    }
  }

  const importFromClipboard = async () => {
    try {
      const res = await uni.getClipboardData()
      await confirmAndRestoreBackup(String(res.data || ''))
    } catch {
      toast.show({
        title: '剪切板导入失败',
        icon: 'none'
      })
    }
  }

  const changeBackupReminderDays = () => {
    uni.showActionSheet({
      itemList: ['每3天提醒', '每7天提醒', '每14天提醒', '每30天提醒'],
      success: (res) => {
        const daysMap = [3, 7, 14, 30]
        const days = daysMap[res.tapIndex] || 7
        backupReminderDays.value = days
        uni.setStorageSync(BACKUP_REMINDER_DAYS_KEY, days)
        toast.show({
          title: `已设置为每${days}天提醒`,
          icon: 'none'
        })
      }
    })
  }

  const checkBackupReminder = (manual = false) => {
    const intervalDays = Number(
      uni.getStorageSync(BACKUP_REMINDER_DAYS_KEY) || backupReminderDays.value || 7
    )
    const lastExportAt = uni.getStorageSync(BACKUP_LAST_EXPORT_AT_KEY) as string
    const lastReminderAt = uni.getStorageSync(BACKUP_LAST_REMINDER_AT_KEY) as string
    const now = Date.now()

    if (manual && !lastExportAt) {
      void dialog
        .confirm({
          title: '建议立即备份',
          content: '你还没有导出过备份，建议现在导出并发送到微信文件传输助手。',
          confirmText: '去导出'
        })
        .then((confirmed) => {
          if (confirmed) {
            exportToClipboard()
          }
        })
      return
    }

    if (!lastExportAt) {
      return
    }

    const exportGap = now - new Date(lastExportAt).getTime()
    const reminderGap = lastReminderAt
      ? now - new Date(lastReminderAt).getTime()
      : Number.POSITIVE_INFINITY
    const intervalMs = Math.max(1, intervalDays) * 24 * 60 * 60 * 1000
    const oneDayMs = 24 * 60 * 60 * 1000

    if (manual || (exportGap >= intervalMs && reminderGap >= oneDayMs)) {
      uni.setStorageSync(BACKUP_LAST_REMINDER_AT_KEY, new Date(now).toISOString())
      void dialog
        .confirm({
          title: '备份提醒',
          content: '距离上次备份已超过设定周期，是否现在导出并发给微信文件传输助手？',
          confirmText: '立即导出',
          cancelText: '稍后再说'
        })
        .then((confirmed) => {
          if (confirmed) {
            exportToClipboard()
          }
        })
    }
  }

  /**
   * 获取系统信息
   * 思考：获取系统信息对于调试和用户了解设备状态很重要
   */

  return {
    lastBackupTime,
    backupReminderDays,
    lastBackupFilePath,
    lastBackupFileName,
    canShareLastBackupFile,
    formatDateTime,
    getAllStorageData,
    loadBackupStatus,
    saveBackupExportTime,
    afterExportReminder,
    afterClipboardExportReminder,
    exportToClipboard,
    exportToFile,
    shareLastBackupFile,
    confirmAndRestoreBackup,
    readWechatMessageFile,
    importFromFile,
    importFromClipboard,
    changeBackupReminderDays,
    checkBackupReminder
  }
}
