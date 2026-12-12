<template>
  <!-- 功能1: 随机数生成 -->
  <view class="card random-number-card">
    <view class="card-title">🎯 幸运数字</view>

    <view class="input-group">
      <view class="input-item">
        <text class="input-label">最小值</text>
        <AppInput v-model="minValue" type="number" placeholder="请输入最小值" />
      </view>
      <view class="input-item">
        <text class="input-label">最大值</text>
        <AppInput v-model="maxValue" type="number" placeholder="请输入最大值" />
      </view>
    </view>

    <view class="input-item">
      <text class="input-label">抽取个数</text>
      <AppInput v-model="count" type="number" placeholder="请输入抽取个数" />
    </view>

    <view class="checkbox-item">
      <checkbox-group @change="onAllowDuplicateChange">
        <label>
          <checkbox :checked="allowDuplicate" />
          <text class="checkbox-label">允许重复</text>
        </label>
      </checkbox-group>
      <checkbox-group @change="onGenerateOneByOneChange">
        <label>
          <checkbox :checked="generateOneByOne" />
          <text class="checkbox-label">逐个生成</text>
        </label>
      </checkbox-group>
    </view>

    <AppButton
      variant="primary"
      size="lg"
      block
      :icon="isGenerating ? 'pause' : 'chart'"
      @click="isGenerating ? cancelGenerate() : generateRandomNumbers()"
    >
      {{ isGenerating ? '停止生成' : '生成幸运数' }}
    </AppButton>

    <view class="result-area" v-if="randomResults.length > 0">
      <view class="result-title">{{ isGenerating ? '正在生成...' : '生成结果' }}</view>
      <view class="result-numbers">
        <view class="number-item" v-for="(num, index) in randomResults" :key="index">
          {{ num }}
        </view>
      </view>
      <AppButton
        v-if="!isGenerating"
        variant="secondary"
        size="md"
        block
        icon="file"
        @click="copyRandomResults"
      >
        复制结果
      </AppButton>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toast } from '@/utils/feedback'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { getRandomInt, getRandomIntFast, getSecureRandom } from './random'

const minValue = ref('1')
const maxValue = ref('100')
const count = ref('1')
const allowDuplicate = ref(true)
const generateOneByOne = ref(true)
const randomResults = ref<number[]>([])
const isGenerating = ref(false)
let generateTimer: ReturnType<typeof setTimeout> | null = null

/**
 * 生成随机数
 */
const generateRandomNumbers = () => {
  if (isGenerating.value) return

  const min = parseInt(minValue.value)
  const max = parseInt(maxValue.value)
  const num = parseInt(count.value)

  if (isNaN(min) || isNaN(max) || isNaN(num)) {
    toast.show({
      title: '请输入有效的数字',
      icon: 'none'
    })
    return
  }

  if (min >= max) {
    toast.show({
      title: '最小值必须小于最大值',
      icon: 'none'
    })
    return
  }

  if (num <= 0 || num > 1000) {
    toast.show({
      title: '抽取个数需在1-1000之间',
      icon: 'none'
    })
    return
  }

  if (!allowDuplicate.value && num > max - min + 1) {
    toast.show({
      title: '不允许重复时，抽取个数不能超过范围',
      icon: 'none'
    })
    return
  }

  // 开始生成动画
  isGenerating.value = true
  randomResults.value = []

  // 先生成所有结果
  const finalResults: number[] = []

  if (allowDuplicate.value) {
    // 允许重复 - 使用增强的随机数生成器
    for (let i = 0; i < num; i++) {
      finalResults.push(getRandomInt(min, max))
    }
  } else {
    // 不允许重复 - 使用 Fisher-Yates 洗牌算法
    const available = Array.from({ length: max - min + 1 }, (_, i) => min + i)

    // Fisher-Yates 洗牌
    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(getSecureRandom() * (i + 1))
      ;[available[i], available[j]] = [available[j], available[i]]
    }

    // 取前 num 个
    finalResults.push(...available.slice(0, num))
  }

  // 判断生成模式
  if (!generateOneByOne.value) {
    // 一次全部生成模式 - 所有数字同时滚动
    randomResults.value = new Array(num).fill(0)

    let rollCount = 0
    const maxRolls = 15 // 滚动15次
    generateTimer = setInterval(() => {
      // 所有数字同时滚动
      const tempResults: number[] = []
      for (let i = 0; i < num; i++) {
        tempResults.push(getRandomIntFast(min, max))
      }
      randomResults.value = tempResults

      rollCount++
      if (rollCount >= maxRolls) {
        clearInterval(generateTimer)
        generateTimer = null
        // 显示最终结果
        randomResults.value = finalResults
        isGenerating.value = false
      }
    }, 50)
  } else {
    // 逐个生成模式 - 每个数字显示前先滚动
    let currentIndex = 0
    const showNextNumber = () => {
      if (currentIndex >= finalResults.length) {
        isGenerating.value = false
        return
      }

      // 当前数字滚动动画
      let rollCount = 0
      const maxRolls = 10 // 滚动10次
      generateTimer = setInterval(() => {
        // 显示滚动中的随机数（只更新当前位置）
        const tempResults = [...randomResults.value]
        tempResults[currentIndex] = getRandomIntFast(min, max)
        randomResults.value = tempResults

        rollCount++
        if (rollCount >= maxRolls) {
          clearInterval(generateTimer)

          // 显示最终数字
          const finalTemp = [...randomResults.value]
          finalTemp[currentIndex] = finalResults[currentIndex]
          randomResults.value = finalTemp

          // 延迟后显示下一个
          currentIndex++
          generateTimer = setTimeout(showNextNumber, 150)
        }
      }, 50)
    }

    // 开始显示第一个
    setTimeout(showNextNumber, 100)
  }
}

/**
 * 取消生成
 */
const cancelGenerate = () => {
  if (generateTimer) {
    clearInterval(generateTimer)
    clearTimeout(generateTimer)
    generateTimer = null
  }
  isGenerating.value = false
  toast.show({
    title: '已停止生成',
    icon: 'none'
  })
}

/**
 * 复制随机数结果
 */
const copyRandomResults = () => {
  const text = randomResults.value.join(', ')
  uni.setClipboardData({
    data: text,
    success: () => {
      toast.show({
        title: '已复制',
        icon: 'success'
      })
    }
  })
}

/**
 * 允许重复选项变化
 */
const onAllowDuplicateChange = (event: Event) => {
  const value = (event as unknown as { detail: { value: string[] } }).detail.value
  allowDuplicate.value = value.length > 0
}

/**
 * 生成模式选项变化
 */
const onGenerateOneByOneChange = (event: Event) => {
  const value = (event as unknown as { detail: { value: string[] } }).detail.value
  generateOneByOne.value = value.length > 0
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

/* ===== 随机数生成 ===== */
.input-group {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.input-item {
  flex: 1;
  margin-bottom: 20rpx;

  .input-label {
    display: block;
    font-size: 28rpx;
    color: $app-text-secondary;
    margin-bottom: 12rpx;
    font-weight: 500;
  }
}

.checkbox-item {
  margin: 20rpx 0 30rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 30rpx;

  checkbox-group {
    flex-shrink: 0;
  }

  label {
    display: flex;
    align-items: center;
  }

  .checkbox-label {
    font-size: 28rpx;
    color: $app-text-secondary;
    margin-left: 12rpx;
  }
}

.result-area {
  padding: 30rpx;
  background: $app-bg-primary;
  border-radius: 20rpx;
  border: 2rpx solid rgba(0, 122, 255, 0.12);

  .result-title {
    font-size: 28rpx;
    font-weight: 600;
    color: $app-primary-color;
    margin-bottom: 20rpx;
  }

  .result-numbers {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
    margin-bottom: 20rpx;
  }

  .number-item {
    min-width: 80rpx;
    padding: 16rpx 24rpx;
    background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
    color: white;
    border-radius: 20rpx;
    font-size: 32rpx;
    font-weight: 600;
    text-align: center;
  }
}
</style>
