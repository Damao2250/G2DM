<template>
  <view
    class="app-card"
    :class="[`app-card--${variant}`, `app-card--padding-${padding}`]"
    @click="handleClick"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'default' | 'muted' | 'flat'
    padding?: 'none' | 'sm' | 'md' | 'lg'
  }>(),
  {
    variant: 'default',
    padding: 'md'
  }
)

const emit = defineEmits<{
  click: []
}>()

const handleClick = () => {
  emit('click')
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.app-card {
  position: relative;
  border-radius: $app-radius-lg;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;

  &--default {
    background: $app-surface;
    border: 1rpx solid $app-border;
    box-shadow: $app-shadow-soft;
  }

  &--muted {
    background: $app-surface-muted;
    border: none;
    box-shadow: none;
  }

  &--flat {
    background: $app-surface;
    border: 1rpx solid $app-border;
    box-shadow: none;
  }

  &--padding-none {
    padding: 0;
  }

  &--padding-sm {
    padding: 20rpx;
  }

  &--padding-md {
    padding: 28rpx;
  }

  &--padding-lg {
    padding: 32rpx;
  }
}
</style>
