<template>
  <view class="card" :class="cardClass">
    <view class="card-header">
      <view class="card-icon">{{ icon }}</view>
      <view class="card-info">
        <view class="card-title">{{ title }}</view>
        <view class="card-desc">{{ desc }}</view>
      </view>
    </view>

    <view class="input-group">
      <textarea v-model="localInput" class="code-input" placeholder="请输入内容..." auto-height />
      <view class="char-stats">
        <text class="stat-item">字符 {{ localInput.length }}</text>
        <text class="stat-item">字节 {{ getByteLength(localInput) }}</text>
      </view>
    </view>

    <view class="action-buttons">
      <view class="action-btn-wrapper">
        <AppButton variant="primary" size="md" block @click="$emit('convert')">转换</AppButton>
      </view>
      <view class="action-btn-wrapper">
        <AppButton variant="secondary" size="md" block @click="$emit('clear')">清空</AppButton>
      </view>
    </view>

    <view v-if="outputValue" class="result-container">
      <view class="result-label">转换结果</view>
      <view class="text-display" selectable user-select>{{ outputValue }}</view>
      <view class="result-stats">
        <text class="stat-item">字符 {{ outputValue.length }}</text>
        <text class="stat-item">字节 {{ getByteLength(outputValue) }}</text>
      </view>
      <view class="button-group">
        <AppButton variant="primary" size="md" block @click="$emit('copy')">复制结果</AppButton>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'

interface Props {
  title: string
  desc: string
  icon: string
  cardClass?: string
  inputValue: string
  outputValue: string
}

interface Emits {
  (e: 'update:input', value: string): void
  (e: 'convert'): void
  (e: 'copy'): void
  (e: 'clear'): void
}

const props = withDefaults(defineProps<Props>(), {
  cardClass: ''
})

const emit = defineEmits<Emits>()

const localInput = ref(props.inputValue)

watch(
  () => props.inputValue,
  (newVal) => {
    localInput.value = newVal
  }
)

watch(localInput, (newVal) => {
  emit('update:input', newVal)
})

const getByteLength = (str: string): number => {
  let byteLength = 0
  for (let i = 0; i < str.length; i++) {
    const charCode = str.charCodeAt(i)
    if (charCode <= 0x7f) {
      byteLength += 1
    } else if (charCode <= 0x7ff) {
      byteLength += 2
    } else if (charCode <= 0xffff) {
      byteLength += 3
    } else {
      byteLength += 4
    }
  }
  return byteLength
}
</script>

<style lang="scss" scoped>
@use '../../styles/theme.scss' as *;

.card {
  background: $app-surface;
  border: 1rpx solid $app-border;
  border-radius: $app-radius-lg;
  padding: 28rpx;
  margin-bottom: $app-spacing-md;
  box-shadow: $app-shadow-soft;
}

.card-header {
  display: flex;
  align-items: flex-start;
  gap: 18rpx;
  margin-bottom: 24rpx;
}

.card-icon {
  width: 72rpx;
  height: 72rpx;
  flex: 0 0 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, $app-primary-color 0%, #5ac8fa 100%);
  border-radius: 20rpx;
  box-shadow: 0 8rpx 18rpx rgba(0, 122, 255, 0.22);
  font-size: 34rpx;
  line-height: 1;
}

.card-info {
  flex: 1;
  min-width: 0;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.card-desc {
  margin-top: 4rpx;
  font-size: 24rpx;
  line-height: 1.5;
  color: $app-text-secondary;
}

.input-group {
  margin-bottom: 24rpx;
}

.code-input {
  width: 100%;
  min-height: 180rpx;
  padding: 24rpx;
  background: $app-surface-muted;
  border: none;
  border-radius: $app-radius-md;
  font-size: 26rpx;
  line-height: 1.6;
  color: $app-text-primary;
  font-family: $app-font-mono;
}

.char-stats,
.result-stats {
  display: flex;
  gap: 24rpx;
  margin-top: 12rpx;
  font-size: 22rpx;
  color: $app-text-secondary;
}

.action-buttons {
  display: flex;
  gap: 16rpx;
}

.action-btn-wrapper {
  flex: 1;
  min-width: 0;
}

.result-container {
  margin-top: 28rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid $app-border;
}

.result-label {
  font-size: 24rpx;
  font-weight: 600;
  color: $app-text-secondary;
  margin-bottom: 12rpx;
}

.text-display {
  padding: 20rpx;
  background: $app-surface-muted;
  border: none;
  border-radius: $app-radius-md;
  font-size: 26rpx;
  line-height: 1.6;
  color: $app-text-primary;
  word-break: break-all;
  max-height: 800rpx;
  overflow-y: auto;
  font-family: $app-font-mono;
}

.button-group {
  margin-top: 20rpx;
}
</style>
