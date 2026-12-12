<template>
  <view v-if="state.visible" class="app-toast" :class="themeClass">
    <view class="app-toast__box">
      <view v-if="state.type === 'loading'" class="app-toast__spinner" />
      <wd-icon v-else :name="iconName" size="48rpx" :color="iconColor" />
      <text class="app-toast__text">{{ state.title }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from '@/utils/theme'
import type { ToastState } from '@/utils/feedbackStore'

const props = defineProps<{
  state: ToastState
}>()

const { themeClass } = useTheme()

const iconName = computed(() => {
  switch (props.state.type) {
    case 'success':
      return 'check-circle-filled'
    case 'error':
      return 'error-circle-filled'
    default:
      return 'info-circle-filled'
  }
})

const iconColor = computed(() => {
  switch (props.state.type) {
    case 'success':
      return '#34c759'
    case 'error':
      return '#ff3b30'
    default:
      return '#007aff'
  }
})
</script>

<style lang="scss" scoped>
@use '../../styles/theme.scss' as *;

.app-toast {
  position: fixed;
  inset: 0;
  z-index: 9998;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.app-toast__box {
  min-width: 220rpx;
  max-width: 520rpx;
  padding: 32rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  background: rgba(28, 28, 30, 0.88);
  border-radius: 28rpx;
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.24);
  backdrop-filter: blur(20px);
}

.app-toast__text {
  font-size: 26rpx;
  line-height: 1.5;
  color: #ffffff;
  text-align: center;
}

.app-toast__spinner {
  width: 44rpx;
  height: 44rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.24);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: app-toast-spin 0.8s linear infinite;
}

@keyframes app-toast-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
