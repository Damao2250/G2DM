<template>
  <view v-if="visible" class="install-prompt" :class="themeClass">
    <view class="install-prompt__copy">
      <text class="install-prompt__title">把 DM工具箱 装到桌面</text>
      <text class="install-prompt__desc">离线可用，打开更快。</text>
    </view>
    <view class="install-prompt__actions">
      <AppButton variant="primary" size="sm" @click="install">安装</AppButton>
      <AppButton variant="ghost" size="sm" @click="dismiss">以后</AppButton>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useTheme } from '@/utils/theme'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const { themeClass } = useTheme()
const visible = ref(false)
let deferredPrompt: BeforeInstallPromptEvent | null = null

const handleBeforeInstallPrompt = (event: Event) => {
  event.preventDefault()
  deferredPrompt = event as BeforeInstallPromptEvent
  visible.value = true
}

const install = async () => {
  if (!deferredPrompt) {
    return
  }

  await deferredPrompt.prompt()
  await deferredPrompt.userChoice
  deferredPrompt = null
  visible.value = false
}

const dismiss = () => {
  visible.value = false
}

onMounted(() => {
  // #ifdef H5
  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  // #endif
})

onUnmounted(() => {
  // #ifdef H5
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
  // #endif
})
</script>

<style lang="scss" scoped>
@use '../styles/theme.scss' as *;

.install-prompt {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: calc(24rpx + env(safe-area-inset-bottom));
  z-index: 9996;
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  background: $app-surface;
  border-radius: $app-radius-lg;
  box-shadow: $app-shadow-card;
}

.install-prompt__copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.install-prompt__title {
  font-size: 26rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.install-prompt__desc {
  font-size: 22rpx;
  color: $app-text-secondary;
}

.install-prompt__actions {
  display: flex;
  gap: 8rpx;
}
</style>
