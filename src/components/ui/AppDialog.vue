<template>
  <view
    v-if="state.visible"
    class="app-dialog"
    :class="themeClass"
    @click="handleMaskClick"
    @touchmove.stop.prevent="noop"
  >
    <view class="app-dialog__panel" @click.stop>
      <view class="app-dialog__body">
        <text v-if="state.title" class="app-dialog__title">{{ state.title }}</text>
        <text class="app-dialog__content">{{ state.content }}</text>
      </view>
      <view class="app-dialog__actions">
        <view
          v-if="state.showCancel"
          class="app-dialog__btn app-dialog__btn--cancel"
          @click="handleCancel"
        >
          {{ state.cancelText }}
        </view>
        <view
          class="app-dialog__btn app-dialog__btn--confirm"
          :style="{ color: state.confirmColor || 'var(--app-primary)' }"
          @click="handleConfirm"
        >
          {{ state.confirmText }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onUnmounted, watch } from 'vue'
import { useTheme } from '@/utils/theme'
import { resolveDialogState, type DialogState } from '@/utils/feedbackStore'

const props = defineProps<{
  state: DialogState
}>()

const { themeClass } = useTheme()

const noop = () => undefined

const setBodyOverflow = (hidden: boolean) => {
  // #ifdef H5
  if (typeof document !== 'undefined') {
    document.body.style.overflow = hidden ? 'hidden' : ''
  }
  // #endif
}

watch(
  () => props.state.visible,
  (visible) => setBodyOverflow(visible),
  { immediate: true }
)

onUnmounted(() => setBodyOverflow(false))

const handleConfirm = () => resolveDialogState(true)
const handleCancel = () => resolveDialogState(false)

const handleMaskClick = () => {
  if (props.state.showCancel) {
    resolveDialogState(false)
  }
}
</script>

<style lang="scss" scoped>
@use '../../styles/theme.scss' as *;

.app-dialog {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(2px);
}

.app-dialog__panel {
  width: 100%;
  max-width: 560rpx;
  overflow: hidden;
  background: $app-surface;
  border-radius: 28rpx;
  box-shadow: 0 24rpx 80rpx rgba(0, 0, 0, 0.24);
  animation: app-dialog-in 0.18s ease-out;
}

.app-dialog__body {
  padding: 40rpx 36rpx 36rpx;
  text-align: center;
}

.app-dialog__title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  line-height: 1.4;
}

.app-dialog__content {
  display: block;
  margin-top: 16rpx;
  font-size: 26rpx;
  line-height: 1.6;
  color: $app-text-secondary;
  white-space: pre-wrap;
}

.app-dialog__actions {
  display: flex;
  border-top: 1rpx solid $app-border;
}

.app-dialog__btn {
  flex: 1;
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 500;
  color: $app-text-primary;

  &:active {
    background: $app-surface-muted;
  }
}

.app-dialog__btn--cancel {
  border-right: 1rpx solid $app-border;
  color: $app-text-secondary;
}

.app-dialog__btn--confirm {
  font-weight: 600;
}

@keyframes app-dialog-in {
  from {
    opacity: 0;
    transform: scale(0.94);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
