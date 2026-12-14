<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="📲 二维码分享" subtitle="扫描·生成·分享" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 输入卡片 -->
      <AppCard padding="lg" class="input-card">
        <view class="section-title">📝 输入文本</view>
        <textarea
          class="text-input"
          v-model="inputText"
          placeholder="输入要生成二维码的文本内容..."
          maxlength="1000"
        ></textarea>
        <view class="char-counter">{{ inputText.length }}/1000</view>

        <!-- 操作按钮 -->
        <view class="action-buttons">
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block icon="scan" @click="scanQrcode"
              >扫描</AppButton
            >
          </view>
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block icon="file" @click="pasteText"
              >粘贴</AppButton
            >
          </view>
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block icon="delete" @click="clearText"
              >清空</AppButton
            >
          </view>
        </view>

        <AppButton
          variant="primary"
          size="lg"
          block
          icon="qrcode"
          :disabled="!inputText"
          @click="generateQrcode"
        >
          生成二维码
        </AppButton>
      </AppCard>

      <!-- Canvas 容器 -->
      <canvas
        canvas-id="qrcodeCanvas"
        class="qrcode-canvas"
        :width="QR_CODE_SIZE"
        :height="QR_CODE_SIZE"
      ></canvas>

      <!-- 二维码结果卡片 -->
      <AppCard v-if="qrcodeUrl" padding="lg" class="qrcode-card">
        <view class="section-title">📲 二维码结果</view>
        <view class="qrcode-display">
          <image :src="qrcodeUrl" class="qrcode-img" mode="aspectFit"></image>
        </view>

        <!-- 操作按钮 -->
        <view class="qrcode-actions">
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="md" block icon="save" @click="saveQrcode">
              保存图片
            </AppButton>
          </view>
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="md" block icon="file" @click="copyText">
              复制文本
            </AppButton>
          </view>
        </view>

        <!-- 文本预览 -->
        <view class="text-preview">
          <view class="preview-title">预览内容</view>
          <text class="preview-content">{{ inputText }}</text>
        </view>
      </AppCard>

      <!-- 空状态 -->
      <view v-else class="empty-state">
        <text class="empty-icon">💡</text>
        <text class="empty-text">输入文本后点击"生成二维码"</text>
        <text class="empty-hint">支持最多 1000 个字符</text>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '二维码分享 - DM工具箱',
    path: '/pages/components/qrcodeShare/qrcodeShare'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { toast } from '@/utils/feedback'
import { nextTick, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import drawQrcode from 'weapp-qrcode'
import { copyText as copyToClipboard } from '@/utils/clipboard'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

// 类型定义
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
  ctx?: UniNamespace.CanvasContext
}

interface UniErrorLike {
  errMsg?: string
  message?: string
}

const QR_CODE_CANVAS_ID = 'qrcodeCanvas'
const QR_CODE_SIZE = 250
const EXPORT_RETRY_DELAYS = [0, 80, 160, 320]

const inputText = ref('')
const qrcodeUrl = ref('')

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const getErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null) {
    const { errMsg, message } = error as UniErrorLike

    if (typeof errMsg === 'string' && errMsg.trim()) {
      return errMsg
    }

    if (typeof message === 'string' && message.trim()) {
      return message
    }
  }

  return fallback
}

const exportCanvasToTempFile = () =>
  new Promise<string>((resolve, reject) => {
    uni.canvasToTempFilePath({
      canvasId: QR_CODE_CANVAS_ID,
      destWidth: QR_CODE_SIZE,
      destHeight: QR_CODE_SIZE,
      success: (res: CanvasTempFileResult) => {
        resolve(res.tempFilePath)
      },
      fail: reject
    })
  })

const exportQrcodeImage = async () => {
  let lastError: unknown

  for (const delay of EXPORT_RETRY_DELAYS) {
    if (delay > 0) {
      await wait(delay)
    }

    try {
      return await exportCanvasToTempFile()
    } catch (error) {
      lastError = error
    }
  }

  throw lastError ?? new Error('生成失败，请重试')
}

const scanQrcode = async () => {
  // #ifdef H5
  toast.show({
    title: 'H5 暂不支持扫码，请手动输入',
    icon: 'none'
  })
  return
  // #endif

  try {
    const result = await uni.scanCode({
      scanType: ['qrCode']
    })

    if (result.result) {
      inputText.value = result.result
      qrcodeUrl.value = ''
      toast.show({
        title: '扫描成功',
        icon: 'success',
        duration: 1500
      })
    }
  } catch (e) {
    toast.show({
      title: '扫描取消',
      icon: 'none'
    })
  }
}

const clearText = () => {
  inputText.value = ''
  qrcodeUrl.value = ''
}

const pasteText = async () => {
  try {
    const result = await uni.getClipboardData()
    inputText.value = result.data
  } catch (e) {
    toast.show({
      title: '粘贴失败',
      icon: 'error'
    })
  }
}

/**
 * 生成二维码
 * 使用 weapp-qrcode 在 canvas 上绘制二维码，然后导出为图片
 */
const generateQrcode = async () => {
  if (!inputText.value.trim()) {
    toast.show({
      title: '请输入文本',
      icon: 'error'
    })
    return
  }

  try {
    toast.loading('生成中...')

    // 配置二维码参数
    const config: QrcodeConfig = {
      width: QR_CODE_SIZE,
      height: QR_CODE_SIZE,
      canvasId: QR_CODE_CANVAS_ID,
      text: inputText.value,
      colorDark: '#000000',
      colorLight: '#ffffff',
      correctLevel: 2, // H级纠错
      // 显式传入 ctx，避免 weapp-qrcode 在小程序外访问 wx.createCanvasContext
      ctx: uni.createCanvasContext(QR_CODE_CANVAS_ID)
    }

    drawQrcode(config)
    await nextTick()

    qrcodeUrl.value = await exportQrcodeImage()
    toast.hide()
    toast.show({
      title: '生成成功',
      icon: 'success',
      duration: 1500
    })
  } catch (error) {
    toast.hide()
    toast.show({
      title: getErrorMessage(error, '生成失败，请重试'),
      icon: 'error'
    })
  }
}

const copyText = async () => {
  await copyToClipboard(inputText.value)
}

const saveQrcode = async () => {
  if (!qrcodeUrl.value) {
    return
  }

  // #ifdef H5
  const link = document.createElement('a')
  link.href = qrcodeUrl.value
  link.download = `dm-qrcode-${Date.now()}.png`
  link.click()
  toast.show({
    title: '已开始下载',
    icon: 'success',
    duration: 1500
  })
  return
  // #endif

  try {
    // 小程序保存图片到相册
    uni.saveImageToPhotosAlbum({
      filePath: qrcodeUrl.value,
      success: () => {
        toast.show({
          title: '已保存到相册',
          icon: 'success',
          duration: 2000
        })
      },
      fail: () => {
        toast.show({
          title: '保存失败，请检查权限',
          icon: 'error'
        })
      }
    })
  } catch (e) {
    toast.show({
      title: '保存失败',
      icon: 'error'
    })
  }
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
}

/* 输入卡片 */
.input-card {
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 30rpx;
}

.text-input {
  width: 100%;
  min-height: 280rpx;
  padding: 24rpx;
  background: $app-surface-muted;
  border-radius: $app-radius-md;
  font-size: 30rpx;
  color: $app-text-primary;
  line-height: 1.6;
  border: 2rpx solid transparent;
  box-sizing: border-box;
  display: block;
}

.char-counter {
  text-align: right;
  font-size: 24rpx;
  color: $app-text-tertiary;
  margin-top: 16rpx;
  margin-bottom: 30rpx;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.action-btn-wrapper {
  flex: 1;
  min-width: 0;
}

/* 二维码卡片 */
.qrcode-card {
  margin-bottom: 30rpx;
}

.qrcode-display {
  padding: 40rpx;
  background: $app-surface-muted;
  border-radius: $app-radius-md;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 30rpx;
}

.qrcode-img {
  width: 500rpx;
  height: 500rpx;
}

.qrcode-actions {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
}

.text-preview {
  padding: 24rpx;
  background: $app-surface-muted;
  border-radius: $app-radius-md;
}

.preview-title {
  font-size: 28rpx;
  color: $app-text-secondary;
  margin-bottom: 16rpx;
  font-weight: 600;
}

.preview-content {
  font-size: 28rpx;
  color: $app-text-primary;
  line-height: 1.6;
  word-break: break-all;
}

/* 空状态 */
.empty-state {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 120rpx 40rpx;
  box-shadow: $app-shadow-soft;
  text-align: center;
}

.empty-icon {
  font-size: 120rpx;
  display: block;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  color: $app-text-secondary;
  font-weight: 600;
  display: block;
  margin-bottom: 16rpx;
}

.empty-hint {
  font-size: 26rpx;
  color: $app-text-tertiary;
  display: block;
}

/* 隐藏的Canvas */
.qrcode-canvas {
  position: absolute;
  left: -9999rpx;
  width: 500rpx;
  height: 500rpx;
}
</style>
