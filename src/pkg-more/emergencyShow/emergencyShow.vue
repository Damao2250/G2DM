<template>
  <view class="container" :class="themeClass">
    <PageHeader title="🚨 紧急演出模式" subtitle="超大字板、临时二维码、闪屏 SOS、简易摩斯电码" />

    <view class="page-content">
      <view class="tab-row">
        <view
          v-for="tab in tabs"
          :key="tab.id"
          class="tab-item"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </view>
      </view>

      <AppCard v-if="activeTab === 'board'" padding="lg">
        <view class="card-title">超大字板</view>
        <AppInput
          v-model="boardText"
          class="field-spacing"
          placeholder="输入要展示的大字，例如：请扫码 / 还有空位 / 稍等一下"
        />
        <view class="slider-row">
          <AppButton class="size-btn" variant="secondary" size="sm" @click="adjustBoardSize(-12)"
            >A-</AppButton
          >
          <view class="size-text">字号 {{ boardSize }}</view>
          <AppButton class="size-btn" variant="secondary" size="sm" @click="adjustBoardSize(12)"
            >A+</AppButton
          >
        </view>
        <view class="board-preview" :style="{ fontSize: `${boardSize}rpx` }">{{
          boardText || '请输入大字内容'
        }}</view>
      </AppCard>

      <AppCard v-else-if="activeTab === 'qr'" padding="lg">
        <view class="card-title">临时二维码</view>
        <AppTextarea
          v-model="qrText"
          class="field-spacing"
          :maxlength="500"
          placeholder="输入临时链接、收款说明或联系信息"
        />
        <AppButton variant="primary" size="lg" block icon="qrcode" @click="generateQrcode">
          生成二维码
        </AppButton>
        <canvas
          canvas-id="emergencyQrcodeCanvas"
          class="hidden-canvas"
          :width="QR_CODE_SIZE"
          :height="QR_CODE_SIZE"
        ></canvas>
        <image v-if="qrImage" class="qr-image" :src="qrImage" mode="aspectFit"></image>
        <view v-if="qrImage" class="action-row">
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block @click="copyQrText">复制内容</AppButton>
          </view>
          <view class="action-btn-wrapper">
            <AppButton variant="primary" size="sm" block @click="saveQrImage">保存图片</AppButton>
          </view>
        </view>
      </AppCard>

      <AppCard v-else-if="activeTab === 'sos'" padding="lg">
        <view class="card-title">闪屏 SOS</view>
        <view class="sos-screen" :class="{ flashing: isFlashing, dark: flashDark }">SOS</view>
        <AppButton variant="primary" size="lg" block @click="toggleFlash">
          {{ isFlashing ? '停止闪屏' : '开始闪屏' }}
        </AppButton>
      </AppCard>

      <AppCard v-else padding="lg">
        <view class="card-title">简易摩斯电码</view>
        <AppTextarea
          v-model="morseInput"
          class="field-spacing"
          :maxlength="200"
          placeholder="输入英文和数字，例如：HELP 123"
        />
        <view class="morse-output">{{ morseOutput }}</view>
        <view class="action-row">
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block @click="copyMorse">复制摩斯码</AppButton>
          </view>
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block @click="fillMorseDemo"
              >填入 HELP</AppButton
            >
          </view>
        </view>
      </AppCard>
    </view>
    <FeedbackHost />
  </view>
</template>

<route lang="json5">
{
  style: {
    navigationBarTitleText: '紧急演出模式'
  }
}
</route>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '紧急演出模式 - DM工具箱',
    path: '/pkg-more/emergencyShow/emergencyShow'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { toast } from '@/utils/feedback'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import drawQrcode from 'weapp-qrcode'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import { exportCanvasImage, getErrorMessage } from '../utils/canvasTools'
import { recordPersonaSignal } from '@/utils/toolUsage'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

type ShowTab = 'board' | 'qr' | 'sos' | 'morse'

const QR_CODE_CANVAS_ID = 'emergencyQrcodeCanvas'
const QR_CODE_SIZE = 320
const MORSE_MAP: Record<string, string> = {
  A: '.-',
  B: '-...',
  C: '-.-.',
  D: '-..',
  E: '.',
  F: '..-.',
  G: '--.',
  H: '....',
  I: '..',
  J: '.---',
  K: '-.-',
  L: '.-..',
  M: '--',
  N: '-.',
  O: '---',
  P: '.--.',
  Q: '--.-',
  R: '.-.',
  S: '...',
  T: '-',
  U: '..-',
  V: '...-',
  W: '.--',
  X: '-..-',
  Y: '-.--',
  Z: '--..',
  '0': '-----',
  '1': '.----',
  '2': '..---',
  '3': '...--',
  '4': '....-',
  '5': '.....',
  '6': '-....',
  '7': '--...',
  '8': '---..',
  '9': '----.',
  ' ': '/'
}

const tabs = [
  { id: 'board', label: '超大字板' },
  { id: 'qr', label: '临时二维码' },
  { id: 'sos', label: '闪屏 SOS' },
  { id: 'morse', label: '摩斯电码' }
] as const

const activeTab = ref<ShowTab>('board')
const boardText = ref('请扫码')
const boardSize = ref(84)
const qrText = ref('')
const qrImage = ref('')
const isFlashing = ref(false)
const flashDark = ref(false)
const morseInput = ref('')

let flashTimer: ReturnType<typeof setInterval> | null = null

const morseOutput = computed(() => {
  const text = morseInput.value.trim().toUpperCase()

  if (!text) {
    return '... --- ...'
  }

  return text
    .split('')
    .map((char) => MORSE_MAP[char] || '?')
    .join(' ')
})

const clearFlashTimer = () => {
  if (flashTimer) {
    clearInterval(flashTimer)
    flashTimer = null
  }
}

const adjustBoardSize = (delta: number) => {
  boardSize.value = Math.min(500, Math.max(12, boardSize.value + delta))
}

const generateQrcode = async () => {
  if (!qrText.value.trim()) {
    toast.show({
      title: '请输入二维码内容',
      icon: 'none'
    })
    return
  }

  try {
    drawQrcode({
      canvasId: QR_CODE_CANVAS_ID,
      width: QR_CODE_SIZE,
      height: QR_CODE_SIZE,
      text: qrText.value,
      colorDark: '#16181d',
      colorLight: '#ffffff',
      correctLevel: 2,
      // 显式传入 ctx，避免 weapp-qrcode 在小程序外访问 wx.createCanvasContext
      ctx: uni.createCanvasContext(QR_CODE_CANVAS_ID)
    })

    qrImage.value = await exportCanvasImage(QR_CODE_CANVAS_ID, QR_CODE_SIZE, QR_CODE_SIZE)
  } catch (error) {
    toast.show({
      title: getErrorMessage(error, '二维码生成失败'),
      icon: 'none'
    })
  }
}

const copyQrText = async () => {
  try {
    await uni.setClipboardData({
      data: qrText.value
    })
  } catch (error) {
    toast.show({
      title: '复制失败',
      icon: 'none'
    })
  }
}

const saveQrImage = async () => {
  if (!qrImage.value) {
    return
  }

  // #ifdef H5
  const link = document.createElement('a')
  link.href = qrImage.value
  link.download = `dm-emergency-qrcode-${Date.now()}.png`
  link.click()
  toast.show({
    title: '已开始下载',
    icon: 'success'
  })
  return
  // #endif

  try {
    await uni.saveImageToPhotosAlbum({
      filePath: qrImage.value
    })
  } catch (error) {
    toast.show({
      title: '保存失败',
      icon: 'none'
    })
  }
}

const toggleFlash = () => {
  if (isFlashing.value) {
    isFlashing.value = false
    flashDark.value = false
    clearFlashTimer()
    return
  }

  isFlashing.value = true
  recordPersonaSignal('emergency-flash-start')
  flashTimer = setInterval(() => {
    flashDark.value = !flashDark.value
  }, 360)
}

watch(activeTab, (value) => {
  if (value !== 'sos' && isFlashing.value) {
    isFlashing.value = false
    flashDark.value = false
    clearFlashTimer()
  }
})

const fillMorseDemo = () => {
  morseInput.value = 'HELP 123'
}

const copyMorse = async () => {
  try {
    await uni.setClipboardData({
      data: morseOutput.value
    })
  } catch (error) {
    toast.show({
      title: '复制失败',
      icon: 'none'
    })
  }
}

onBeforeUnmount(() => {
  clearFlashTimer()
})
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
}

.page-content {
  padding: 30rpx;
}

.tab-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.tab-item {
  padding: 16rpx 20rpx;
  border-radius: $app-radius-md;
  background: $app-surface-muted;
  color: $app-text-secondary;
  font-size: 25rpx;
}

.tab-item.active {
  background: $app-primary-color;
  color: #fff;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 20rpx;
}

.field-spacing {
  margin-bottom: 20rpx;
}

.slider-row,
.action-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.size-btn {
  flex: 1;
}

.action-btn-wrapper {
  flex: 1;
  min-width: 0;
}

.size-text {
  min-width: 140rpx;
  text-align: center;
  font-size: 24rpx;
  color: $app-text-secondary;
}

.board-preview {
  min-height: 360rpx;
  border-radius: $app-radius-lg;
  background: $app-surface-muted;
  color: $app-text-primary;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.25;
  padding: 24rpx;
  word-break: break-all;
  white-space: normal;
  overflow-wrap: break-word;
}

.hidden-canvas {
  position: fixed;
  left: -9999px;
  top: -9999px;
  width: 320px;
  height: 320px;
  opacity: 0;
}

.qr-image {
  width: 360rpx;
  height: 360rpx;
  display: block;
  margin: 20rpx auto;
  border-radius: 24rpx;
  background: $app-surface;
}

.sos-screen {
  height: 360rpx;
  border-radius: 24rpx;
  background: #ef4444;
  color: #fff;
  font-size: 120rpx;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 10rpx;
  margin-bottom: 20rpx;
}

.sos-screen.flashing.dark {
  background: #000000;
}

.morse-output {
  min-height: 180rpx;
  border-radius: $app-radius-md;
  background: $app-surface-muted;
  padding: 22rpx;
  font-size: 28rpx;
  color: $app-text-primary;
  line-height: 1.8;
  word-break: break-all;
  margin-bottom: 20rpx;
}
</style>
