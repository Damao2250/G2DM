<template>
  <!-- 功能3: 掷骰子 -->
  <view class="card dice-card">
    <view class="card-title">🎲 掷骰子</view>

    <view class="dice-selector">
      <view class="selector-header">
        <text class="selector-label">骰子数量</text>
        <text class="count-display">{{ diceCount }} 个</text>
      </view>
      <view class="slider-wrapper">
        <AppButton
          class="dice-step-btn"
          variant="secondary"
          size="sm"
          icon="remove"
          icon-only
          :disabled="diceCount <= 1"
          @click="decrementDice"
          @touchstart="startLongPress('minus')"
          @touchend="endLongPress"
          @touchcancel="endLongPress"
        />
        <view
          class="slider-container"
          role="slider"
          aria-label="骰子数量"
          :aria-valuemin="1"
          :aria-valuemax="9"
          :aria-valuenow="diceCount"
          @click="handleSliderClick"
          @touchstart="startDragSlider"
          @touchmove="dragSlider"
          @touchend="endDragSlider"
          @touchcancel="endDragSlider"
        >
          <view class="slider-track">
            <view
              class="slider-progress"
              :style="{ width: ((diceCount - 1) / 8) * 100 + '%' }"
            ></view>
          </view>
          <view
            class="slider-thumb"
            :class="{ dragging: isDragging }"
            :style="{ left: ((diceCount - 1) / 8) * 100 + '%' }"
          ></view>
        </view>
        <AppButton
          class="dice-step-btn"
          variant="secondary"
          size="sm"
          icon="add"
          icon-only
          :disabled="diceCount >= 9"
          @click="incrementDice"
          @touchstart="startLongPress('plus')"
          @touchend="endLongPress"
          @touchcancel="endLongPress"
        />
      </view>
    </view>

    <view class="dice-container">
      <view class="dice-wrapper" v-for="(value, index) in diceResults" :key="index">
        <view
          class="dice"
          :class="{
            rolling: isRolling,
            ['show-' + value]: !isRolling,
            [diceAnimations[index]]: isRolling
          }"
          :style="{
            animationDelay: index * 0.1 + 's'
          }"
        >
          <!-- 骰子六面直接内联，避免自定义组件宿主元素打断 preserve-3d 的 3D 上下文 -->
          <view class="dice-face face-1">
            <view class="dice-dots dots-1">
              <view class="dot"></view>
            </view>
          </view>
          <view class="dice-face face-2">
            <view class="dice-dots dots-2">
              <view class="dot"></view>
              <view class="dot"></view>
            </view>
          </view>
          <view class="dice-face face-3">
            <view class="dice-dots dots-3">
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
            </view>
          </view>
          <view class="dice-face face-4">
            <view class="dice-dots dots-4">
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
            </view>
          </view>
          <view class="dice-face face-5">
            <view class="dice-dots dots-5">
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
            </view>
          </view>
          <view class="dice-face face-6">
            <view class="dice-dots dots-6">
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
              <view class="dot"></view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="dice-sum" :class="{ visible: !isRolling && diceResults.length > 0 }">
      总点数: {{ diceSum }}
    </view>

    <AppButton
      variant="primary"
      size="lg"
      block
      icon="chart"
      :loading="isRolling"
      @click="rollDice"
    >
      {{ isRolling ? '投掷中...' : '掷骰子' }}
    </AppButton>

    <view class="dice-stats" v-if="rollCount > 0">
      <text class="stats-text">已掷骰子 {{ rollCount }} 次</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import { getRandomInt } from './random'

const instance = getCurrentInstance()
const diceCount = ref(3)
const diceResults = ref<number[]>([1])
const diceAnimations = ref<string[]>([]) // 为每个骰子存储不同的动画名称
const isRolling = ref(false)
const isDragging = ref(false)
const rollCount = ref(0) // 掷骰子次数统计
let longPressTimer: ReturnType<typeof setTimeout> | null = null
interface SliderRect {
  left: number
  width: number
}

interface SliderEvent {
  detail?: { x?: number }
  touches?: Array<{ clientX: number }>
}

let sliderRect: SliderRect | null = null // 缓存滑块容器位置信息

// 监听骰子数量变化，自动更新显示
watch(
  diceCount,
  (newCount) => {
    if (!isRolling.value) {
      diceResults.value = new Array(newCount).fill(1)
    }
  },
  { immediate: true }
)

// 掷骰子总点数
const diceSum = computed(() => {
  return diceResults.value.reduce((sum, val) => sum + val, 0)
})

/**
 * 滑块处理函数
 */
const handleSliderClick = (event: Event) => {
  updateDiceCountFromEvent(event as unknown as SliderEvent)
}

const updateDiceCountFromEvent = (event: SliderEvent) => {
  const query = uni.createSelectorQuery()

  if (instance?.proxy) {
    query.in(instance.proxy)
  }

  query
    .select('.slider-container')
    .boundingClientRect((rect) => {
      const node = Array.isArray(rect) ? rect[0] : rect
      if (node) {
        let clickX: number
        if (event.detail && event.detail.x !== undefined) {
          // 点击事件
          clickX = event.detail.x - node.left
        } else if (event.touches && event.touches.length > 0) {
          // 触摸事件
          clickX = event.touches[0].clientX - node.left
        } else {
          return
        }
        const percent = Math.max(0, Math.min(1, clickX / node.width))
        diceCount.value = Math.round(percent * 8) + 1
      }
    })
    .exec()
}

const startDragSlider = (event: Event) => {
  const touchEvent = event as unknown as SliderEvent
  if (!touchEvent.touches || touchEvent.touches.length === 0) return

  // 缓存滑块容器位置信息，避免拖动过程中频繁查询
  const query = uni.createSelectorQuery()

  if (instance?.proxy) {
    query.in(instance.proxy)
  }

  query
    .select('.slider-container')
    .boundingClientRect((rect) => {
      const node = Array.isArray(rect) ? rect[0] : rect
      sliderRect = node ? { left: node.left, width: node.width } : null
      isDragging.value = true
    })
    .exec()
}

const dragSlider = (event: Event) => {
  const touchEvent = event as unknown as SliderEvent
  if (!isDragging.value || !touchEvent.touches || touchEvent.touches.length === 0 || !sliderRect)
    return

  // 使用缓存的位置信息，提高响应性
  const touchX = touchEvent.touches[0].clientX - sliderRect.left
  const percent = Math.max(0, Math.min(1, touchX / sliderRect.width))
  diceCount.value = Math.round(percent * 8) + 1
}

const endDragSlider = () => {
  isDragging.value = false
  sliderRect = null // 清除缓存
}

const decrementDice = () => {
  if (diceCount.value > 1) {
    diceCount.value--
  }
}

const incrementDice = () => {
  if (diceCount.value < 9) {
    diceCount.value++
  }
}

const startLongPress = (direction: 'minus' | 'plus') => {
  longPressTimer = setTimeout(() => {
    const step = () => {
      if (direction === 'minus' && diceCount.value > 1) {
        diceCount.value--
        longPressTimer = setTimeout(step, 100)
      } else if (direction === 'plus' && diceCount.value < 9) {
        diceCount.value++
        longPressTimer = setTimeout(step, 100)
      }
    }
    step()
  }, 500)
}

const endLongPress = () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer)
    longPressTimer = null
  }
}

/**
 * 掷骰子
 */
const rollDice = () => {
  if (isRolling.value) return

  // 增加掷骰子次数
  rollCount.value++

  // 先生成最终结果
  const results: number[] = []
  const animations: string[] = []
  const animationTypes = ['roll3d-v1', 'roll3d-v2', 'roll3d-v3']

  for (let i = 0; i < diceCount.value; i++) {
    results.push(getRandomInt(1, 6))
    // 为每个骰子随机选择不同的旋转动画
    animations.push(animationTypes[Math.floor(Math.random() * animationTypes.length)])
  }

  // 初始化显示为全1，准备动画
  diceResults.value = new Array(diceCount.value).fill(1)
  diceAnimations.value = animations
  isRolling.value = true

  setTimeout(() => {
    // 动画完成后显示最终结果
    diceResults.value = results
    diceAnimations.value = []
    isRolling.value = false
  }, 1500)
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

/* ===== 掷骰子 ===== */
.dice-selector {
  margin-bottom: 40rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;

  .selector-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .selector-label {
      font-size: 28rpx;
      color: $app-text-secondary;
      font-weight: 500;
    }

    .count-display {
      font-size: 32rpx;
      font-weight: 600;
      color: $app-primary-color;
      background: $app-bg-primary;
      padding: 8rpx 16rpx;
      border-radius: 8rpx;
    }
  }

  .slider-wrapper {
    display: flex;
    align-items: center;
    gap: 20rpx;
  }

  .slider-container {
    flex: 1;
    position: relative;
    height: 44rpx;
    display: flex;
    align-items: center;
    cursor: pointer;
    user-select: none;
    margin: 0 12rpx;
  }

  .slider-track {
    position: absolute;
    width: 100%;
    height: 8rpx;
    background: $app-border;
    border-radius: 4rpx;
    top: 50%;
    transform: translateY(-50%);
    overflow: hidden;
  }

  .slider-progress {
    height: 100%;
    background: linear-gradient(90deg, $app-primary-color 0%, $app-primary-dark 100%);
    border-radius: 4rpx;
    transition: width 0.08s ease-out;
  }

  .slider-thumb {
    position: absolute;
    width: 32rpx;
    height: 32rpx;
    background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
    border: 3rpx solid white;
    border-radius: 50%;
    box-shadow: 0 2rpx 8rpx rgba(47, 93, 80, 0.3);
    top: 50%;
    transform: translate(-50%, -50%);
    z-index: 10;
    transition: all 0.1s ease-out;

    &.dragging {
      width: 40rpx;
      height: 40rpx;
      box-shadow: 0 4rpx 16rpx rgba(47, 93, 80, 0.5);
    }
  }
}

.dice-step-btn {
  width: 64rpx;
  padding: 0;
  margin: 0 8rpx;
  flex-shrink: 0;
}

.dice-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 60rpx 40rpx;
  margin: 40rpx 0;
  min-height: 240rpx;
  align-items: center;
  justify-items: center;
  perspective: 1000rpx;
}

.dice-wrapper {
  width: 160rpx;
  height: 160rpx;
  perspective: 1000rpx;
}

.dice {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s ease-in-out;

  &.roll3d-v1 {
    animation: roll3d-v1 1.5s linear;
  }

  &.roll3d-v2 {
    animation: roll3d-v2 1.5s linear;
  }

  &.roll3d-v3 {
    animation: roll3d-v3 1.5s linear;
  }

  // 根据点数显示对应的面
  &.show-1 {
    transform: rotateX(0deg) rotateY(0deg);
  }

  &.show-2 {
    transform: rotateX(0deg) rotateY(90deg);
  }

  &.show-3 {
    transform: rotateX(-90deg) rotateY(0deg);
  }

  &.show-4 {
    transform: rotateX(90deg) rotateY(0deg);
  }

  &.show-5 {
    transform: rotateX(0deg) rotateY(-90deg);
  }

  &.show-6 {
    transform: rotateX(0deg) rotateY(180deg);
  }
}

/* 骰子六面 */
.dice-face {
  position: absolute;
  width: 160rpx;
  height: 160rpx;
  background: linear-gradient(145deg, #ffffff, $app-surface-muted);
  border-radius: 20rpx;
  box-shadow:
    inset 0 0 8rpx rgba(0, 0, 0, 0.1),
    0 8rpx 24rpx rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1rpx solid rgba(60, 60, 67, 0.12);
  backface-visibility: hidden;

  &.face-1 {
    transform: translateZ(80rpx);
  }

  &.face-2 {
    transform: rotateY(90deg) translateZ(80rpx);
  }

  &.face-3 {
    transform: rotateX(90deg) translateZ(80rpx);
  }

  &.face-4 {
    transform: rotateX(-90deg) translateZ(80rpx);
  }

  &.face-5 {
    transform: rotateY(-90deg) translateZ(80rpx);
  }

  &.face-6 {
    transform: rotateY(180deg) translateZ(80rpx);
  }
}

.dice-dots {
  width: 100%;
  height: 100%;
  padding: 20rpx;
  display: grid;
  gap: 10rpx;
  place-items: center;

  .dot {
    width: 24rpx;
    height: 24rpx;
    background: radial-gradient(circle, #1a1a1a, #000000);
    border-radius: 50%;
    box-shadow: inset 0 2rpx 4rpx rgba(255, 255, 255, 0.3);
  }

  &.dots-1 {
    grid-template: 1fr 1fr 1fr / 1fr 1fr 1fr;

    .dot {
      grid-area: 2 / 2;
    }
  }

  &.dots-2 {
    grid-template: 1fr 1fr 1fr / 1fr 1fr 1fr;

    .dot:nth-child(1) {
      grid-area: 1 / 1;
    }

    .dot:nth-child(2) {
      grid-area: 3 / 3;
    }
  }

  &.dots-3 {
    grid-template: 1fr 1fr 1fr / 1fr 1fr 1fr;

    .dot:nth-child(1) {
      grid-area: 1 / 1;
    }

    .dot:nth-child(2) {
      grid-area: 2 / 2;
    }

    .dot:nth-child(3) {
      grid-area: 3 / 3;
    }
  }

  &.dots-4 {
    grid-template: 1fr 1fr / 1fr 1fr;

    .dot {
      margin: auto;
    }
  }

  &.dots-5 {
    grid-template: 1fr 1fr 1fr / 1fr 1fr 1fr;

    .dot:nth-child(1) {
      grid-area: 1 / 1;
    }

    .dot:nth-child(2) {
      grid-area: 1 / 3;
    }

    .dot:nth-child(3) {
      grid-area: 2 / 2;
    }

    .dot:nth-child(4) {
      grid-area: 3 / 1;
    }

    .dot:nth-child(5) {
      grid-area: 3 / 3;
    }
  }

  &.dots-6 {
    grid-template: 1fr 1fr 1fr / 1fr 1fr;

    .dot {
      margin: auto;
    }
  }
}

@keyframes roll3d-v1 {
  0% {
    transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg);
  }

  5% {
    transform: rotateX(36deg) rotateY(36deg) rotateZ(18deg);
  }

  10% {
    transform: rotateX(72deg) rotateY(72deg) rotateZ(36deg);
  }

  20% {
    transform: rotateX(144deg) rotateY(144deg) rotateZ(72deg);
  }

  35% {
    transform: rotateX(252deg) rotateY(252deg) rotateZ(126deg);
  }

  50% {
    transform: rotateX(360deg) rotateY(360deg) rotateZ(180deg);
  }

  65% {
    transform: rotateX(468deg) rotateY(468deg) rotateZ(234deg);
  }

  80% {
    transform: rotateX(576deg) rotateY(576deg) rotateZ(288deg);
  }

  100% {
    transform: rotateX(720deg) rotateY(720deg) rotateZ(360deg);
  }
}

@keyframes roll3d-v2 {
  0% {
    transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg);
  }

  5% {
    transform: rotateX(40deg) rotateY(35deg) rotateZ(15deg);
  }

  10% {
    transform: rotateX(80deg) rotateY(70deg) rotateZ(30deg);
  }

  20% {
    transform: rotateX(160deg) rotateY(140deg) rotateZ(60deg);
  }

  35% {
    transform: rotateX(280deg) rotateY(245deg) rotateZ(105deg);
  }

  50% {
    transform: rotateX(400deg) rotateY(350deg) rotateZ(150deg);
  }

  65% {
    transform: rotateX(520deg) rotateY(455deg) rotateZ(195deg);
  }

  80% {
    transform: rotateX(640deg) rotateY(560deg) rotateZ(240deg);
  }

  100% {
    transform: rotateX(720deg) rotateY(720deg) rotateZ(360deg);
  }
}

@keyframes roll3d-v3 {
  0% {
    transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg);
  }

  5% {
    transform: rotateX(35deg) rotateY(45deg) rotateZ(25deg);
  }

  10% {
    transform: rotateX(70deg) rotateY(90deg) rotateZ(50deg);
  }

  20% {
    transform: rotateX(140deg) rotateY(180deg) rotateZ(100deg);
  }

  35% {
    transform: rotateX(245deg) rotateY(315deg) rotateZ(175deg);
  }

  50% {
    transform: rotateX(350deg) rotateY(450deg) rotateZ(250deg);
  }

  65% {
    transform: rotateX(455deg) rotateY(585deg) rotateZ(325deg);
  }

  80% {
    transform: rotateX(560deg) rotateY(720deg) rotateZ(400deg);
  }

  100% {
    transform: rotateX(720deg) rotateY(720deg) rotateZ(360deg);
  }
}
</style>
