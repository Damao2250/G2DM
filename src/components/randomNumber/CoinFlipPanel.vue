<template>
  <!-- 功能2: 抛硬币 -->
  <view class="card coin-card">
    <view class="card-title">🪙 抛硬币</view>

    <view class="coin-container" @click="flipCoin">
      <view class="coin" :class="{ flipping: isFlipping, [coinResult]: !isFlipping }">
        <view class="coin-face coin-heads">
          <text class="coin-text">正面</text>
        </view>
        <view class="coin-face coin-tails">
          <text class="coin-text">反面</text>
        </view>
      </view>
    </view>

    <view class="coin-result" :class="{ visible: coinResult && !isFlipping }">
      {{ coinResult ? (coinResult === 'heads' ? '🎊 正面' : '🎉 反面') : '\u00A0' }}
    </view>

    <AppButton
      variant="primary"
      size="lg"
      block
      icon="refresh"
      :loading="isFlipping"
      @click="flipCoin"
    >
      {{ isFlipping ? '抛掷中...' : '抛硬币' }}
    </AppButton>

    <view class="statistics" v-if="coinStats.total > 0">
      <text class="stats-text"
        >统计: 正面 {{ coinStats.heads }} 次 | 反面 {{ coinStats.tails }} 次</text
      >
      <AppButton variant="secondary" size="sm" @click="resetCoinStats">重置</AppButton>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from '@/utils/feedback'
import AppButton from '@/components/ui/AppButton.vue'

const coinResult = ref<'heads' | 'tails' | ''>('')
const isFlipping = ref(false)
const coinStats = ref({ heads: 0, tails: 0, total: 0 })

/**
 * 抛硬币
 */
const flipCoin = () => {
  if (isFlipping.value) return

  isFlipping.value = true
  coinResult.value = ''

  setTimeout(() => {
    // 使用 Math.random() 生成0-1之间的随机数
    const randomValue = Math.random()
    // 严格的 50/50 概率：< 0.5 为正面，>= 0.5 为反面
    const result = randomValue < 0.5 ? 'heads' : 'tails'

    coinResult.value = result
    isFlipping.value = false

    // 更新统计
    coinStats.value.total++
    if (result === 'heads') {
      coinStats.value.heads++
    } else {
      coinStats.value.tails++
    }
  }, 1000)
}

/**
 * 重置硬币统计
 */
const resetCoinStats = () => {
  coinStats.value = { heads: 0, tails: 0, total: 0 }
  toast.show({
    title: '统计已重置',
    icon: 'success'
  })
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 30rpx;
}

/* ===== 抛硬币 ===== */
.coin-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 300rpx;
  margin: 20rpx 0;
}

.coin {
  width: 200rpx;
  height: 200rpx;
  position: relative;
  transform-style: preserve-3d;
  cursor: pointer;

  &.flipping {
    animation: flip 1s linear;
  }

  &.heads {
    transform: rotateY(0deg);
  }

  &.tails {
    transform: rotateY(180deg);
  }
}

.coin-face {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  backface-visibility: hidden;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.2);

  .coin-text {
    font-size: 40rpx;
    font-weight: 600;
    color: white;
  }
}

.coin-heads {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  transform: rotateY(0deg);
}

.coin-tails {
  background: linear-gradient(135deg, #c0c0c0 0%, $app-border 100%);
  transform: rotateY(180deg);
}

.coin-result {
  text-align: center;
  font-size: 36rpx;
  font-weight: 600;
  color: $app-primary-color;
  margin: 20rpx 0;
  min-height: 50rpx;
  line-height: 50rpx;
  opacity: 0;
  transition: opacity 0.3s ease;

  &.visible {
    opacity: 1;
  }
}

.statistics {
  margin-top: 30rpx;
  padding: 20rpx;
  background: $app-bg-primary;
  border-radius: 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .stats-text {
    font-size: 26rpx;
    color: $app-text-secondary;
  }
}

.dice-stats {
  margin-top: 20rpx;
  padding: 16rpx 20rpx;
  background: $app-bg-primary;
  border-radius: 20rpx;
  border: 2rpx solid rgba(0, 122, 255, 0.12);
  display: flex;
  justify-content: space-between;
  align-items: center;

  .stats-text {
    font-size: 26rpx;
    color: $app-primary-color;
    font-weight: 500;
  }
}

@keyframes flip {
  0% {
    transform: rotateY(0deg);
  }

  100% {
    transform: rotateY(1800deg);
  }
}
</style>
