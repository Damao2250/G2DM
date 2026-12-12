<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="🌐 网络信息" subtitle="实时网络状态监测" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 网络状态主卡片 -->
      <view class="main-status-card">
        <view class="status-icon-wrapper">
          <view class="status-pulse" :class="networkType ? 'connected' : 'disconnected'"></view>
          <text class="status-icon">{{ networkType ? '📶' : '📵' }}</text>
        </view>
        <view class="status-info">
          <text class="status-title">{{ networkType ? '网络已连接' : '网络未连接' }}</text>
          <text class="status-subtitle">{{ networkTypeLabel }}</text>
        </view>
      </view>

      <!-- 快速信息卡片组 -->
      <view class="quick-info-grid">
        <view class="quick-info-card">
          <text class="quick-icon">📍</text>
          <text class="quick-label">本地IP</text>
          <text class="quick-value" user-select>{{ localip || '-' }}</text>
        </view>
        <view class="quick-info-card" v-if="networkType === 'wifi'">
          <text class="quick-icon">📡</text>
          <text class="quick-label">WiFi名称</text>
          <text class="quick-value" user-select>{{ wifiInfo.SSID || '-' }}</text>
        </view>
        <view class="quick-info-card" v-if="networkLatency">
          <text class="quick-icon">⚡</text>
          <text class="quick-label">网络延迟</text>
          <text class="quick-value">{{ networkLatency }}ms</text>
        </view>
      </view>

      <!-- 详细信息卡片 -->
      <view class="detail-card">
        <view class="section-header">
          <text class="section-icon">ℹ️</text>
          <text class="section-title">详细信息</text>
        </view>

        <view class="detail-list">
          <view class="detail-item">
            <text class="detail-label">网络类型</text>
            <text class="detail-value" user-select>{{ networkType || '-' }}</text>
          </view>

          <view class="detail-item">
            <text class="detail-label">IP 地址</text>
            <text class="detail-value" user-select>{{ localip || '-' }}</text>
          </view>

          <view v-if="networkType === 'wifi'" class="detail-item">
            <text class="detail-label">WiFi 名称</text>
            <text class="detail-value" user-select>{{ wifiInfo.SSID || '-' }}</text>
          </view>

          <view v-if="networkType === 'wifi'" class="detail-item">
            <text class="detail-label">MAC地址</text>
            <text class="detail-value" user-select>{{ wifiInfo.BSSID || '-' }}</text>
          </view>

          <view v-if="networkType !== 'wifi' && networkType" class="detail-item">
            <text class="detail-label">运营商</text>
            <text class="detail-value" user-select>{{ operatorInfo || '-' }}</text>
          </view>
        </view>
      </view>

      <!-- 网络诊断卡片 -->
      <view class="diagnosis-card">
        <view class="section-header">
          <text class="section-icon">🔍</text>
          <text class="section-title">网络诊断</text>
        </view>

        <view class="diagnosis-grid">
          <view class="diagnosis-item">
            <view class="diagnosis-status" :class="networkType ? 'status-success' : 'status-error'">
              <text class="status-dot"></text>
            </view>
            <text class="diagnosis-label">网络连接</text>
            <text class="diagnosis-value">{{ networkType ? '已连接' : '未连接' }}</text>
          </view>

          <view class="diagnosis-item">
            <view
              class="diagnosis-status"
              :class="isInternetAvailable ? 'status-success' : 'status-warning'"
            >
              <text class="status-dot"></text>
            </view>
            <text class="diagnosis-label">互联网</text>
            <text class="diagnosis-value">{{ isInternetAvailable ? '可用' : '检测中' }}</text>
          </view>

          <view class="diagnosis-item">
            <view
              class="diagnosis-status"
              :class="isDnsAvailable ? 'status-success' : 'status-warning'"
            >
              <text class="status-dot"></text>
            </view>
            <text class="diagnosis-label">DNS连接</text>
            <text class="diagnosis-value">{{ isDnsAvailable ? '正常' : '检测中' }}</text>
          </view>

          <view class="diagnosis-item" v-if="networkType === 'wifi'">
            <view
              class="diagnosis-status"
              :class="getWifiSecurityStatus() === '已加密' ? 'status-success' : 'status-warning'"
            >
              <text class="status-dot"></text>
            </view>
            <text class="diagnosis-label">安全连接</text>
            <text class="diagnosis-value">{{ getWifiSecurityStatus() }}</text>
          </view>
        </view>
      </view>

      <!-- 操作按钮 -->
      <view class="action-buttons">
        <view class="action-btn-wrapper">
          <AppButton
            variant="primary"
            size="lg"
            block
            :loading="isLoading"
            icon="refresh"
            @click="getNetworkInfo"
          >
            {{ isLoading ? '刷新中...' : '刷新信息' }}
          </AppButton>
        </view>
        <view class="action-btn-wrapper">
          <AppButton variant="secondary" size="lg" block icon="file" @click="copyNetworkInfo">
            复制信息
          </AppButton>
        </view>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '网络信息 - DM工具箱',
    path: '/pages/components/networkInfo/networkInfo'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { toast } from '@/utils/feedback'
import { ref, onMounted, onUnmounted, computed } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import dayjs from '@/utils/dayjs'
import { copyText } from '@/utils/clipboard'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

interface WifiInfo {
  SSID?: string
  BSSID?: string
  signalStrength?: number
  secure?: boolean
  encryptionType?: string | number
  level?: number
}

interface LocalIPAddressResult {
  localip?: string
  errMsg?: string
}

interface RequestPermissionsResult {
  granted?: string[]
}

interface RequestPermissionsFn {
  (options: { permissionID: string[] }): Promise<RequestPermissionsResult>
}

const networkType = ref('')
const localip = ref('')
const operatorInfo = ref('')
const isInternetAvailable = ref(false)
const isDnsAvailable = ref(false)
const networkLatency = ref<number | null>(null)
const wifiInfo = ref<WifiInfo>({})
const isLoading = ref(false)

// 网络探测依赖外部域名（api.ipify.org / baidu.com / qq.com），
// 微信小程序需要在「request 合法域名」中配置；H5 下外部域名常受 CORS 限制，默认关闭。
let ENABLE_NETWORK_PROBE = true
// #ifdef H5
ENABLE_NETWORK_PROBE = false
// #endif

// 网络类型标签
const networkTypeLabel = computed(() => {
  const labels: { [key: string]: string } = {
    wifi: '无线网络',
    '2g': '2G 移动网络',
    '3g': '3G 移动网络',
    '4g': '4G 移动网络',
    '5g': '5G 移动网络',
    ethernet: '以太网'
  }
  return labels[networkType.value] || '未知'
})

// 网络状态变化处理函数
const networkStatusChangeHandler = (res: UniNamespace.OnNetworkStatusChangeSuccess) => {
  if (res.isConnected !== (networkType.value !== '')) {
    getNetworkInfo()
  }
}

onMounted(() => {
  getNetworkInfo()
  // 监听网络状态变化
  uni.onNetworkStatusChange(networkStatusChangeHandler)
})

onUnmounted(() => {
  // 页面卸载时移除监听
  uni.offNetworkStatusChange(networkStatusChangeHandler)

  // 停止 WiFi 模块
  if (typeof uni.stopWifi === 'function') {
    uni.stopWifi({
      success: () => console.log('WiFi 模块已关闭'),
      fail: (err) => console.log('关闭 WiFi 模块失败:', err)
    })
  }
})

const getNetworkInfo = async () => {
  isLoading.value = true
  try {
    // 获取网络类型
    const network = await uni.getNetworkType()
    networkType.value = network.networkType

    // 获取本地 IP - 使用 Promise 包装
    try {
      const ipRes = await new Promise<LocalIPAddressResult>((resolve, reject) => {
        if (typeof uni.getLocalIPAddress === 'function') {
          uni.getLocalIPAddress({
            success: (res: LocalIPAddressResult) => resolve(res),
            fail: (err: unknown) => reject(err)
          })
        } else {
          reject(new Error('getLocalIPAddress not available'))
        }
      })
      localip.value = ipRes.localip || '-'
    } catch (e) {
      // 备选方案：如果 getLocalIPAddress 失败，尝试通过网络请求获取
      if (!ENABLE_NETWORK_PROBE) {
        localip.value = '-'
      } else {
        try {
          const response = await uni.request({
            url: 'https://api.ipify.org?format=json',
            timeout: 3000,
            withCredentials: false
          })
          const data = response.data as { ip?: unknown } | null
          if (data && typeof data === 'object' && typeof data.ip === 'string') {
            localip.value = data.ip
          } else {
            localip.value = '-'
          }
        } catch (err) {
          localip.value = '-'
        }
      }
    }

    // 获取 WiFi 信息
    if (networkType.value === 'wifi') {
      await getWifiInfo()
    } else {
      // 获取运营商信息（移动网络）
      getOperatorInfo()
    }

    // 检测网络连接可用性
    checkInternetConnection()

    if (ENABLE_NETWORK_PROBE) {
      // 检测 DNS
      checkDnsAvailability()
      // 检测网络延迟
      checkNetworkLatency()
    } else {
      isDnsAvailable.value = networkType.value !== ''
      networkLatency.value = null
    }
  } catch (e) {
    toast.show({
      title: '获取网络信息失败',
      icon: 'none'
    })
  } finally {
    isLoading.value = false
  }
}

// 获取 WiFi 信息
const getWifiInfo = async () => {
  // #ifdef H5
  wifiInfo.value = { SSID: 'H5 不支持', BSSID: '-' }
  return
  // #endif

  try {
    // 先启动 WiFi 模块
    if (typeof uni.startWifi === 'function') {
      try {
        await new Promise<void>((resolve) => {
          uni.startWifi({
            success: () => resolve(),
            fail: () => resolve() // 即使失败也继续，可能已经启动
          })
        })
      } catch (e) {
        console.log('startWifi 错误:', e)
      }
    }

    // 然后尝试获取 WiFi 信息
    const wifiInfoRes = await uni.getConnectedWifi()
    if (wifiInfoRes && wifiInfoRes.wifi) {
      wifiInfo.value = wifiInfoRes.wifi
      return
    }
  } catch (e) {
    // 如果失败，检查是否是权限问题
    console.log('WiFi 获取失败:', e)
  }

  // 备选方案：显示用户手动查看选项
  wifiInfo.value = {
    SSID: '需要权限',
    BSSID: '-'
  }

  // 在 Android 上，如果仍然失败，可能需要请求权限
  if (uni.getSystemInfoSync?.().platform === 'android') {
    try {
      // 尝试请求权限
      const permissions = ['android.permission.ACCESS_FINE_LOCATION']
      const requestPermissionsFn = (uni as unknown as { requestPermissions?: RequestPermissionsFn })
        .requestPermissions

      if (typeof requestPermissionsFn === 'function') {
        const res = await requestPermissionsFn({
          permissionID: permissions
        })

        if (res?.granted?.length > 0) {
          // 权限获取成功，重新尝试
          try {
            // 再次启动 WiFi 模块
            if (typeof uni.startWifi === 'function') {
              await new Promise<void>((resolve) => {
                uni.startWifi({
                  success: () => resolve(),
                  fail: () => resolve()
                })
              })
            }

            const retryRes = await uni.getConnectedWifi()
            if (retryRes && retryRes.wifi) {
              wifiInfo.value = retryRes.wifi
            }
          } catch (err) {
            wifiInfo.value = { SSID: '无法获取', BSSID: '-' }
          }
        }
      }
    } catch (err) {
      // 权限请求失败或被拒绝
      console.log('权限请求失败:', err)
    }
  }
}

// 获取运营商信息
const getOperatorInfo = () => {
  // 在某些平台可以通过系统接口获取运营商信息
  // 这里作为预留接口，实际实现取决于平台支持
  const operatorMap: { [key: string]: string } = {
    '2g': '2G 运营商',
    '3g': '3G 运营商',
    '4g': '4G 运营商',
    '5g': '5G 运营商'
  }
  operatorInfo.value = operatorMap[networkType.value] || '-'
}

// 获取 WiFi 安全状态
const getWifiSecurityStatus = (): string => {
  // 如果没有 WiFi 信息，返回 '-'
  if (!wifiInfo.value.SSID) {
    return '-'
  }

  // 检查 secure 字段（iOS 和某些 Android 版本）
  if (wifiInfo.value.secure !== undefined && wifiInfo.value.secure !== null) {
    return wifiInfo.value.secure ? '已加密' : '未加密'
  }

  // 检查是否有加密类型信息（某些 Android 版本）
  if (wifiInfo.value.encryptionType) {
    const encType = wifiInfo.value.encryptionType
    if (encType === 'NONE' || encType === 0) {
      return '未加密'
    }
    return '已加密'
  }

  // 检查 signalStrength（某些版本用这个表示是否有加密）
  if (wifiInfo.value.level !== undefined) {
    return wifiInfo.value.level > 0 ? '已加密' : '未加密'
  }

  // 默认返回未知
  return '-'
}

// 检测网络连接可用性
const checkInternetConnection = () => {
  if (networkType.value) {
    isInternetAvailable.value = true
  } else {
    isInternetAvailable.value = false
  }
}

// 检测 DNS 可用性
const checkDnsAvailability = async () => {
  // DNS 检测：通过访问国内常用服务检测
  try {
    const response = await uni.request({
      url: 'https://www.baidu.com',
      method: 'HEAD',
      timeout: 3000,
      withCredentials: false
    })
    isDnsAvailable.value = response.statusCode === 200 || response.statusCode === 0
  } catch (e) {
    // 降级方案：仅根据网络连接状态判断
    isDnsAvailable.value = networkType.value !== ''
  }
}

// 检测网络延迟
const checkNetworkLatency = async () => {
  try {
    const startTime = dayjs().valueOf()
    // 使用百度首页检测延迟（国内访问较快）
    await uni.request({
      url: 'https://www.baidu.com/',
      method: 'HEAD',
      timeout: 8000,
      withCredentials: false
    })
    const endTime = dayjs().valueOf()
    networkLatency.value = endTime - startTime
  } catch (e) {
    // 尝试备选地址
    try {
      const startTime = dayjs().valueOf()
      await uni.request({
        url: 'https://www.qq.com',
        method: 'HEAD',
        timeout: 8000,
        withCredentials: false
      })
      const endTime = dayjs().valueOf()
      networkLatency.value = endTime - startTime
    } catch (err) {
      networkLatency.value = null
    }
  }
}

// 复制网络信息
const copyNetworkInfo = () => {
  const info = `
网络类型: ${networkType.value}
${networkType.value === 'wifi' ? `WiFi 名称: ${wifiInfo.value.SSID}\nBSSID: ${wifiInfo.value.BSSID}\n信号强度: ${wifiInfo.value.signalStrength}%` : `运营商: ${operatorInfo.value}`}
IP 地址: ${localip.value}
连接状态: ${networkType.value ? '已连接' : '未连接'}
  `.trim()

  void copyText(info, '已复制网络信息')
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding: 0 0 40rpx 0;
}

.page-content {
  padding: 30rpx;
}

/* 主状态卡片 */
.main-status-card {
  background: $app-surface;
  border-radius: 24rpx;
  padding: 60rpx 40rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30rpx;
}

.status-icon-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-pulse {
  position: absolute;
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;

  &.connected {
    background: rgba(93, 188, 76, 0.2);
    animation: pulse 2s infinite;
  }

  &.disconnected {
    background: rgba(211, 47, 47, 0.2);
  }
}

.status-icon {
  font-size: 80rpx;
  z-index: 1;
}

.status-info {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.status-title {
  font-size: 40rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.status-subtitle {
  font-size: 28rpx;
  color: $app-text-secondary;
}

/* 快速信息卡片组 */
.quick-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.quick-info-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;

  &:active {
    transform: scale(0.98);
    transition: transform 0.2s;
  }
}

.quick-icon {
  font-size: 48rpx;
}

.quick-label {
  font-size: 24rpx;
  color: $app-text-tertiary;
}

.quick-value {
  font-size: 28rpx;
  font-weight: 600;
  color: $app-primary-color;
  word-break: break-all;
  text-align: center;
}

/* 详细信息卡片 */
.detail-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 30rpx;
  padding-bottom: 20rpx;
  border-bottom: 3rpx solid $app-surface-muted;
}

.section-icon {
  font-size: 40rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background: $app-bg-primary;
  border-radius: 20rpx;
  transition: all 0.3s;

  &:active {
    background: #f0f1f3;
  }
}

.detail-label {
  font-size: 28rpx;
  color: $app-text-secondary;
  font-weight: 500;
}

.detail-value {
  font-size: 28rpx;
  color: $app-text-primary;
  font-weight: 600;
  text-align: right;
  word-break: break-all;
  max-width: 60%;
}

/* 网络诊断卡片 */
.diagnosis-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.diagnosis-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24rpx;
}

.diagnosis-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: 24rpx;
  background: $app-bg-primary;
  border-radius: 20rpx;
  transition: all 0.3s;

  &:active {
    transform: scale(0.98);
  }
}

.diagnosis-status {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;

  &.status-success {
    background: rgba(93, 188, 76, 0.15);

    .status-dot {
      width: 24rpx;
      height: 24rpx;
      border-radius: 50%;
      background: $app-success-color;
      display: block;
    }
  }

  &.status-warning {
    background: rgba(255, 193, 7, 0.15);

    .status-dot {
      width: 24rpx;
      height: 24rpx;
      border-radius: 50%;
      background: #ffc107;
      display: block;
    }
  }

  &.status-error {
    background: rgba(211, 47, 47, 0.15);

    .status-dot {
      width: 24rpx;
      height: 24rpx;
      border-radius: 50%;
      background: $app-danger-color;
      display: block;
    }
  }
}

.diagnosis-label {
  font-size: 24rpx;
  color: $app-text-tertiary;
  text-align: center;
}

.diagnosis-value {
  font-size: 26rpx;
  color: $app-text-primary;
  font-weight: 600;
  text-align: center;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 20rpx;
}

.action-btn-wrapper {
  flex: 1;
  min-width: 0;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }

  50% {
    transform: scale(1.2);
    opacity: 0.7;
  }

  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
