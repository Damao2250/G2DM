<template>
  <view class="container" :class="themeClass">
    <PageHeader title="🎨 设计系统" subtitle="组件、主题与颜色预览" />

    <view class="page-content">
      <view class="section">
        <view class="section-title">主题</view>
        <AppCard padding="lg">
          <view class="theme-row">
            <text class="theme-label">当前模式</text>
            <view class="theme-segment">
              <view
                v-for="option in themeOptions"
                :key="option.value"
                class="theme-option"
                :class="{ active: themeMode === option.value }"
                @click="setThemeMode(option.value)"
              >
                {{ option.label }}
              </view>
            </view>
          </view>
        </AppCard>
      </view>

      <view class="section">
        <view class="section-title">按钮</view>
        <AppCard padding="lg">
          <view class="preview-row">
            <AppButton variant="primary">主要</AppButton>
            <AppButton variant="secondary">次要</AppButton>
            <AppButton variant="ghost">幽灵</AppButton>
            <AppButton variant="danger">危险</AppButton>
            <AppButton variant="success">成功</AppButton>
          </view>

          <view class="preview-row">
            <AppButton size="sm">小号</AppButton>
            <AppButton size="md">中号</AppButton>
            <AppButton size="lg">大号</AppButton>
          </view>

          <view class="preview-row">
            <AppButton icon="star">带图标</AppButton>
            <AppButton icon="refresh" loading>加载中</AppButton>
            <AppButton disabled>禁用</AppButton>
            <AppButton pill>胶囊</AppButton>
            <AppButton icon="add" icon-only pill label="添加" />
          </view>

          <AppButton block>通栏按钮</AppButton>
        </AppCard>
      </view>

      <view class="section">
        <view class="section-title">输入框 <FeedbackHost /> </view>
        <AppCard padding="lg">
          <view class="preview-stack">
            <AppInput v-model="inputValue" placeholder="默认输入框" />
            <AppInput v-model="inputValue" placeholder="带清空" clearable />
            <AppInput v-model="inputValue" placeholder="带前缀" prefix-icon="search" />
            <AppInput v-model="inputValue" placeholder="带后缀">
              <template #suffix>元</template>
            </AppInput>
            <AppInput v-model="inputValue" placeholder="禁用" disabled />
            <AppInput v-model="inputValue" placeholder="居中" text-align="center" />
          </view>
        </AppCard>
      </view>

      <view class="section">
        <view class="section-title">多行输入</view>
        <AppCard padding="lg">
          <view class="preview-stack">
            <AppTextarea v-model="textareaValue" placeholder="默认多行输入" />
            <AppTextarea v-model="textareaValue" placeholder="禁用" disabled />
          </view>
        </AppCard>
      </view>

      <view class="section">
        <view class="section-title">卡片</view>
        <view class="preview-stack">
          <AppCard padding="md">
            <text class="preview-text">默认卡片</text>
          </AppCard>
          <AppCard variant="muted" padding="md">
            <text class="preview-text">弱化卡片</text>
          </AppCard>
          <AppCard variant="flat" padding="md">
            <text class="preview-text">扁平卡片</text>
          </AppCard>
          <AppCard padding="md" @click="onCardClick">
            <text class="preview-text">可点击卡片</text>
          </AppCard>
        </view>
      </view>

      <view class="section">
        <view class="section-title">颜色</view>
        <AppCard padding="lg">
          <view class="color-grid">
            <view v-for="color in colors" :key="color.name" class="color-item">
              <view class="color-swatch" :style="{ background: color.value }" />
              <text class="color-name">{{ color.name }}</text>
            </view>
          </view>
        </AppCard>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { toast } from '@/utils/feedback'
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import { useTheme, type ThemeMode } from '@/utils/theme'

const { themeClass, themeMode, setThemeMode } = useTheme()

const inputValue = ref('')
const textareaValue = ref('')

const themeOptions: Array<{ label: string; value: ThemeMode }> = [
  { label: '跟随系统', value: 'system' },
  { label: '浅色', value: 'light' },
  { label: '深色', value: 'dark' }
]

const colors = [
  { name: 'Primary', value: 'var(--app-primary)' },
  { name: 'Success', value: 'var(--app-success)' },
  { name: 'Warning', value: 'var(--app-warning)' },
  { name: 'Danger', value: 'var(--app-danger)' },
  { name: 'Surface', value: 'var(--app-surface)' },
  { name: 'Muted', value: 'var(--app-surface-muted)' },
  { name: 'Border', value: 'var(--app-border)' },
  { name: 'Text', value: 'var(--app-text-primary)' }
]

const onCardClick = () => {
  toast.show({
    title: '卡片被点击',
    icon: 'none'
  })
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
}

.page-content {
  padding: 24rpx 32rpx 40rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.section-title {
  font-size: 28rpx;
  font-weight: 600;
  color: $app-text-secondary;
  margin-bottom: 12rpx;
}

.preview-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.preview-stack {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.preview-text {
  font-size: 28rpx;
  color: $app-text-primary;
}

.theme-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.theme-label {
  font-size: 28rpx;
  color: $app-text-primary;
}

.theme-segment {
  display: flex;
  padding: 4rpx;
  background: $app-surface-muted;
  border-radius: $app-radius-full;
}

.theme-option {
  padding: 8rpx 18rpx;
  border-radius: $app-radius-full;
  font-size: 24rpx;
  color: $app-text-secondary;
  transition:
    background 0.18s ease,
    color 0.18s ease;

  &.active {
    background: $app-surface;
    color: $app-text-primary;
    box-shadow: $app-shadow-hard-sm;
  }
}

.color-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
}

.color-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.color-swatch {
  width: 100%;
  height: 64rpx;
  border-radius: $app-radius-md;
  border: 1rpx solid $app-border;
}

.color-name {
  font-size: 20rpx;
  color: $app-text-tertiary;
}
</style>
