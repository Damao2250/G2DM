import { dialog, toast } from '@/utils/feedback'
import { ref, onMounted } from 'vue'
import { readRaw, writeRaw, STORAGE_KEYS } from '@/utils/storage'
import { useTheme, type ThemeMode } from '@/utils/theme'
import { formatErrorLog } from '@/utils/diagnostics'
import { useBackup } from './useBackup'

export const useSystemSettings = () => {
  const { themeClass, themeMode, setThemeMode } = useTheme()

  const themeOptions: Array<{ label: string; value: ThemeMode }> = [
    { label: '跟随系统', value: 'system' },
    { label: '浅色', value: 'light' },
    { label: '深色', value: 'dark' }
  ]

  interface SystemInfo {
    platform: string
    platformLabel: string
    osVersion: string
    model: string
    screenHeight: number
  }

  const storageSize = ref('计算中...')
  const appVersion = ref(__APP_VERSION__)
  const backup = useBackup({
    appVersion,
    onRestored: () => calculateStorageSize(),
    onRestart: () => restartApp()
  })
  const hapticsEnabled = ref(readRaw(STORAGE_KEYS.hapticsEnabled, true))

  const toggleHaptics = (event: Event) => {
    const value = (event as unknown as { detail: { value: boolean } }).detail.value
    hapticsEnabled.value = value
    writeRaw(STORAGE_KEYS.hapticsEnabled, value)
  }

  const showDiagnostics = () => {
    void dialog.alert({
      title: '诊断信息',
      content: formatErrorLog(),
      confirmText: '知道了'
    })
  }

  const showChangelog = () => {
    void dialog.alert({
      title: '更新日志',
      content:
        'v0.1.9\n\n· 新增设计系统组件与预览页\n· 首页支持拼音/别名搜索\n· 搜索无结果展示推荐工具\n· 长按拖动排序支持边缘自动滚动\n· 统一 toast / dialog / loading / 震动反馈\n· 农历改为数字月份\n· 预生成拼音索引，主包体积减少约 300KB',
      confirmText: '知道了'
    })
  }
  const isCheckingUpdate = ref(false)
  const systemInfo = ref<SystemInfo>({
    platform: '',
    platformLabel: '',
    osVersion: '',
    model: '',
    screenHeight: 0
  })

  onMounted(() => {
    getSystemInfo()
    calculateStorageSize()
    backup.loadBackupStatus()
    backup.checkBackupReminder()
  })

  const getPlatformLabel = (platform: string) => {
    const labelMap: Record<string, string> = {
      ios: 'iOS',
      android: 'Android',
      devtools: '开发者工具',
      windows: 'Windows',
      mac: 'macOS',
      linux: 'Linux',
      h5: 'H5',
      web: 'H5',
      app: 'App',
      'mp-weixin': '微信小程序',
      'mp-alipay': '支付宝小程序',
      'mp-baidu': '百度小程序',
      'mp-toutiao': '抖音小程序'
    }

    return labelMap[platform] || platform || '未知平台'
  }

  const getSystemInfo = async () => {
    try {
      const info = await uni.getSystemInfo()
      systemInfo.value = {
        platform: info.platform,
        platformLabel: getPlatformLabel(info.platform),
        osVersion: info.system || '未知',
        model: info.model || '未知',
        screenHeight: info.screenHeight
      }
    } catch (e) {
      console.error('获取系统信息失败:', e)
    }
  }

  /**
   * 计算存储大小
   * 思考：遍历所有缓存项获取总大小，给用户直观的缓存占用信息
   */
  const calculateStorageSize = async () => {
    try {
      const allKeys = await uni.getStorageInfo()
      let totalSize = 0

      if (allKeys.keys && allKeys.keys.length > 0) {
        for (const key of allKeys.keys) {
          try {
            const res = await uni.getStorage({ key })
            const itemSize = JSON.stringify(res.data).length
            totalSize += itemSize
          } catch {
            // 跳过无法读取的项
          }
        }
      }

      if (totalSize === 0) {
        storageSize.value = '无缓存'
      } else if (totalSize < 1024) {
        storageSize.value = `${totalSize}B`
      } else if (totalSize < 1024 * 1024) {
        storageSize.value = `${(totalSize / 1024).toFixed(2)}KB`
      } else {
        storageSize.value = `${(totalSize / (1024 * 1024)).toFixed(2)}MB`
      }
    } catch {
      storageSize.value = '无法计算'
    }
  }

  /**
   * 清除缓存
   * 思考：
   * 1. 使用确认对话框防止用户误操作
   * 2. 清除成功后显示提示，并重新计算存储大小
   * 3. 这是一个危险操作，应该有清晰的提示
   */
  const clearCache = async () => {
    const confirmed = await dialog.confirm({
      title: '清除缓存',
      content: '确定要清除所有缓存数据吗？此操作不可撤销！',
      confirmText: '清除',
      confirmColor: '#ff3b30'
    })

    if (!confirmed) {
      return
    }

    try {
      await uni.clearStorage()
      toast.success('缓存已清除', { duration: 1000 })
      // 重新计算存储大小
      calculateStorageSize()
    } catch {
      toast.error('清除失败', { duration: 1000 })
    }
  }

  /**
   * 重启应用
   * 思考：
   * 1. 使用 reLaunch 返回首页，确保应用状态重置
   * 2. 不需要确认，因为重启是可恢复的操作
   * 3. 可以解决异常状态、内存泄漏等问题
   */
  const restartApp = () => {
    uni.reLaunch({
      url: '/pages/index/index'
    })
  }

  /**
   * 检查更新
   * 思考：
   * 1. 仅在微信小程序环境中有效（使用 getUpdateManager）
   * 2. 显示检查中的状态，避免用户重复点击
   * 3. 处理三种情况：
   *    - 已是最新版本
   *    - 有新版本自动下载
   *    - 有新版本需要用户确认
   * 4. 更新完成后提示用户重启应用
   */
  const checkUpdate = () => {
    isCheckingUpdate.value = true

    try {
      // 仅在微信小程序中可用
      const updateManager = uni.getUpdateManager()
      let checkCompleted = false

      updateManager.onCheckForUpdate((res) => {
        checkCompleted = true

        if (!res.hasUpdate) {
          isCheckingUpdate.value = false
          toast.show({
            title: '已是最新版本',
            duration: 1500
          })
          return
        }

        toast.show({
          title: '检测到新版本，下载中',
          icon: 'none',
          duration: 1500
        })
      })

      updateManager.onUpdateReady(() => {
        isCheckingUpdate.value = false

        // 新版本已下载完毕，可立即应用
        void dialog
          .confirm({
            title: '更新提示',
            content: '新版本已准备就绪，是否立即更新?',
            confirmText: '更新'
          })
          .then((confirmed) => {
            if (confirmed) {
              updateManager.applyUpdate()
            }
          })
      })

      updateManager.onUpdateFailed(() => {
        isCheckingUpdate.value = false
        toast.show({
          title: '更新失败，请稍后重试',
          icon: 'none',
          duration: 1500
        })
      })

      // 延迟后隐藏检查状态（防止频繁点击）
      setTimeout(() => {
        if (isCheckingUpdate.value) {
          isCheckingUpdate.value = false
        }

        if (!checkCompleted) {
          toast.show({
            title: '检查完成，请稍后再试',
            icon: 'none',
            duration: 1500
          })
        }
      }, 2000)
    } catch {
      isCheckingUpdate.value = false
      toast.show({
        title: '当前环境不支持更新检查',
        icon: 'none',
        duration: 1500
      })
    }
  }

  /**
   * 打开工具管理页面
   */
  const goToToolsManager = () => {
    uni.navigateTo({
      url: '/pages/components/toolsManager/toolsManager'
    })
  }

  const goToDataManager = () => {
    uni.navigateTo({
      url: '/pages/components/dataManager/dataManager'
    })
  }

  const goToSettingsSync = () => {
    uni.navigateTo({
      url: '/pages/components/settingsSync/settingsSync'
    })
  }

  const goToDesignSystem = () => {
    uni.navigateTo({
      url: '/pkg-more/designSystem/designSystem'
    })
  }

  return {
    ...backup,
    themeClass,
    themeMode,
    setThemeMode,
    themeOptions,
    hapticsEnabled,
    toggleHaptics,
    storageSize,
    appVersion,
    checkUpdate,
    clearCache,
    goToDataManager,
    goToDesignSystem,
    goToSettingsSync,
    goToToolsManager,
    isCheckingUpdate,
    restartApp,
    showChangelog,
    showDiagnostics,
    systemInfo
  }
}
