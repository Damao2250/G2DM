<template>
  <view
    class="app-textarea"
    :class="{ 'app-textarea--focused': focused, 'app-textarea--disabled': disabled }"
  >
    <textarea
      class="app-textarea__control"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      :cursor-spacing="cursorSpacing"
      :auto-height="autoHeight"
      :style="{ minHeight }"
      placeholder-class="app-textarea__placeholder"
      @input="handleInput"
      @focus="handleFocus"
      @blur="handleBlur"
    />
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'

withDefaults(
  defineProps<{
    modelValue?: string
    placeholder?: string
    disabled?: boolean
    maxlength?: number
    autoHeight?: boolean
    minHeight?: string
    cursorSpacing?: number
  }>(),
  {
    modelValue: '',
    placeholder: '',
    disabled: false,
    maxlength: 1000,
    autoHeight: false,
    minHeight: '200rpx',
    cursorSpacing: 20
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  input: [value: string]
  focus: []
  blur: []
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
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.app-textarea {
  width: 100%;
  padding: 24rpx;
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

.app-textarea__control {
  width: 100%;
  font-size: 28rpx;
  line-height: 1.7;
  color: $app-text-primary;
}

.app-textarea__placeholder {
  color: $app-text-tertiary;
}
</style>
