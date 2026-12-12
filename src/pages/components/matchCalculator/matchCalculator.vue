<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="💑 配对缘分计算" subtitle="测测你们的匹配度" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 输入区域 -->
      <view class="input-section">
        <AppCard padding="lg">
          <view class="input-item">
            <text class="input-label">你的名字</text>
            <AppInput v-model="yourName" placeholder="请输入名字" :maxlength="10" clearable />
          </view>

          <view class="divider"></view>

          <view class="input-item">
            <text class="input-label">TA的名字</text>
            <AppInput v-model="theirName" placeholder="请输入名字" :maxlength="10" clearable />
          </view>

          <AppButton
            class="submit-btn"
            variant="primary"
            size="lg"
            block
            :icon="showResult ? 'refresh' : 'star'"
            :disabled="!yourName || !theirName"
            @click="calculateMatch"
          >
            {{ showResult ? '重新测试' : '开始测试' }}
          </AppButton>
        </AppCard>
      </view>

      <!-- 结果展示 -->
      <view v-if="showResult" class="result-section">
        <!-- 缘分等级 -->
        <view class="match-card">
          <view class="match-header">
            <text class="match-label">缘分指数</text>
            <text class="match-value">{{ matchScore }}%</text>
          </view>

          <!-- 进度条 -->
          <view class="progress-bar">
            <view class="progress-fill" :style="{ width: matchScore + '%' }"></view>
          </view>

          <!-- 评级 -->
          <view class="rating">
            <text class="rating-text">{{ ratingText }}</text>
            <text class="rating-emoji">{{ ratingEmoji }}</text>
          </view>

          <!-- 配对建议 -->
          <view class="advice">
            <text>{{ adviceText }}</text>
          </view>
        </view>

        <!-- 详细分析 -->
        <view class="analysis-card">
          <view class="analysis-title">详细分析</view>
          <view class="analysis-item">
            <text class="analysis-label">姓名笔画</text>
            <view class="analysis-content">
              <view class="mini-progress">
                <view class="mini-fill" :style="{ width: strokeScore + '%' }"></view>
              </view>
              <text class="analysis-value">{{ strokeScore }}%</text>
            </view>
          </view>
          <view class="analysis-item">
            <text class="analysis-label">五行搭配</text>
            <view class="analysis-content">
              <view class="mini-progress">
                <view class="mini-fill" :style="{ width: wuxingScore + '%' }"></view>
              </view>
              <text class="analysis-value">{{ wuxingScore }}%</text>
            </view>
          </view>
          <view class="analysis-item">
            <text class="analysis-label">音韵和谐</text>
            <view class="analysis-content">
              <view class="mini-progress">
                <view class="mini-fill" :style="{ width: soundScore + '%' }"></view>
              </view>
              <text class="analysis-value">{{ soundScore }}%</text>
            </view>
          </view>
          <view class="analysis-item">
            <text class="analysis-label">字义搭配</text>
            <view class="analysis-content">
              <view class="mini-progress">
                <view class="mini-fill" :style="{ width: meaningScore + '%' }"></view>
              </view>
              <text class="analysis-value">{{ meaningScore }}%</text>
            </view>
          </view>
        </view>

        <!-- 名字对比 -->
        <view class="names-card">
          <view class="names-title">你们的名字</view>
          <view class="names-display">
            <view class="name-box">
              <text class="name-label">你</text>
              <text class="name-value">{{ yourName }}</text>
            </view>
            <view class="heart">💕</view>
            <view class="name-box">
              <text class="name-label">TA</text>
              <text class="name-value">{{ theirName }}</text>
            </view>
          </view>
        </view>

        <!-- 分享提示 -->
        <view class="share-tips">
          <text class="tips-icon">👇</text>
          <text class="tips-text">向下滑动可分享此结果</text>
        </view>
      </view>

      <!-- 使用提示 -->
      <view class="tips-section" v-if="!showResult">
        <view class="tips-title">💡 说明</view>
        <view class="tips-content">
          <text class="tip-item">• 此工具为娱乐性工具，仅供参考</text>
          <text class="tip-item">• 缘分指数根据姓名笔画、五行、音韵综合计算</text>
          <text class="tip-item">• 结果仅代表名字的搭配程度，不代表真实关系</text>
          <text class="tip-item">• 可分享给朋友一起试试</text>
        </view>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  name: 'MatchCalculator',
  ...getShareConfig({
    title: '配对缘分计算 - DM工具箱',
    path: '/pages/components/matchCalculator/matchCalculator'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { ref, computed } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

const yourName = ref('')
const theirName = ref('')
const showResult = ref(false)

const strokeScore = ref(0)
const wuxingScore = ref(0)
const soundScore = ref(0)
const meaningScore = ref(0)

const matchScore = computed(() => {
  return Math.round(
    (strokeScore.value + wuxingScore.value + soundScore.value + meaningScore.value) / 4
  )
})

const ratingText = computed(() => {
  if (matchScore.value >= 90) return '天生一对'
  if (matchScore.value >= 80) return '非常般配'
  if (matchScore.value >= 70) return '很好搭配'
  if (matchScore.value >= 60) return '相当不错'
  if (matchScore.value >= 50) return '有些相合'
  return '缘分有限'
})

const ratingEmoji = computed(() => {
  if (matchScore.value >= 90) return '💑'
  if (matchScore.value >= 80) return '💕'
  if (matchScore.value >= 70) return '😍'
  if (matchScore.value >= 60) return '😊'
  if (matchScore.value >= 50) return '🤔'
  return '😅'
})

const adviceText = computed(() => {
  if (matchScore.value >= 90) return '你们的名字搭配完美，简直就是天生一对！'
  if (matchScore.value >= 80) return '绝佳的搭配！名字里充满了你们的缘分。'
  if (matchScore.value >= 70) return '配对得相当不错，这样的组合很和谐。'
  if (matchScore.value >= 60) return '搭配还是不错的，有不少共通之处。'
  if (matchScore.value >= 50) return '虽然有些差异，但也能找到共同点。'
  return '缘分还需要时间来证明呢，加油！'
})

/**
 * 计算字符串的哈希值
 * 用于生成伪随机的分值
 */
const getHashScore = (str: string): number => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash |= 0 // 强制转为 32 位整数
  }
  return Math.abs(hash)
}

/**
 * 计算字符串笔画分
 */
const calculateStrokeScore = (): number => {
  const combined = yourName.value + theirName.value
  const hash = getHashScore(combined)
  const baseScore = (hash % 40) + 60 // 60-100分
  return baseScore
}

/**
 * 计算五行搭配分
 */
const calculateWuxingScore = (): number => {
  const combined = yourName.value + theirName.value
  const hash = getHashScore(combined + 'wuxing')
  const baseScore = (hash % 40) + 60
  return baseScore
}

/**
 * 计算音韵和谐分
 */
const calculateSoundScore = (): number => {
  const combined = yourName.value + theirName.value
  const hash = getHashScore(combined + 'sound')

  // 检查字符重合（近似音韵加分）
  let soundBonus = 0
  for (let i = 0; i < yourName.value.length; i++) {
    for (let j = 0; j < theirName.value.length; j++) {
      if (yourName.value[i] === theirName.value[j]) {
        soundBonus += 5
      }
    }
  }

  const baseScore = (hash % 40) + 60
  return Math.min(100, baseScore + soundBonus)
}

/**
 * 计算字义搭配分
 */
const calculateMeaningScore = (): number => {
  const combined = yourName.value + theirName.value
  const hash = getHashScore(combined + 'meaning')
  const baseScore = (hash % 40) + 60
  return baseScore
}

const calculateMatch = () => {
  strokeScore.value = calculateStrokeScore()
  wuxingScore.value = calculateWuxingScore()
  soundScore.value = calculateSoundScore()
  meaningScore.value = calculateMeaningScore()

  showResult.value = true

  // 滚动到结果位置
  setTimeout(() => {
    uni.pageScrollTo({
      scrollTop: 300,
      duration: 300
    })
  }, 100)
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: linear-gradient(135deg, $app-bg-primary 0%, $app-bg-primary 100%);
  padding: 0 0 40rpx 0;
}

.page-content {
  padding: 30rpx;
}

/* 输入区域 */
.input-section {
  margin-bottom: 30rpx;
}

.input-item {
  margin-bottom: 20rpx;

  &:last-of-type {
    margin-bottom: 0;
  }
}

.input-label {
  display: block;
  font-size: 28rpx;
  color: $app-text-secondary;
  font-weight: 500;
  margin-bottom: 12rpx;
}

.divider {
  height: 2rpx;
  background: linear-gradient(90deg, transparent, $app-border, transparent);
  margin: 24rpx 0;
}

.submit-btn {
  margin-top: 24rpx;
}

/* 结果区域 */
.result-section {
  animation: slideUp 0.4s ease;
}

.match-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 40rpx 30rpx;
  margin-bottom: 24rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
  text-align: center;
}

.match-header {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.match-label {
  font-size: 28rpx;
  color: $app-text-tertiary;
}

.match-value {
  font-size: 56rpx;
  font-weight: 600;
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.progress-bar {
  width: 100%;
  height: 16rpx;
  background: $app-surface-muted;
  border-radius: 8rpx;
  overflow: hidden;
  margin-bottom: 24rpx;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, $app-primary-color 0%, $app-primary-dark 100%);
  border-radius: 8rpx;
  transition: width 0.6s ease;
}

.rating {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  margin-bottom: 20rpx;
}

.rating-emoji {
  font-size: 48rpx;
}

.rating-text {
  font-size: 36rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.advice {
  font-size: 28rpx;
  color: $app-text-secondary;
  line-height: 1.6;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid $app-surface-muted;
}

/* 详细分析 */
.analysis-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.analysis-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 20rpx;
  padding-bottom: 16rpx;
  border-bottom: 2rpx solid $app-surface-muted;
}

.analysis-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18rpx 0;
  border-bottom: 1rpx solid $app-bg-primary;
  gap: 16rpx;

  &:last-child {
    border-bottom: none;
  }
}

.analysis-label {
  font-size: 28rpx;
  color: $app-text-secondary;
  min-width: 70rpx;
}

.analysis-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.mini-progress {
  flex: 1;
  height: 8rpx;
  background: $app-surface-muted;
  border-radius: 4rpx;
  overflow: hidden;
}

.mini-fill {
  height: 100%;
  background: linear-gradient(90deg, $app-primary-color 0%, $app-primary-dark 100%);
  border-radius: 4rpx;
  transition: width 0.6s ease;
}

.analysis-value {
  font-size: 28rpx;
  font-weight: 600;
  color: $app-primary-dark;
  min-width: 45rpx;
  text-align: right;
}

/* 名字展示 */
.names-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.names-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 24rpx;
  text-align: center;
}

.names-display {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
}

.name-box {
  flex: 1;
  padding: 20rpx;
  background: $app-bg-primary;
  border-radius: 20rpx;
  text-align: center;
  border: 2rpx solid #e0e8ff;
}

.name-label {
  display: block;
  font-size: 24rpx;
  color: $app-text-tertiary;
  margin-bottom: 8rpx;
}

.name-value {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: $app-primary-color;
}

.heart {
  font-size: 48rpx;
  animation: heartBeat 1.2s infinite;
}

/* 分享提示 */
.share-tips {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 20rpx 0;
  font-size: 26rpx;
  color: $app-text-tertiary;
}

.tips-icon {
  font-size: 28rpx;
  animation: bounce 1.5s infinite;
}

/* 说明 */
.tips-section {
  background: $app-surface;
  border-radius: 20rpx;
  padding: 24rpx;
  border-left: 4rpx solid $app-primary-dark;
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

@keyframes heartBeat {
  0%,
  100% {
    transform: scale(1);
  }
  25% {
    transform: scale(1.2);
  }
  50% {
    transform: scale(1);
  }
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(4rpx);
  }
}
</style>
