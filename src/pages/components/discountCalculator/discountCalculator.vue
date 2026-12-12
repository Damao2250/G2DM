<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="💵 折扣/优惠计算器" subtitle="快速计算购物优惠" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 选项卡 -->
      <view class="mode-segment">
        <view
          class="mode-option"
          :class="{ active: activeTab === 'discount' }"
          @click="activeTab = 'discount'"
        >
          折扣计算
        </view>
        <view
          class="mode-option"
          :class="{ active: activeTab === 'fullcut' }"
          @click="activeTab = 'fullcut'"
        >
          满减优惠
        </view>
        <view
          class="mode-option"
          :class="{ active: activeTab === 'split' }"
          @click="activeTab = 'split'"
        >
          费用分摊
        </view>
      </view>

      <!-- 折扣计算 -->
      <view v-show="activeTab === 'discount'" class="tab-content">
        <AppCard padding="lg">
          <view class="input-item">
            <text class="label">原价</text>
            <AppInput v-model="discount.originalPrice" type="number" placeholder="请输入原价">
              <template #suffix>元</template>
            </AppInput>
          </view>

          <view class="input-item">
            <text class="label">折扣</text>
            <AppInput v-model="discount.discountRate" type="number" placeholder="如：8 或 0.8">
              <template #suffix>折</template>
            </AppInput>
          </view>
        </AppCard>

        <view class="result-card" v-if="discount.originalPrice && discount.discountRate">
          <view class="result-item">
            <text class="result-label">优惠金额</text>
            <text class="result-value">¥{{ discountAmount.toFixed(2) }}</text>
          </view>
          <view class="result-item highlight">
            <text class="result-label">实际价格</text>
            <text class="result-value">¥{{ discountFinalPrice.toFixed(2) }}</text>
          </view>
          <view class="result-item">
            <text class="result-label">节省比例</text>
            <text class="result-value">{{ discountSavePercent.toFixed(1) }}%</text>
          </view>
        </view>
      </view>

      <!-- 满减优惠 -->
      <view v-show="activeTab === 'fullcut'" class="tab-content">
        <AppCard padding="lg">
          <view class="input-item">
            <text class="label">商品总额</text>
            <AppInput v-model="fullcut.totalPrice" type="number" placeholder="请输入总金额">
              <template #suffix>元</template>
            </AppInput>
          </view>

          <view class="input-item">
            <text class="label">满额</text>
            <AppInput v-model="fullcut.fullAmount" type="number" placeholder="如：99">
              <template #suffix>元</template>
            </AppInput>
          </view>

          <view class="input-item">
            <text class="label">优惠金额</text>
            <AppInput v-model="fullcut.cutAmount" type="number" placeholder="如：10">
              <template #suffix>元</template>
            </AppInput>
          </view>
        </AppCard>

        <view
          class="result-card"
          v-if="fullcut.totalPrice && fullcut.fullAmount && fullcut.cutAmount"
        >
          <view class="result-item">
            <text class="result-label">是否满足条件</text>
            <text class="result-value" :class="fullcutQualify ? 'success' : 'error'">
              {{ fullcutQualify ? '✓ 满足' : '✗ 未满足' }}
            </text>
          </view>
          <view class="result-item highlight" v-if="fullcutQualify">
            <text class="result-label">优惠后价格</text>
            <text class="result-value">¥{{ fullcutFinalPrice.toFixed(2) }}</text>
          </view>
          <view class="result-item">
            <text class="result-label">还差</text>
            <text class="result-value" :class="fullcutNeed >= 0 ? 'error' : 'success'">
              {{ fullcutNeed > 0 ? '¥' + fullcutNeed.toFixed(2) : '满足优惠条件' }}
            </text>
          </view>
        </view>
      </view>

      <!-- 费用分摊 -->
      <view v-show="activeTab === 'split'" class="tab-content">
        <AppCard padding="lg">
          <view class="input-item">
            <text class="label">总费用</text>
            <AppInput v-model="split.totalCost" type="number" placeholder="请输入总费用">
              <template #suffix>元</template>
            </AppInput>
          </view>

          <view class="input-item">
            <text class="label">人数</text>
            <AppInput v-model="split.people" type="number" placeholder="请输入人数">
              <template #suffix>人</template>
            </AppInput>
          </view>
        </AppCard>

        <view class="result-card" v-if="split.totalCost && split.people">
          <view class="result-item highlight">
            <text class="result-label">每人支付</text>
            <text class="result-value">¥{{ splitPerPerson.toFixed(2) }}</text>
          </view>
          <view class="result-item">
            <text class="result-label">四舍五入后</text>
            <text class="result-value">¥{{ splitRounded.toFixed(2) }}</text>
          </view>
          <view class="result-item" v-if="splitDifference !== 0">
            <text class="result-label">多出/少算</text>
            <text class="result-value" :class="splitDifference > 0 ? 'error' : 'success'">
              {{ splitDifference > 0 ? '+' : '' }}¥{{ splitDifference.toFixed(2) }}
            </text>
          </view>
        </view>
      </view>

      <!-- 清空按钮 -->
      <view class="action-buttons">
        <AppButton variant="secondary" size="lg" block icon="refresh" @click="resetCalculator">
          清空重算
        </AppButton>
      </view>

      <!-- 使用提示 -->
      <view class="tips-section">
        <view class="tips-title">💡 使用提示</view>
        <view class="tips-content">
          <text class="tip-item"
            >• <text class="tip-label">折扣计算</text> - 支持输入"8"或"0.8"表示八折</text
          >
          <text class="tip-item"
            >• <text class="tip-label">满减优惠</text> - 自动检查是否满足优惠条件</text
          >
          <text class="tip-item"
            >• <text class="tip-label">费用分摊</text> - 显示四舍五入前后的差异</text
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
  name: 'DiscountCalculator',
  ...getShareConfig({
    title: '折扣/优惠计算器 - DM工具箱',
    path: '/pages/components/discountCalculator/discountCalculator'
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

const activeTab = ref<'discount' | 'fullcut' | 'split'>('discount')

// 折扣计算
const discount = ref({
  originalPrice: '',
  discountRate: ''
})

const discountAmount = computed(() => {
  const price = parseFloat(discount.value.originalPrice) || 0
  let rate = parseFloat(discount.value.discountRate) || 0

  // 处理折扣率（如果输入8，转换为0.8）
  if (rate > 1) {
    rate = rate / 10
  }

  return price * (1 - rate)
})

const discountFinalPrice = computed(() => {
  const price = parseFloat(discount.value.originalPrice) || 0
  let rate = parseFloat(discount.value.discountRate) || 0

  if (rate > 1) {
    rate = rate / 10
  }

  return price * rate
})

const discountSavePercent = computed(() => {
  let rate = parseFloat(discount.value.discountRate) || 0
  if (rate > 1) {
    rate = rate / 10
  }
  return (1 - rate) * 100
})

// 满减优惠
const fullcut = ref({
  totalPrice: '',
  fullAmount: '',
  cutAmount: ''
})

const fullcutQualify = computed(() => {
  const total = parseFloat(fullcut.value.totalPrice) || 0
  const full = parseFloat(fullcut.value.fullAmount) || 0
  return total >= full
})

const fullcutFinalPrice = computed(() => {
  const total = parseFloat(fullcut.value.totalPrice) || 0
  const cut = parseFloat(fullcut.value.cutAmount) || 0
  return fullcutQualify.value ? total - cut : total
})

const fullcutNeed = computed(() => {
  const total = parseFloat(fullcut.value.totalPrice) || 0
  const full = parseFloat(fullcut.value.fullAmount) || 0
  return Math.max(0, full - total)
})

// 费用分摊
const split = ref({
  totalCost: '',
  people: ''
})

const splitPerPerson = computed(() => {
  const total = parseFloat(split.value.totalCost) || 0
  const people = parseInt(split.value.people) || 1
  return total / people
})

const splitRounded = computed(() => {
  return Math.round(splitPerPerson.value * 100) / 100
})

const splitDifference = computed(() => {
  const people = parseInt(split.value.people) || 1
  return splitRounded.value * people - parseFloat(split.value.totalCost)
})

const resetCalculator = () => {
  if (activeTab.value === 'discount') {
    discount.value = { originalPrice: '', discountRate: '' }
  } else if (activeTab.value === 'fullcut') {
    fullcut.value = { totalPrice: '', fullAmount: '', cutAmount: '' }
  } else {
    split.value = { totalCost: '', people: '' }
  }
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

/* 选项卡 */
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

/* 选项卡内容 */
.tab-content {
  animation: fadeIn 0.3s;
}

/* 输入区域 */
.input-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 20rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.label {
  font-size: 28rpx;
  color: $app-text-secondary;
  font-weight: 500;
  min-width: 80rpx;
}

/* 结果卡片 */
.result-card {
  background: $app-surface;
  border-radius: 20rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
  margin-bottom: 20rpx;
}

.result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid $app-surface-muted;

  &:last-child {
    border-bottom: none;
  }

  &.highlight {
    background: $app-bg-primary;
    margin: 0 -24rpx;
    padding: 16rpx 24rpx;
    border-radius: 8rpx;
  }
}

.result-label {
  font-size: 28rpx;
  color: $app-text-secondary;
}

.result-value {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;

  &.success {
    color: $app-success-color;
  }

  &.error {
    color: $app-danger-color;
  }
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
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
</style>
