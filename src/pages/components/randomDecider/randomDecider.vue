<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="🎴 随机决策助手" subtitle="帮你做出选择" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 模式选择 -->
      <view class="mode-segment">
        <view
          class="mode-option"
          :class="{ active: currentMode === 'decide' }"
          @click="currentMode = 'decide'"
        >
          决策助手
        </view>
        <view
          class="mode-option"
          :class="{ active: currentMode === 'random' }"
          @click="currentMode = 'random'"
        >
          随机选择
        </view>
      </view>

      <!-- 决策助手模式 -->
      <view v-show="currentMode === 'decide'" class="mode-content">
        <view class="section-title">输入选项</view>

        <view class="options-list">
          <view v-for="(_, index) in options" :key="index" class="option-item">
            <AppInput v-model="options[index]" :placeholder="`选项 ${index + 1}`" clearable />
            <view v-if="options.length > 2" class="delete-icon" @click="removeOption(index)">
              <wd-icon name="close" size="24rpx" color="var(--app-text-tertiary)" />
            </view>
          </view>
        </view>

        <view class="button-group">
          <AppButton variant="secondary" size="md" block icon="add" @click="addOption">
            添加选项
          </AppButton>
        </view>

        <!-- 决策结果 -->
        <view v-if="showDecideResult" class="result-section">
          <view class="result-card">
            <view class="result-title">抽签结果</view>
            <view class="lottery-animation" v-if="isSpinning">
              <view class="spinner"></view>
            </view>
            <view v-else class="result-display">
              <text class="result-emoji">🎉</text>
              <text class="result-text">{{ decideResult }}</text>
            </view>
            <AppButton
              v-if="!isSpinning"
              variant="primary"
              size="md"
              icon="refresh"
              @click="startDecide"
            >
              再来一次
            </AppButton>
          </view>
        </view>

        <AppButton
          v-else
          variant="primary"
          size="lg"
          block
          icon="star"
          :disabled="options.filter((o) => o.trim()).length < 2"
          @click="startDecide"
        >
          开始抽签
        </AppButton>
      </view>

      <!-- 随机选择模式 -->
      <view v-show="currentMode === 'random'" class="mode-content">
        <view class="section-title">自定义列表</view>

        <view class="preset-buttons">
          <button class="preset-btn" @click="setPreset('meals')">
            <text class="preset-icon">🍽️</text>
            <text>今天吃什么</text>
          </button>
          <button class="preset-btn" @click="setPreset('colors')">
            <text class="preset-icon">🎨</text>
            <text>颜色选择</text>
          </button>
          <button class="preset-btn" @click="setPreset('times')">
            <text class="preset-icon">⏰</text>
            <text>时间段</text>
          </button>
          <button class="preset-btn" @click="setPreset('people')">
            <text class="preset-icon">👥</text>
            <text>人物选择</text>
          </button>
          <button class="preset-btn" @click="setPreset('poker')">
            <text class="preset-icon">🃏</text>
            <text>扑克选择</text>
          </button>
        </view>

        <view class="input-textarea">
          <textarea
            v-model="randomInput"
            placeholder="输入项目，每行一个(如:早餐、午餐、晚餐)"
            class="textarea-field"
          ></textarea>
        </view>

        <!-- 随机结果 -->
        <view v-if="showRandomResult" class="result-section">
          <view class="result-card">
            <view class="result-title">你的选择是</view>
            <view class="lottery-animation" v-if="isSpinning">
              <view class="spinner"></view>
            </view>
            <view v-else class="result-display">
              <text class="result-emoji">✨</text>
              <text class="result-text">{{ randomResult }}</text>
            </view>
            <AppButton
              v-if="!isSpinning"
              variant="primary"
              size="md"
              icon="refresh"
              @click="startRandom"
            >
              再抽一次
            </AppButton>
          </view>
        </view>

        <AppButton
          v-else
          variant="primary"
          size="lg"
          block
          icon="star"
          :disabled="randomInputItems.length < 2"
          @click="startRandom"
        >
          随机选择
        </AppButton>
      </view>

      <!-- 提示 -->
      <view class="tips-section">
        <view class="tips-title">💡 使用说明</view>
        <view class="tips-content">
          <text class="tip-item"
            >• <text class="tip-label">决策助手</text> - 在多个选项中随机选择一个</text
          >
          <text class="tip-item"
            >• <text class="tip-label">随机选择</text> - 输入自定义项目，随机抽取</text
          >
          <text class="tip-item"
            >• <text class="tip-label">快速决策</text> - 用于"今天吃什么"等日常决策</text
          >
        </view>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  name: 'RandomDecider',
  ...getShareConfig({
    title: '随机决策助手 - DM工具箱',
    path: '/pages/components/randomDecider/randomDecider'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { toast } from '@/utils/feedback'
import { ref, computed } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

const currentMode = ref<'decide' | 'random'>('decide')

// 决策模式
const options = ref(['选项 A', '选项 B'])
const decideResult = ref('')
const showDecideResult = ref(false)

// 随机模式
const randomInput = ref('')
const randomResult = ref('')
const showRandomResult = ref(false)

// 动画状态
const isSpinning = ref(false)

/**
 * 计算随机输入的项目数量
 */
const randomInputItems = computed(() => {
  return randomInput.value
    .split('\n')
    .map((item) => item.trim())
    .filter((item) => item)
})

/**
 * 添加选项
 */
const addOption = () => {
  if (options.value.length < 10) {
    options.value.push('')
  } else {
    toast.show({
      title: '最多添加10个选项',
      icon: 'none'
    })
  }
}

/**
 * 删除选项
 */
const removeOption = (index: number) => {
  if (options.value.length > 2) {
    options.value.splice(index, 1)
  }
}

/**
 * 开始决策
 */
const startDecide = async () => {
  const validOptions = options.value.filter((o) => o.trim())

  if (validOptions.length < 2) {
    toast.show({
      title: '至少需要2个选项',
      icon: 'none'
    })
    return
  }

  isSpinning.value = true
  showDecideResult.value = true

  // 模拟转盘动画
  await new Promise((resolve) => setTimeout(resolve, 1500))

  const randomIndex = Math.floor(Math.random() * validOptions.length)
  decideResult.value = validOptions[randomIndex]
  isSpinning.value = false
}

/**
 * 预设选项
 */
const setPreset = (type: string) => {
  const presets: { [key: string]: string } = {
    meals: '早餐\n午餐\n晚餐\n宵夜\n外卖\n自己做饭',
    colors: '红色\n橙色\n黄色\n绿色\n蓝色\n紫色',
    times: '8点\n10点\n12点\n14点\n16点\n18点',
    people: '小王\n小李\n小张\n小刘\n小赵',
    poker: [
      '♠️黑桃A',
      '♠️黑桃2',
      '♠️黑桃3',
      '♠️黑桃4',
      '♠️黑桃5',
      '♠️黑桃6',
      '♠️黑桃7',
      '♠️黑桃8',
      '♠️黑桃9',
      '♠️黑桃10',
      '♠️黑桃J',
      '♠️黑桃Q',
      '♠️黑桃K',
      '♥️红心A',
      '♥️红心2',
      '♥️红心3',
      '♥️红心4',
      '♥️红心5',
      '♥️红心6',
      '♥️红心7',
      '♥️红心8',
      '♥️红心9',
      '♥️红心10',
      '♥️红心J',
      '♥️红心Q',
      '♥️红心K',
      '♦️方块A',
      '♦️方块2',
      '♦️方块3',
      '♦️方块4',
      '♦️方块5',
      '♦️方块6',
      '♦️方块7',
      '♦️方块8',
      '♦️方块9',
      '♦️方块10',
      '♦️方块J',
      '♦️方块Q',
      '♦️方块K',
      '♣️梅花A',
      '♣️梅花2',
      '♣️梅花3',
      '♣️梅花4',
      '♣️梅花5',
      '♣️梅花6',
      '♣️梅花7',
      '♣️梅花8',
      '♣️梅花9',
      '♣️梅花10',
      '♣️梅花J',
      '♣️梅花Q',
      '♣️梅花K',
      '🃏王牌'
    ].join('\n')
  }

  randomInput.value = presets[type] || ''
}

/**
 * 开始随机选择
 */
const startRandom = async () => {
  const items = randomInput.value
    .split('\n')
    .map((item) => item.trim())
    .filter((item) => item)

  if (items.length < 2) {
    toast.show({
      title: '至少需要2个项目',
      icon: 'none'
    })
    return
  }

  isSpinning.value = true
  showRandomResult.value = true

  // 模拟转盘动画
  await new Promise((resolve) => setTimeout(resolve, 1500))

  const randomIndex = Math.floor(Math.random() * items.length)
  randomResult.value = items[randomIndex]
  isSpinning.value = false
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding: 0 0 40rpx 0;
}

.page-content {
  padding: 30rpx;
}

/* 模式选择 */
.mode-segment {
  display: flex;
  padding: 6rpx;
  margin-bottom: 24rpx;
  background: $app-surface-muted;
  border-radius: $app-radius-full;
}

.mode-option {
  flex: 1;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: $app-radius-full;
  font-size: 26rpx;
  font-weight: 600;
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

/* 模式内容 */
.mode-content {
  animation: fadeIn 0.3s;
  background: $app-surface;
  border-radius: 20rpx;
  padding: 24rpx;
  margin: 0 auto 24rpx auto;
  max-width: 690rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

/* 段落标题 */
.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 24rpx;
  margin-left: 0;
}

/* 选项列表 */
.options-list {
  background: $app-surface-muted;
  border-radius: $app-radius-md;
  padding: 16rpx;
  margin-bottom: 24rpx;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.delete-icon {
  width: 40rpx;
  height: 40rpx;
  flex: 0 0 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $app-surface;
  border-radius: $app-radius-sm;

  &:active {
    background: $app-surface-muted;
  }
}

/* 按钮组 */
.button-group {
  margin-bottom: 24rpx;
}

/* 预设按钮 */
.preset-buttons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6rpx;
  margin-bottom: 24rpx;
}

.preset-btn {
  background: $app-surface;
  border: 1rpx solid $app-border;
  border-radius: $app-radius-md;
  padding: 10rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
  width: 100%;
  box-shadow: $app-shadow-soft;

  &:active {
    background: $app-surface-muted;
  }
}

.preset-icon {
  font-size: 40rpx;
  line-height: 40rpx;
  margin-top: 15rpx;
}

/* 文本域 */
.input-textarea {
  background: $app-surface-muted;
  border-radius: $app-radius-md;
  padding: 16rpx;
  margin-bottom: 24rpx;
}

.textarea-field {
  width: 100%;
  height: 250rpx;
  padding: 12rpx;
  font-size: 28rpx;
  border: 2rpx solid transparent;
  border-radius: $app-radius-md;
  background: $app-surface;
  font-family: monospace;
  resize: none;
  line-height: 1.8;
  overflow-y: auto;
}

/* 结果区域 */
.result-section {
  margin-bottom: 0;
  animation: slideUp 0.4s ease;
}

.result-card {
  background: $app-surface;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
  text-align: center;
}

.result-title {
  font-size: 28rpx;
  color: $app-text-tertiary;
  margin-bottom: 24rpx;
}

.lottery-animation {
  padding: 40rpx 0;
}

.spinner {
  display: inline-block;
  width: 60rpx;
  height: 60rpx;
  border: 6rpx solid $app-surface-muted;
  border-top-color: $app-primary-color;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.result-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 0;
  animation: popIn 0.5s ease;
}

.result-emoji {
  font-size: 60rpx;
}

.result-text {
  font-size: 40rpx;
  font-weight: 600;
  color: $app-text-primary;
  word-break: break-all;
  max-width: 300rpx;
}

/* 提示 */
.tips-section {
  background: $app-surface;
  border-radius: 20rpx;
  padding: 24rpx;
  border-left: 4rpx solid $app-primary-color;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.tips-title {
  font-size: 28rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 16rpx;
}

.tips-content {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.tip-item {
  font-size: 24rpx;
  line-height: 1.6;
  color: $app-text-secondary;
}

.tip-label {
  color: $app-primary-color;
  font-weight: 500;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes popIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
