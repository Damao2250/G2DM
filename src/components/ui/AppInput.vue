<template>
  <view
    class="app-input"
    :class="{ 'app-input--focused': focused, 'app-input--disabled': disabled }"
  >
    <wd-icon v-if="prefixIcon" :name="prefixIcon" size="32rpx" color="var(--app-text-tertiary)" />
    <input
      class="app-input__control"
      :value="modelValue"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      :cursor-spacing="cursorSpacing"
      :style="{ textAlign }"
      placeholder-class="app-input__placeholder"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
      @confirm="handleConfirm"
    />
    <view
      v-if="clearable && modelValue"
      class="app-input__clear"
      role="button"
      aria-label="清空输入"
      @click="clear"
    >
      <wd-icon name="close" size="24rpx" color="var(--app-text-tertiary)" />
    </view>
    <view v-if="$slots.suffix" class="app-input__suffix">
      <slot name="suffix" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    modelValue?: string | number
    placeholder?: string
    type?: 'text' | 'number' | 'digit' | 'idcard' | 'tel' | 'safe-password' | 'nickname'
    disabled?: boolean
    maxlength?: number
    clearable?: boolean
    prefixIcon?: string
    textAlign?: 'left' | 'center' | 'right'
    cursorSpacing?: number
  }>(),
  {
    modelValue: '',
    placeholder: '',
    type: 'text',
    disabled: false,
    maxlength: 140,
    clearable: false,
    prefixIcon: '',
    textAlign: 'left',
    cursorSpacing: 20
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  input: [value: string]
  focus: []
  blur: []
  confirm: [value: string]
}>()

const focused = ref(false)

const handleInput = (event: Event) => {
  const value = (event as unknown as { detail: { value: string } }).detail.value
  emit('update:modelValue', value)
  emit('input', value)
}

const handleFocus = () => {
  focused.value = true
  emit('focus')
}

const handleBlur = () => {
  focused.value = false
  emit('blur')
}

const handleConfirm = (event: Event) => {
  const value = (event as unknown as { detail: { value: string } }).detail.value
  emit('confirm', value)
}

const clear = () => {
  emit('update:modelValue', '')
  emit('input', '')
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.app-input {
  display: flex;
  align-items: center;
  gap: 12rpx;
  width: 100%;
  height: 88rpx;
  padding: 0 24rpx;
  background: $app-surface-muted;
  border: 2rpx solid transparent;
  border-radius: $app-radius-md;
  transition:
    border-color 0.18s ease,
    background 0.18s ease;

  &--focused {
    border-color: $app-primary-color;
    background: $app-surface;
  }

  &--disabled {
    opacity: 0.5;
  }
}

.app-input__control {
  flex: 1;
  height: 100%;
  min-width: 0;
  font-size: 28rpx;
  color: $app-text-primary;
}

.app-input__placeholder {
  color: $app-text-tertiary;
}

.app-input__clear {
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(118, 118, 128, 0.12);
}

.app-input__suffix {
  flex: 0 0 auto;
  font-size: 24rpx;
  color: $app-text-tertiary;
}
</style>
