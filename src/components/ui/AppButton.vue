<template>
  <button
    class="app-btn"
    :class="[
      `app-btn--${variant}`,
      `app-btn--${size}`,
      {
        'app-btn--block': block,
        'app-btn--pill': pill,
        'app-btn--disabled': disabled || loading
      }
    ]"
    :aria-disabled="disabled || loading"
    :aria-label="label || undefined"
    @click="handleClick"
  >
    <view v-if="loading" class="app-btn__spinner" />
    <wd-icon v-else-if="icon" :name="icon" :size="iconSize" />
    <text v-if="!iconOnly" class="app-btn__text"><slot /></text>
  </button>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
    size?: 'sm' | 'md' | 'lg'
    block?: boolean
    pill?: boolean
    disabled?: boolean
    loading?: boolean
    icon?: string
    iconSize?: string
    iconOnly?: boolean
    label?: string
  }>(),
  {
    variant: 'primary',
    size: 'md',
    block: false,
    pill: false,
    disabled: false,
    loading: false,
    icon: '',
    iconSize: '32rpx',
    iconOnly: false,
    label: ''
  }
)

const emit = defineEmits<{
  click: []
}>()

const handleClick = () => {
  if (props.disabled || props.loading) {
    return
  }

  emit('click')
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.app-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  margin: 0;
  padding: 0 32rpx;
  border: none;
  border-radius: $app-radius-md;
  font-weight: 600;
  line-height: 1;
  transition:
    transform 0.18s ease,
    opacity 0.18s ease,
    background 0.18s ease;

  &::after {
    border: none;
  }

  &:active:not(.app-btn--disabled) {
    transform: scale(0.98);
  }
}

.app-btn--sm {
  height: 64rpx;
  padding: 0 24rpx;
  font-size: 24rpx;
  border-radius: $app-radius-sm;
}

.app-btn--md {
  height: 80rpx;
  font-size: 28rpx;
}

.app-btn--lg {
  height: 88rpx;
  font-size: 30rpx;
}

.app-btn--block {
  width: 100%;
}

.app-btn--pill {
  border-radius: $app-radius-full;
}

.app-btn--primary {
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  color: #ffffff;
  box-shadow: 0 8rpx 20rpx rgba(0, 122, 255, 0.24);
}

.app-btn--secondary {
  background: $app-surface-muted;
  color: $app-primary-color;
}

.app-btn--ghost {
  background: transparent;
  color: $app-text-secondary;
}

.app-btn--danger {
  background: $app-danger-color;
  color: #ffffff;
}

.app-btn--success {
  background: linear-gradient(135deg, $app-success-color 0%, #30d158 100%);
  color: #ffffff;
  box-shadow: 0 8rpx 20rpx rgba(52, 199, 89, 0.24);
}

.app-btn--disabled {
  opacity: 0.5;
  pointer-events: none;
}

.app-btn__text {
  font-size: inherit;
  font-weight: inherit;
  color: inherit;
}

.app-btn__spinner {
  width: 28rpx;
  height: 28rpx;
  border: 3rpx solid rgba(255, 255, 255, 0.4);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: app-btn-spin 0.8s linear infinite;
}

@keyframes app-btn-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
