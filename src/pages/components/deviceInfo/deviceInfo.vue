<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="📱 设备信息" subtitle="查看当前设备详细信息" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 设备高亮信息卡 -->
      <view class="highlight-card">
        <view class="highlight-item">
          <text class="highlight-label">系统</text>
          <text class="highlight-value">{{ deviceInfo.platformLabel }}</text>
        </view>
        <view class="highlight-divider"></view>
        <view class="highlight-item">
          <text class="highlight-label">屏幕</text>
          <text class="highlight-value"
            >{{ deviceInfo.screenWidth }}×{{ deviceInfo.screenHeight }}</text
          >
        </view>
        <view class="highlight-divider"></view>
        <view class="highlight-item">
          <text class="highlight-label">DPI</text>
          <text class="highlight-value">{{ deviceInfo.devicePixelRatio }}</text>
        </view>
      </view>

      <!-- 系统信息 -->
      <view class="section-card system-card">
        <view class="section-header">
          <text class="section-icon">⚙️</text>
          <text class="section-title">系统信息</text>
        </view>
        <view class="info-item">
          <text class="info-label">操作系统</text>
          <text class="info-value">{{ deviceInfo.platformLabel }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">系统版本</text>
          <text class="info-value">{{ deviceInfo.system }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">设备品牌</text>
          <text class="info-value">{{ deviceInfo.brand || '未知' }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">设备型号</text>
          <text class="info-value">{{ deviceInfo.model }}</text>
        </view>
      </view>

      <!-- 屏幕信息 -->
      <view class="section-card screen-card">
        <view class="section-header">
          <text class="section-icon">🖥️</text>
          <text class="section-title">屏幕信息</text>
        </view>
        <view class="info-item">
          <text class="info-label">屏幕宽度</text>
          <text class="info-value">{{ deviceInfo.screenWidth }}px</text>
        </view>
        <view class="info-item">
          <text class="info-label">屏幕高度</text>
          <text class="info-value">{{ deviceInfo.screenHeight }}px</text>
        </view>
        <view class="info-item">
          <text class="info-label">窗口宽度</text>
          <text class="info-value">{{ deviceInfo.windowWidth }}px</text>
        </view>
        <view class="info-item">
          <text class="info-label">窗口高度</text>
          <text class="info-value">{{ deviceInfo.windowHeight }}px</text>
        </view>
        <view class="info-item">
          <text class="info-label">设备像素比</text>
          <text class="info-value">{{ deviceInfo.devicePixelRatio }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">屏幕像素宽</text>
          <text class="info-value">{{ deviceInfo.screenPixelWidth }}px</text>
        </view>
        <view class="info-item">
          <text class="info-label">屏幕像素高</text>
          <text class="info-value">{{ deviceInfo.screenPixelHeight }}px</text>
        </view>
        <view class="info-item">
          <text class="info-label">总像素数</text>
          <text class="info-value">{{ deviceInfo.totalPixels }}</text>
        </view>
      </view>

      <!-- 应用信息 -->
      <view class="section-card app-card">
        <view class="section-header">
          <text class="section-icon">📦</text>
          <text class="section-title">应用信息</text>
        </view>
        <view class="info-item">
          <text class="info-label">应用名称</text>
          <text class="info-value">{{ deviceInfo.appName || 'DM工具箱' }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">App版本</text>
          <text class="info-value">{{ deviceInfo.appVersion }}</text>
        </view>
      </view>

      <!-- 其他信息 -->
      <view class="section-card other-card">
        <view class="section-header">
          <text class="section-icon">ℹ️</text>
          <text class="section-title">其他信息</text>
        </view>
        <view class="info-item">
          <text class="info-label">语言</text>
          <text class="info-value">{{ deviceInfo.language }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">屏幕方向</text>
          <text class="info-value">{{
            deviceInfo.screenHeight > deviceInfo.screenWidth ? '竖屏' : '横屏'
          }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">刘海屏</text>
          <text class="info-value">{{ deviceInfo.safeArea ? '是' : '否' }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">状态栏高度</text>
          <text class="info-value">{{ deviceInfo.statusBarHeight }}px</text>
        </view>
      </view>

      <!-- 复制按钮 -->
      <view class="action-section">
        <AppButton variant="primary" size="lg" block icon="file" @click="copyDeviceInfo">
          复制所有信息
        </AppButton>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '设备信息 - DM工具箱',
    path: '/pages/components/deviceInfo/deviceInfo'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { copyText } from '@/utils/clipboard'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

interface DeviceInfoType {
  platform: string
  platformLabel: string
  system: string
  brand: string
  model: string
  screenWidth: number
  screenHeight: number
  windowWidth: number
  windowHeight: number
  devicePixelRatio: number
  appName: string
  appVersion: string
  language: string
  statusBarHeight: number
  safeArea?: UniNamespace.SafeArea
  screenPixelWidth: number
  screenPixelHeight: number
  totalPixels: string
}

const deviceInfo = reactive<DeviceInfoType>({
  platform: '',
  platformLabel: '',
  system: '',
  brand: '',
  model: '',
  screenWidth: 0,
  screenHeight: 0,
  windowWidth: 0,
  windowHeight: 0,
  devicePixelRatio: 0,
  appName: 'DM工具箱',
  appVersion: __APP_VERSION__,
  language: '',
  statusBarHeight: 0,
  screenPixelWidth: 0,
  screenPixelHeight: 0,
  totalPixels: '0'
})

onLoad(() => {
  loadDeviceInfo()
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

const loadDeviceInfo = () => {
  uni.getSystemInfo({
    success: (res: UniNamespace.GetSystemInfoResult) => {
      const pixelWidth = res.screenWidth * res.devicePixelRatio
      const pixelHeight = res.screenHeight * res.devicePixelRatio
      const totalPixels = pixelWidth * pixelHeight

      Object.assign(deviceInfo, {
        platform: res.platform,
        platformLabel: getPlatformLabel(res.platform),
        system: res.system || '未知',
        brand: res.brand || '未知',
        model: res.model || '未知',
        screenWidth: res.screenWidth,
        screenHeight: res.screenHeight,
        windowWidth: res.windowWidth,
        windowHeight: res.windowHeight,
        devicePixelRatio: res.devicePixelRatio,
        appVersion: __APP_VERSION__,
        language: res.language,
        statusBarHeight: res.statusBarHeight || 0,
        safeArea: res.safeArea,
        screenPixelWidth: Math.round(pixelWidth),
        screenPixelHeight: Math.round(pixelHeight),
        totalPixels: (totalPixels / 1000000).toFixed(2) + 'MP'
      })
    }
  })
}

const copyDeviceInfo = () => {
  const info = `
设备信息详情：

【系统信息】
操作系统: ${deviceInfo.platformLabel}
系统版本: ${deviceInfo.system}
设备品牌: ${deviceInfo.brand}
设备型号: ${deviceInfo.model}

【屏幕信息】
屏幕宽度: ${deviceInfo.screenWidth}px
屏幕高度: ${deviceInfo.screenHeight}px
屏幕像素宽: ${deviceInfo.screenPixelWidth}px
屏幕像素高: ${deviceInfo.screenPixelHeight}px
总像素数: ${deviceInfo.totalPixels}
窗口宽度: ${deviceInfo.windowWidth}px
窗口高度: ${deviceInfo.windowHeight}px
设备像素比: ${deviceInfo.devicePixelRatio}

【应用信息】
应用名称: ${deviceInfo.appName}
App版本: ${deviceInfo.appVersion}

【其他信息】
语言: ${deviceInfo.language}
屏幕方向: ${deviceInfo.screenHeight > deviceInfo.screenWidth ? '竖屏' : '横屏'}
是否刘海屏: ${deviceInfo.safeArea ? '是' : '否'}
状态栏高度: ${deviceInfo.statusBarHeight}px
  `.trim()

  void copyText(info, '已复制到剪贴板')
}
</script>

<style lang="scss" scoped>
@use '../../../styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding: 0 0 40rpx 0;
}

.page-content {
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

/* 高亮信息卡 */
.highlight-card {
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  border-radius: 28rpx;
  padding: 40rpx;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 8rpx 24rpx rgba(0, 122, 255, 0.24);

  .highlight-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;
    flex: 1;

    .highlight-label {
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.8);
      font-weight: 600;
      letter-spacing: 2rpx;
    }

    .highlight-value {
      font-size: 32rpx;
      color: white;
      font-weight: 600;
    }
  }

  .highlight-divider {
    width: 2rpx;
    height: 80rpx;
    background-color: rgba(255, 255, 255, 0.3);
    margin: 0 24rpx;
  }
}

/* 各类别卡片 */
.section-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 30rpx;
  box-shadow: $app-shadow-soft;
  transition: all 0.3s;
  border-top: 8rpx solid $app-primary-color;

  &:active {
    transform: scale(0.98);
  }

  &.system-card {
    border-top-color: $app-primary-color;
  }

  &.screen-card {
    border-top-color: $app-primary-color;
  }

  &.app-card {
    border-top-color: $app-warning-color;
  }

  &.other-card {
    border-top-color: $app-primary-color;
  }

  .section-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid $app-surface-muted;

    .section-icon {
      font-size: 18px;
    }

    .section-title {
      font-size: 28rpx;
      font-weight: 700;
      color: $app-text-primary;
    }
  }
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 0;
  border-bottom: 1px solid $app-border;

  &:last-child {
    border-bottom: none;
  }

  .info-label {
    font-size: 26rpx;
    color: $app-text-tertiary;
    font-weight: 600;
    flex: 0.5;
  }

  .info-value {
    font-size: 28rpx;
    color: $app-text-primary;
    font-weight: 700;
    text-align: right;
    flex: 0.5;
    word-break: break-all;
  }
}

.action-section {
  padding: 16rpx 0;
  margin-top: 8px;
}
</style>
