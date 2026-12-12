<template>
  <view v-if="visible" class="onboarding" :class="themeClass">
    <view class="onboarding__card">
      <view class="onboarding__icon">{{ current.icon }}</view>
      <text class="onboarding__title">{{ current.title }}</text>
      <text class="onboarding__desc">{{ current.desc }}</text>

      <view class="onboarding__dots">
        <view
          v-for="(_, index) in slides"
          :key="index"
          class="onboarding__dot"
          :class="{ active: index === step }"
        />
      </view>

      <AppButton variant="primary" size="lg" block @click="next">
        {{ step === slides.length - 1 ? '开始使用' : '下一步' }}
      </AppButton>

      <text class="onboarding__skip" role="button" aria-label="跳过引导" @click="finish">
        跳过
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { readRaw, writeRaw, STORAGE_KEYS } from '@/utils/storage'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

const slides = [
  {
    icon: '🔒',
    title: '本地优先',
    desc: '所有数据保存在本机，不需要登录，也不会上传。'
  },
  {
    icon: '📌',
    title: '长按排序',
    desc: '首页长按工具卡片即可拖动排序，拖到屏幕边缘会自动滚动。'
  },
  {
    icon: '🌙',
    title: '跟随系统',
    desc: '自动适配浅色/深色模式，也可以在系统设置里手动切换。'
  }
]

const visible = ref(!readRaw(STORAGE_KEYS.onboardingDone, false))
const step = ref(0)
const current = computed(() => slides[step.value])

const finish = () => {
  visible.value = false
  writeRaw(STORAGE_KEYS.onboardingDone, true)
}

const next = () => {
  if (step.value < slides.length - 1) {
    step.value += 1
    return
  }

  finish()
}
</script>

<style lang="scss" scoped>
@use '../styles/theme.scss' as *;

.onboarding {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 9997;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  background: $app-bg-primary;
}

.onboarding__card {
  width: 100%;
  max-width: 560rpx;
  padding: 56rpx 40rpx 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: $app-surface;
  border-radius: $app-radius-xl;
  box-shadow: $app-shadow-card;
}

.onboarding__icon {
  font-size: 96rpx;
  line-height: 1;
}

.onboarding__title {
  margin-top: 28rpx;
  font-size: 40rpx;
  font-weight: 700;
  color: $app-text-primary;
}

.onboarding__desc {
  margin-top: 16rpx;
  font-size: 26rpx;
  line-height: 1.7;
  color: $app-text-secondary;
  text-align: center;
}

.onboarding__dots {
  display: flex;
  gap: 12rpx;
  margin: 36rpx 0 32rpx;
}

.onboarding__dot {
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: $app-border;
  transition:
    width 0.18s ease,
    background 0.18s ease;

  &.active {
    width: 32rpx;
    border-radius: $app-radius-full;
    background: $app-primary-color;
  }
}

.onboarding__skip {
  margin-top: 20rpx;
  padding: 8rpx 16rpx;
  font-size: 24rpx;
  color: $app-text-tertiary;
}
</style>
