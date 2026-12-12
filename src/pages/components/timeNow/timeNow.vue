<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="⏰ 当前时间" subtitle="精确到毫秒的时间工具" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 主时间显示卡片 -->
      <view class="card time-card">
        <view class="time-display" selectable user-select @click="copyMainTime">
          <view v-if="currentFormat === 'full'" class="time-display-full">
            <view class="time-date">{{ formattedDate }}</view>
            <view class="time-time">{{ formattedTime }}</view>
          </view>
          <view v-else>{{ formatMainTime() }}</view>
        </view>
        <view class="time-meta">
          <text class="meta-item">{{ dayOfWeek }}</text>
          <text class="meta-divider">•</text>
          <text class="meta-item">第 {{ dayOfYear }} 天</text>
        </view>
        <view class="copy-hint" v-if="showCopyHint">✓ 已复制</view>
      </view>

      <!-- 记录按钮 -->
      <view class="record-button-wrapper">
        <AppButton variant="success" size="lg" block icon="time" @click="addRecord">
          记录当前时间
        </AppButton>
      </view>

      <!-- 格式选择器 -->
      <view class="card format-selector-card">
        <view class="card-title">时间格式</view>
        <view class="segmented-control">
          <view
            v-for="fmt in formatOptions"
            :key="fmt.value"
            class="segment"
            :class="{ active: currentFormat === fmt.value }"
            role="button"
            :aria-label="fmt.label"
            :aria-pressed="currentFormat === fmt.value"
            @click="currentFormat = fmt.value"
          >
            {{ fmt.label }}
          </view>
        </view>
        <view class="format-display">
          <text class="format-label">当前格式示例：</text>
          <text class="format-value" selectable user-select @click="copyMainTime">
            {{ formatMainTime() }}
          </text>
        </view>
      </view>

      <!-- 详细信息卡片 -->
      <view class="card detail-card">
        <view class="card-title">详细信息</view>
        <view class="info-grid">
          <view class="info-item">
            <text class="info-label">时间戳</text>
            <text class="info-value" selectable user-select @click="copyTimestamp">
              {{ timestamp }}
            </text>
          </view>
          <view class="info-item">
            <text class="info-label">时区</text>
            <text class="info-value">{{ timezone }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">年份</text>
            <text class="info-value">{{ currentYear }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">季节</text>
            <text class="info-value">{{ season }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">月份</text>
            <text class="info-value">{{ currentMonth }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">周数</text>
            <text class="info-value">第 {{ weekNumber }} 周</text>
          </view>
        </view>
      </view>

      <!-- 快速复制卡片 -->
      <view class="card quick-copy-card">
        <view class="card-title">快速复制</view>
        <view class="button-grid">
          <AppButton variant="secondary" size="md" block @click="copyTime('full')"
            >完整时间</AppButton
          >
          <AppButton variant="secondary" size="md" block @click="copyTime('date')"
            >仅日期</AppButton
          >
          <AppButton variant="secondary" size="md" block @click="copyTime('time')"
            >仅时间</AppButton
          >
          <AppButton variant="secondary" size="md" block @click="copyTime('timestamp')"
            >时间戳</AppButton
          >
        </view>
      </view>

      <!-- 时间记录卡片 -->
      <view class="card record-card" v-if="records.length > 0">
        <view class="card-header-with-action">
          <view class="card-title">时间记录</view>
          <AppButton variant="danger" size="sm" @click="clearRecords">清空</AppButton>
        </view>
        <view class="record-list">
          <view
            v-for="(record, index) in records"
            :key="index"
            class="record-item"
            @click="copyRecord(record)"
          >
            <view class="record-index">{{ records.length - index }}</view>
            <view class="record-content">
              <text class="record-time">{{ record }}</text>
            </view>
            <view class="record-remove" @click.stop="removeRecord(index)">✕</view>
          </view>
        </view>
      </view>

      <!-- 世界时间卡片 -->
      <view class="card world-time-card">
        <view class="card-title">世界时间</view>
        <view class="world-grid">
          <view class="world-city-item" v-for="city in worldCitiesInfo" :key="city.name">
            <!-- 模拟时钟 -->
            <view class="clock-face" :class="{ 'clock-night': !city.isDay }">
              <text class="clock-12">12</text>
              <text class="clock-3">3</text>

              <view
                class="hand hour-hand"
                :style="{ transform: `rotate(${city.hourDeg}deg)` }"
              ></view>
              <view
                class="hand minute-hand"
                :style="{ transform: `rotate(${city.minuteDeg}deg)` }"
              ></view>
              <view
                class="hand second-hand"
                :style="{ transform: `rotate(${city.secondDeg}deg)` }"
              ></view>
              <view class="center-dot"></view>
            </view>

            <!-- 城市信息 -->
            <view class="city-meta">
              <view class="city-name">{{ city.name }}</view>
              <view class="city-details">
                <view class="city-time">{{ city.timeStr }}</view>
                <view class="city-offset">{{ city.diffText }}</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>
<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '当前时间 - DM工具箱',
    path: '/pages/components/timeNow/timeNow'
  })
}
</script>
<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useTimeNow } from './useTimeNow'

const {
  themeClass,
  currentFormat,
  formattedDate,
  formattedTime,
  formatMainTime,
  dayOfWeek,
  dayOfYear,
  showCopyHint,
  addRecord,
  formatOptions,
  copyMainTime,
  copyTimestamp,
  timestamp,
  timezone,
  currentYear,
  season,
  currentMonth,
  weekNumber,
  copyTime,
  records,
  clearRecords,
  copyRecord,
  removeRecord,
  worldCitiesInfo
} = useTimeNow()
</script>
<style scoped lang="scss">
@use '../../../styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding: 0 0 40rpx 0;
}

.card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 40rpx;
  margin-bottom: 30rpx;
  box-shadow: $app-shadow-soft;
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 20rpx;
}

.card-header-with-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;

  .card-title {
    margin-bottom: 0;
  }
}

/* ===== 时间卡片 ===== */
.time-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 320rpx;
  background: $app-surface;
  position: relative;
  box-shadow: $app-shadow-soft;

  .time-display {
    font-size: 72rpx;
    font-weight: 700;
    color: $app-text-primary;
    font-family: 'Courier New', 'Monaco', 'Consolas', monospace;
    text-align: center;
    letter-spacing: 2rpx;
    word-break: keep-all;
    line-height: 1.3;
    padding: 20rpx 40rpx;
    background: $app-surface-muted;
    border-radius: $app-radius-md;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    transform: translateZ(0);
    backface-visibility: hidden;
    will-change: auto;
  }

  .time-display-full {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    padding: 30rpx 50rpx;
    background: $app-surface-muted;
    border-radius: $app-radius-lg;

    .time-date {
      font-size: 60rpx;
      font-weight: 700;
      letter-spacing: 2rpx;
    }

    .time-time {
      font-size: 56rpx;
      font-weight: 700;
      opacity: 1;
      letter-spacing: 2rpx;
    }
  }

  .time-meta {
    margin-top: 28rpx;
    font-size: 28rpx;
    color: $app-text-secondary;
    display: flex;
    align-items: center;
    gap: 24rpx;
    font-weight: 500;
    text-shadow: none;

    .meta-item {
      display: inline-block;
    }

    .meta-divider {
      color: $app-text-tertiary;
      font-weight: 300;
    }
  }

  .copy-hint {
    position: absolute;
    bottom: 24rpx;
    right: 24rpx;
    padding: 12rpx 24rpx;
    background: rgba(93, 188, 76, 0.95);
    border-radius: 24rpx;
    font-size: 26rpx;
    color: white;
    font-weight: 700;
    animation: slideIn 0.3s ease;
    box-shadow: 0 4rpx 12rpx rgba(93, 188, 76, 0.4);
  }
}

/* ===== 记录按钮 ===== */
.record-button-wrapper {
  margin: 0 30rpx 30rpx;
}

/* ===== 格式选择卡片 ===== */
.format-selector-card {
  .segmented-control {
    display: flex;
    padding: 6rpx;
    margin-bottom: 20rpx;
    background: $app-surface-muted;
    border-radius: $app-radius-full;
  }

  .segment {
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

  .format-display {
    background: $app-surface-muted;
    padding: 24rpx;
    border-radius: $app-radius-md;
    margin-top: 20rpx;

    .format-label {
      display: block;
      font-size: 24rpx;
      color: $app-text-tertiary;
      margin-bottom: 12rpx;
    }

    .format-value {
      display: block;
      font-size: 28rpx;
      font-family: 'Courier New', monospace;
      color: $app-primary-color;
      font-weight: 600;
      word-break: break-all;
      line-height: 1.4;

      &:active {
        opacity: 0.7;
      }
    }
  }
}

/* ===== 详细信息卡片 ===== */
.detail-card {
  .info-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20rpx;
  }

  .info-item {
    display: flex;
    flex-direction: column;
    padding: 20rpx;
    background: $app-bg-primary;
    border-radius: 20rpx;
    transition: all 0.3s;

    &:active {
      background: $app-primary-color;
      transform: scale(0.95);

      .info-label {
        color: rgba(255, 255, 255, 0.8);
      }

      .info-value {
        color: white;
      }
    }

    .info-label {
      font-size: 24rpx;
      color: $app-text-tertiary;
      margin-bottom: 8rpx;
      font-weight: 500;
    }

    .info-value {
      font-size: 28rpx;
      color: $app-text-primary;
      font-weight: 600;
      font-family: 'Courier New', monospace;
      word-break: break-all;
      line-height: 1.3;
    }
  }
}

/* ===== 快速复制卡片 ===== */
.quick-copy-card {
  .button-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20rpx;
  }
}

/* ===== 时间记录卡片 ===== */
/* ===== 时间记录卡片 ===== */
.record-card {
  .record-list {
    max-height: 400rpx;
    overflow-y: auto;

    .record-item {
      display: flex;
      align-items: center;
      gap: 20rpx;
      padding: 20rpx;
      margin-bottom: 16rpx;
      background: $app-bg-primary;
      border-radius: 20rpx;
      transition: all 0.3s;
      border: 2rpx solid transparent;

      &:last-child {
        margin-bottom: 0;
      }

      &:active {
        background: $app-primary-color;
        transform: scale(0.98);
        border-color: $app-primary-color;

        .record-index {
          color: white;
          background: rgba(0, 0, 0, 0.2);
        }

        .record-time {
          color: white;
        }

        .record-remove {
          color: white;
          opacity: 0.8;
        }
      }

      .record-index {
        font-size: 24rpx;
        color: $app-text-tertiary;
        font-weight: 600;
        min-width: 40rpx;
        text-align: center;
        padding: 8rpx;
        background: $app-surface;
        border-radius: 8rpx;
      }

      .record-content {
        flex: 1;
        min-width: 0;

        .record-time {
          font-size: 26rpx;
          color: $app-text-primary;
          font-family: 'Courier New', monospace;
          font-weight: 500;
          word-break: break-all;
          line-height: 1.4;
        }
      }

      .record-remove {
        font-size: 32rpx;
        color: #ccc;
        padding: 8rpx;
        border-radius: 8rpx;
        transition: all 0.2s;

        &:active {
          color: #e74c3c;
          background: rgba(231, 76, 60, 0.15);
        }
      }
    }
  }

  .record-list::-webkit-scrollbar {
    width: 6rpx;
  }

  .record-list::-webkit-scrollbar-track {
    background: $app-bg-primary;
    border-radius: 3rpx;
  }

  .record-list::-webkit-scrollbar-thumb {
    background: #d0d0d0;
    border-radius: 3rpx;

    &:hover {
      background: #b0b0b0;
    }
  }
}

/* ===== 世界时间卡片 ===== */
.world-time-card {
  .world-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
    margin-top: 10rpx;
  }

  .world-city-item {
    background: $app-surface;
    border-radius: 20rpx;
    padding: 30rpx 10rpx 20rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.03);
  }

  /* 模拟时钟样式 */
  .clock-face {
    width: 200rpx;
    height: 200rpx;
    border-radius: 50%;
    position: relative;
    background: $app-surface;
    border: 6rpx solid $app-surface-muted;
    box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.05);
    box-sizing: border-box;
    margin-bottom: 30rpx;
    /* 使得动画在各平台尽量顺滑 */
    transform: translateZ(0);

    &.clock-night {
      background: #333333;
      border-color: #f5f5f5;
    }
  }

  .clock-12,
  .clock-3 {
    position: absolute;
    font-size: 26rpx;
    font-weight: 700;
    color: $app-text-secondary;
    font-family: 'Helvetica Neue', Helvetica, sans-serif;
  }

  .clock-night .clock-12,
  .clock-night .clock-3 {
    color: #ddd;
  }

  .clock-12 {
    top: 10rpx;
    left: 50%;
    transform: translateX(-50%);
  }

  .clock-3 {
    right: 14rpx;
    top: 50%;
    transform: translateY(-50%);
  }

  .hand {
    position: absolute;
    left: 50%;
    top: 50%;
    border-radius: 20rpx; /* 圆角指针 */
  }

  .hour-hand {
    width: 8rpx;
    height: 50rpx;
    background: $app-text-primary;
    margin-left: -4rpx;
    margin-top: -50rpx;
    transform-origin: 50% 50rpx;
  }

  .clock-night .hour-hand {
    background: #ffffff;
  }

  .minute-hand {
    width: 6rpx;
    height: 70rpx;
    background: $app-text-primary;
    margin-left: -3rpx;
    margin-top: -70rpx;
    transform-origin: 50% 70rpx;
  }

  .clock-night .minute-hand {
    background: #ffffff;
  }

  .second-hand {
    width: 2rpx;
    height: 100rpx;
    background: #db4437;
    margin-left: -1rpx;
    margin-top: -80rpx; /* 伸出中心部分 */
    transform-origin: 50% 80rpx;
    border-radius: 0;
  }

  .center-dot {
    width: 16rpx;
    height: 16rpx;
    background: #db4437;
    border-radius: 50%;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    border: 4rpx solid $app-text-primary;
    box-sizing: border-box;
  }

  .clock-night .center-dot {
    border-color: #fff;
  }

  /* 城市信息下半部分 */
  .city-meta {
    width: 100%;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 12rpx;
  }

  .city-name {
    font-size: 28rpx;
    font-weight: 600;
    color: $app-text-primary;
    margin-bottom: 2rpx;
    background: $app-surface;
    padding: 6rpx 14rpx;
    border-radius: 12rpx;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  }

  .city-details {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .city-time {
    font-size: 40rpx;
    color: #db4437;
    font-weight: 300;
    line-height: 1;
    font-family:
      -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
  }

  .city-offset {
    font-size: 18rpx;
    color: $app-text-tertiary;
    margin-top: 6rpx;
    white-space: nowrap;
  }
}

/* ===== 动画 ===== */
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.8;
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
