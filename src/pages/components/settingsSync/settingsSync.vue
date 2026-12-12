<template>
  <view class="container" :class="themeClass">
    <PageHeader title="🔄 设置同步" subtitle="通过二维码同步工具顺序和偏好" />

    <view class="page-content">
      <AppCard padding="lg">
        <view class="intro-title">把当前设置带到另一台设备</view>
        <view class="intro-desc">
          同步内容包括工具顺序、工具显隐、主题模式和震动反馈。二维码只包含设置，不包含任何个人数据。
        </view>
      </AppCard>

      <AppCard padding="lg">
        <view class="section-title">生成同步二维码</view>
        <view class="section-desc">在旧设备上生成，然后用新设备扫描。</view>
        <AppButton
          variant="primary"
          size="lg"
          block
          icon="qrcode"
          :loading="generating"
          @click="generateQrcode"
        >
          生成同步二维码
        </AppButton>
      </AppCard>

      <canvas
        canvas-id="settingsSyncCanvas"
        class="sync-canvas"
        :width="QR_CODE_SIZE"
        :height="QR_CODE_SIZE"
      ></canvas>

      <AppCard v-if="qrcodeUrl" padding="lg">
        <view class="section-title">同步二维码</view>
        <view class="qrcode-display">
          <image :src="qrcodeUrl" class="qrcode-img" mode="aspectFit"></image>
        </view>
        <view class="qrcode-hint">用另一台设备打开「设置同步」并扫描此二维码。</view>
      </AppCard>

      <AppCard padding="lg">
        <view class="section-title">扫描同步二维码</view>
        <view class="section-desc">在新设备上扫描旧设备生成的二维码。</view>
        <AppButton variant="secondary" size="lg" block icon="scan" @click="scanQrcode">
          扫描二维码
        </AppButton>
      </AppCard>
    </view>

    <FeedbackHost />
  </view>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import drawQrcode from 'weapp-qrcode'
import { dialog, toast } from '@/utils/feedback'
import {
  applySettingsPayload,
  decodeSettingsPayload,
  getCurrentSettingsPayload
} from '@/utils/settingsSync'
import { useTheme } from '@/utils/theme'

interface CanvasTempFileResult {
  tempFilePath: string
}

interface QrcodeConfig {
  width: number
  height: number
  canvasId: string
  text: string
  colorDark: string
  colorLight: string
  correctLevel: number
  ctx?: unknown
}

const QR_CODE_CANVAS_ID = 'settingsSyncCanvas'
const QR_CODE_SIZE = 260

const { themeClass, setThemeMode } = useTheme()
const generating = ref(false)
const qrcodeUrl = ref('')

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const exportCanvasToTempFile = () =>
  new Promise<string>((resolve, reject) => {
    uni.canvasToTempFilePath({
      canvasId: QR_CODE_CANVAS_ID,
      destWidth: QR_CODE_SIZE,
      destHeight: QR_CODE_SIZE,
      success: (res: CanvasTempFileResult) => resolve(res.tempFilePath),
      fail: reject
    })
  })

const exportQrcodeImage = async () => {
  let lastError: unknown

  for (const delay of [0, 80, 160, 320]) {
    if (delay > 0) {
      await wait(delay)
    }

    try {
      return await exportCanvasToTempFile()
    } catch (error) {
      lastError = error
    }
  }

  throw lastError
}

const generateQrcode = async () => {
  generating.value = true

  try {
    const text = await getCurrentSettingsPayload()

    const config: QrcodeConfig = {
      width: QR_CODE_SIZE,
      height: QR_CODE_SIZE,
      canvasId: QR_CODE_CANVAS_ID,
      text,
      colorDark: '#000000',
      colorLight: '#ffffff',
      correctLevel: 2,
      ctx: uni.createCanvasContext(QR_CODE_CANVAS_ID)
    }

    drawQrcode(config)
    await nextTick()

    qrcodeUrl.value = await exportQrcodeImage()
    toast.success('二维码已生成')
  } catch {
    toast.error('生成失败，请重试')
  } finally {
    generating.value = false
  }
}

const scanQrcode = () => {
  uni.scanCode({
    success: async (res) => {
      try {
        const payload = decodeSettingsPayload(res.result)
        await applySettingsPayload(payload)
        setThemeMode(payload.t)

        const confirmed = await dialog.confirm({
          title: '同步成功',
          content: '设置已应用，是否返回首页查看？',
          confirmText: '返回首页',
          cancelText: '留在这里'
        })

        if (confirmed) {
          uni.reLaunch({ url: '/pages/index/index' })
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : '同步失败，请重试')
      }
    },
    fail: () => {
      toast.info('已取消扫码')
    }
  })
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
}

.page-content {
  padding: 24rpx 32rpx 40rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.intro-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.intro-desc {
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 1.7;
  color: $app-text-secondary;
}

.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.section-desc {
  margin: 8rpx 0 20rpx;
  font-size: 24rpx;
  color: $app-text-secondary;
}

.sync-canvas {
  position: absolute;
  left: -9999rpx;
  width: 520rpx;
  height: 520rpx;
}

.qrcode-display {
  margin-top: 20rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border-radius: $app-radius-md;
}

.qrcode-img {
  width: 420rpx;
  height: 420rpx;
}

.qrcode-hint {
  margin-top: 16rpx;
  font-size: 22rpx;
  color: $app-text-tertiary;
  text-align: center;
}
</style>
