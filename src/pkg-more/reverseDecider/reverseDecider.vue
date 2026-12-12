<template>
  <view class="container" :class="themeClass">
    <PageHeader title="🪓 反向决策器" subtitle="不替你选，而是一轮轮淘汰到只剩一个答案" />

    <view class="page-content">
      <AppCard padding="lg">
        <view class="card-title">候选项</view>
        <AppTextarea
          v-model="optionsText"
          placeholder="每行一个选项，也支持逗号或 / 分隔，例如：火锅 / 烤肉 / 寿司 / 麻辣烫"
        />
        <view class="action-row">
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block @click="startDecider"
              >开始淘汰</AppButton
            >
          </view>
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block @click="eliminateOne"
              >继续淘汰</AppButton
            >
          </view>
          <view class="action-btn-wrapper">
            <AppButton variant="danger" size="sm" block @click="resetDecider">重置</AppButton>
          </view>
        </view>
      </AppCard>

      <AppCard v-if="remainingOptions.length > 0" padding="lg">
        <view class="card-title">当前剩余</view>
        <view class="options-list">
          <view v-for="option in remainingOptions" :key="option" class="option-chip">
            {{ option }}
          </view>
        </view>
      </AppCard>

      <view v-if="winner" class="result-card">
        <text class="result-label">最后留下的是</text>
        <text class="result-value">{{ winner }}</text>
        <text class="result-desc">如果看到它时你突然松了一口气，说明你本来就更想选这个。</text>
        <view class="action-row">
          <view class="action-btn-wrapper">
            <AppButton variant="secondary" size="sm" block @click="copyResult">复制结果</AppButton>
          </view>
          <view class="action-btn-wrapper">
            <AppButton variant="primary" size="sm" block @click="resetDecider">再来一次</AppButton>
          </view>
        </view>
      </view>

      <AppCard v-if="history.length > 0" padding="lg">
        <view class="card-title">淘汰记录</view>
        <view v-for="item in history" :key="item.label" class="history-item">
          <text class="history-title">淘汰 {{ item.label }}</text>
          <text class="history-desc">{{ item.reason }}</text>
        </view>
      </AppCard>
    </view>
    <FeedbackHost />
  </view>
</template>

<route lang="json5">
{
  style: {
    navigationBarTitleText: '反向决策器'
  }
}
</route>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '反向决策器 - DM工具箱',
    path: '/pkg-more/reverseDecider/reverseDecider'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { toast } from '@/utils/feedback'
import { computed, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import { recordPersonaSignal } from '@/utils/toolUsage'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

interface HistoryItem {
  label: string
  reason: string
}

const eliminationReasons = [
  '它在最后关头没能给你足够强的心动感。',
  '看起来并不差，但也没强到让你立刻拍板。',
  '你并没有真的想坚持它，只是暂时还没删掉。',
  '在剩余选项面前，它的吸引力略微落后了一点。'
]

const optionsText = ref('')
const remainingOptions = ref<string[]>([])
const history = ref<HistoryItem[]>([])

const winner = computed(() => {
  return remainingOptions.value.length === 1 ? remainingOptions.value[0] : ''
})

const parseOptions = () => {
  return Array.from(
    new Set(
      optionsText.value
        .split('\n')
        .flatMap((line) => line.split(/[，,／/]/))
        .map((item) => item.trim())
        .filter(Boolean)
    )
  )
}

const startDecider = () => {
  const parsedOptions = parseOptions()

  if (parsedOptions.length < 2) {
    toast.show({
      title: '至少需要两个选项',
      icon: 'none'
    })
    return
  }

  remainingOptions.value = parsedOptions
  history.value = []
}

const eliminateOne = () => {
  if (remainingOptions.value.length === 0) {
    startDecider()
    return
  }

  if (remainingOptions.value.length === 1) {
    toast.show({
      title: '已经只剩最后一个了',
      icon: 'none'
    })
    return
  }

  const nextOptions = [...remainingOptions.value]
  const removedIndex = Math.floor(Math.random() * nextOptions.length)
  const [removed] = nextOptions.splice(removedIndex, 1)

  remainingOptions.value = nextOptions
  history.value.unshift({
    label: removed,
    reason: eliminationReasons[Math.floor(Math.random() * eliminationReasons.length)]
  })

  if (nextOptions.length === 1) {
    recordPersonaSignal('reverse-decider-finish', String(parseOptions().length))
  }
}

const resetDecider = () => {
  remainingOptions.value = []
  history.value = []
}

const copyResult = async () => {
  if (!winner.value) {
    return
  }

  try {
    await uni.setClipboardData({
      data: `反向决策器结果：${winner.value}`
    })
  } catch (error) {
    toast.show({
      title: '复制失败',
      icon: 'none'
    })
  }
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
}

.page-content {
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.result-card {
  border-radius: $app-radius-lg;
  padding: 28rpx;
  box-shadow: $app-shadow-soft;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 20rpx;
}

.action-row {
  display: flex;
  gap: 16rpx;
  margin-top: 20rpx;
}

.action-btn-wrapper {
  flex: 1;
  min-width: 0;
}

.options-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.option-chip {
  padding: 16rpx 20rpx;
  border-radius: $app-radius-full;
  background: $app-surface-muted;
  color: $app-primary-color;
  font-size: 25rpx;
}

.result-card {
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  color: #fff;
}

.result-label {
  display: block;
  font-size: 26rpx;
  opacity: 0.92;
}

.result-value {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  margin: 18rpx 0 12rpx;
}

.result-desc {
  display: block;
  font-size: 24rpx;
  line-height: 1.8;
}

.history-item {
  padding: 16rpx 0;
  border-bottom: 1px solid $app-border;
}

.history-item:last-child {
  border-bottom: none;
}

.history-title {
  display: block;
  font-size: 26rpx;
  color: $app-text-primary;
}

.history-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: $app-text-tertiary;
  line-height: 1.7;
}
</style>
