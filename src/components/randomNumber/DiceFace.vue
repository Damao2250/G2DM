<template>
  <!-- 面1 (前面) -->
  <view class="dice-face face-1">
    <view class="dice-dots dots-1">
      <view class="dot"></view>
    </view>
  </view>
  <!-- 面2 (右面) -->
  <view class="dice-face face-2">
    <view class="dice-dots dots-2">
      <view class="dot"></view>
      <view class="dot"></view>
    </view>
  </view>
  <!-- 面3 (上面) -->
  <view class="dice-face face-3">
    <view class="dice-dots dots-3">
      <view class="dot"></view>
      <view class="dot"></view>
      <view class="dot"></view>
    </view>
  </view>
  <!-- 面4 (下面) -->
  <view class="dice-face face-4">
    <view class="dice-dots dots-4">
      <view class="dot"></view>
      <view class="dot"></view>
      <view class="dot"></view>
      <view class="dot"></view>
    </view>
  </view>
  <!-- 面5 (左面) -->
  <view class="dice-face face-5">
    <view class="dice-dots dots-5">
      <view class="dot"></view>
      <view class="dot"></view>
      <view class="dot"></view>
      <view class="dot"></view>
      <view class="dot"></view>
    </view>
  </view>
  <!-- 面6 (后面) -->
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
</template>

<script setup lang="ts"></script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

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
</style>
