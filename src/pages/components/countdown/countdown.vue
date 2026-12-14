<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="📅 幸运日" subtitle="快速查看和计算重要日期" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 添加新纪念日 -->
      <view class="add-section">
        <view class="section-title">添加新幸运日</view>
        <AppCard padding="lg">
          <view class="input-item">
            <AppInput
              v-model="newEvent.title"
              placeholder="幸运日名称 (如: 生日、纪念日)"
              clearable
            />
          </view>

          <view class="input-item">
            <picker mode="date" @change="onDateChange">
              <view class="date-picker">
                <view class="date-picker-row">
                  <text>{{ newEvent.date || '请选择日期' }}</text>
                  <text class="picker-arrow">▼</text>
                </view>
                <text v-if="newEvent.date" class="date-picker-lunar"
                  >农历 {{ getLunarText(newEvent.date) }}</text
                >
              </view>
            </picker>
          </view>

          <AppButton
            class="submit-btn"
            variant="primary"
            size="lg"
            block
            icon="add"
            :disabled="!newEvent.title || !newEvent.date"
            @click="addEvent"
          >
            添加
          </AppButton>
        </AppCard>
      </view>

      <!-- 快捷选项 -->
      <view class="quick-add-section">
        <view class="section-title">快捷添加</view>
        <view class="quick-buttons">
          <button class="quick-btn" @click="addQuickEvent('幸运日')">
            <text class="quick-icon"> 🎉</text>
            <text class="quick-text">幸运日</text>
          </button>
          <button class="quick-btn" @click="addQuickEvent('生日')">
            <text class="quick-icon">🎂</text>
            <text class="quick-text">生日</text>
          </button>
          <button class="quick-btn" @click="addQuickEvent('节日')">
            <text class="quick-icon">🎄</text>
            <text class="quick-text">节日</text>
          </button>
          <button class="quick-btn" @click="addQuickEvent('假期')">
            <text class="quick-icon">✈️</text>
            <text class="quick-text">假期</text>
          </button>
        </view>
      </view>

      <!-- 幸运日列表 -->
      <view class="events-section">
        <view class="events-header">
          <view class="section-title">{{ events.length > 0 ? '我的幸运日' : '暂无幸运日' }}</view>
          <view
            class="lunar-toggle"
            role="switch"
            aria-label="显示农历"
            :aria-checked="showLunar"
            @click="toggleLunar"
          >
            <text class="lunar-toggle-label">农历</text>
            <view class="mini-switch" :class="{ active: showLunar }">
              <view class="mini-switch-dot"></view>
            </view>
          </view>
        </view>

        <view v-for="(event, index) in events" :key="index" class="event-card">
          <!-- 删除按钮 -->
          <view class="delete-btn" @click="deleteEvent(index)">
            <text>✕</text>
          </view>

          <!-- 主内容区 -->
          <view class="event-main">
            <!-- 事件信息 -->
            <view class="event-info">
              <text class="event-title"
                >{{ event.title
                }}<text class="event-date"
                  >（{{ event.date
                  }}<text v-if="showLunar"> · 农历 {{ getLunarText(event.date) }}</text
                  >）</text
                ><text class="edit-btn" @click="startEdit(index)">✏️</text></text
              >

              <view class="event-details">
                <view v-if="event.daysUntil >= 0" class="detail-item">
                  <text class="detail-label">距今</text>
                  <text class="detail-value">{{ event.daysUntil }}天</text>
                </view>
                <view v-else class="detail-item">
                  <text class="detail-label">已过</text>
                  <text class="detail-value">{{ Math.abs(event.daysUntil) }}天</text>
                </view>
                <view class="detail-item">
                  <text class="detail-label">年/月/日</text>
                  <text class="detail-value"
                    >{{ event.yearsPassed }}年{{ event.monthsPassed }}月{{
                      event.daysInMonth
                    }}天</text
                  >
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 清空全部 -->
      <view v-if="events.length > 0" class="clear-section">
        <button class="clear-btn" @click="clearAll">
          <text class="btn-icon">🗑️</text>
          <text class="btn-text">清空全部</text>
        </button>
      </view>

      <!-- 提示 -->
      <view class="tips-section">
        <view class="tips-title">💡 功能说明</view>
        <view class="tips-content">
          <text class="tip-item">• 快速计算距离目标日期还有多少天</text>
          <text class="tip-item">• 支持未来和过去的日期查看</text>
          <text class="tip-item">• 所有记录自动保存到本地</text>
        </view>
      </view>
    </view>

    <!-- 编辑对话框 -->
    <view v-if="editingIndex !== null" class="modal-overlay" @click="cancelEdit">
      <view class="modal-content" @click.stop>
        <view class="modal-title">编辑幸运日</view>

        <view class="modal-body">
          <view class="modal-input-item">
            <text class="modal-label">名称</text>
            <input
              v-model="editingEvent.title"
              type="text"
              placeholder="幸运日名称"
              class="modal-input"
            />
          </view>

          <view class="modal-input-item">
            <text class="modal-label">日期</text>
            <picker
              mode="date"
              :value="editingEvent.date"
              @change="(e: any) => (editingEvent.date = e.detail.value)"
            >
              <view class="modal-date-picker">
                <view class="date-picker-row">
                  <text>{{ editingEvent.date || '请选择日期' }}</text>
                  <text class="picker-arrow">▼</text>
                </view>
                <text v-if="editingEvent.date" class="date-picker-lunar"
                  >农历 {{ getLunarText(editingEvent.date) }}</text
                >
              </view>
            </picker>
          </view>
        </view>

        <view class="modal-actions">
          <button class="modal-btn cancel-btn" @click="cancelEdit">取消</button>
          <button class="modal-btn confirm-btn" @click="saveEdit">保存</button>
        </view>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  name: 'Countdown',
  ...getShareConfig({
    title: '幸运日/纪念日 - DM工具箱',
    path: '/pages/components/countdown/countdown'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { getLunarText } from '@/utils/lunar'
import { useCountdown } from './useCountdown'

const {
  themeClass,
  events,
  newEvent,
  editingEvent,
  editingIndex,
  showLunar,
  toggleLunar,
  addEvent,
  addQuickEvent,
  saveEdit,
  cancelEdit,
  startEdit,
  deleteEvent,
  clearAll,
  onDateChange
} = useCountdown()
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

/* 段落标题 */
.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 20rpx;
  margin-left: 10rpx;
}

/* 添加区域 */
.add-section {
  margin-bottom: 30rpx;
}

.input-item {
  margin-bottom: 20rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.date-picker {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  min-height: 88rpx;
  padding: 12rpx 24rpx;
  border: 2rpx solid transparent;
  border-radius: $app-radius-md;
  background: $app-surface-muted;
  font-size: 28rpx;
  color: $app-text-primary;
}

.date-picker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.date-picker-lunar {
  font-size: 22rpx;
  color: $app-text-secondary;
}

.picker-arrow {
  font-size: 20rpx;
  color: $app-text-tertiary;
}

.submit-btn {
  margin-top: 20rpx;
}

/* 事件列表 */
.events-section {
  margin-bottom: 30rpx;

  .section-title {
    margin-bottom: 16rpx;
  }
}

.event-card {
  background: $app-surface;
  border-radius: 20rpx;
  padding: 20rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
  position: relative;
  overflow: hidden;
}

.event-main {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.delete-btn {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: $app-bg-primary;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: $app-text-tertiary;

  &:active {
    background: $app-surface-muted;
  }
}

.edit-btn {
  display: inline-block;
  width: 40rpx;
  height: 40rpx;
  line-height: 40rpx;
  text-align: center;
  font-size: 24rpx;
  color: $app-primary-color;
  margin-left: 12rpx;
}

.event-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding-right: 10rpx;
}

.event-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.event-date {
  font-size: 24rpx;
  color: $app-text-tertiary;
}

.event-details {
  display: flex;
  gap: 8rpx;
  margin-top: 8rpx;
}

.detail-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  min-height: 72rpx;
  padding: 12rpx 8rpx;
  background: $app-bg-primary;
  border-radius: 8rpx;
  font-size: 22rpx;
}

.detail-label {
  color: $app-text-tertiary;
  font-size: 20rpx;
}

.detail-value {
  color: $app-primary-color;
  font-weight: 600;
  font-size: 24rpx;
}

/* 快捷按钮 */
.quick-add-section {
  margin-bottom: 30rpx;
}

.quick-buttons {
  display: flex;
  gap: 8rpx;
}

.quick-btn {
  /* 用 flex 均分宽度，避免 calc(25% - x) + gap 在安卓上因取整换行 */
  flex: 1 1 0;
  min-width: 0;
  margin: 0;
  height: 160rpx;
  background: $app-surface;
  border: 1rpx solid rgba(60, 60, 67, 0.12);
  border-radius: 20rpx;
  padding: 16rpx 8rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  transition: all 0.2s ease;

  &:active {
    background: $app-surface-muted;
    border-color: $app-primary-color;
    box-shadow: 0 4rpx 12rpx rgba(47, 93, 80, 0.15);
  }
}

.quick-icon {
  font-size: 52rpx;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60rpx;
}

.quick-text {
  font-size: 24rpx;
  color: $app-text-primary;
  font-weight: 500;
  text-align: center;
  line-height: 1.2;
  max-width: 100%;
  word-break: break-word;
}

/* 清空区域 */
.clear-section {
  margin-bottom: 20rpx;
}

.clear-btn {
  width: 100%;
  height: 80rpx;
  border: none;
  border-radius: 20rpx;
  background: $app-bg-primary;
  color: $app-text-tertiary;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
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

/* 编辑对话框 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-content {
  background: $app-surface;
  border-radius: 20rpx;
  padding: 32rpx;
  width: 90%;
  max-width: 600rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.12);
}

.modal-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 24rpx;
  text-align: center;
}

.modal-body {
  margin-bottom: 28rpx;
}

.modal-input-item {
  margin-bottom: 20rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.modal-label {
  display: block;
  font-size: 26rpx;
  color: $app-text-secondary;
  font-weight: 500;
  margin-bottom: 10rpx;
}

.modal-input {
  width: 100%;
  padding: 12rpx 14rpx;
  font-size: 28rpx;
  border: 1rpx solid rgba(60, 60, 67, 0.12);
  border-radius: 8rpx;
  background: $app-bg-primary;
  height: 56rpx;

  &:focus {
    border-color: $app-primary-color;
    background: $app-surface;
  }
}

.modal-date-picker {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  padding: 12rpx 14rpx;
  border: 1rpx solid rgba(60, 60, 67, 0.12);
  border-radius: 8rpx;
  background: $app-bg-primary;
  font-size: 28rpx;
  color: $app-text-primary;
}

.modal-actions {
  display: flex;
  gap: 12rpx;
}

.modal-btn {
  flex: 1;
  height: 80rpx;
  border: none;
  border-radius: 8rpx;
  font-size: 28rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cancel-btn {
  background: $app-bg-primary;
  color: $app-text-secondary;
}

.confirm-btn {
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  color: white;
}

.events-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.events-header .section-title {
  margin-bottom: 0;
  margin-left: 0;
}

.lunar-toggle {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.lunar-toggle-label {
  font-size: 22rpx;
  color: rgba(60, 60, 67, 0.6);
}

.mini-switch {
  width: 64rpx;
  height: 36rpx;
  padding: 3rpx;
  border-radius: 999rpx;
  background: rgba(120, 120, 128, 0.16);
  display: flex;
  align-items: center;
  transition: background 0.2s ease;

  &.active {
    background: $app-primary-color;
  }
}

.mini-switch-dot {
  width: 30rpx;
  height: 30rpx;
  border-radius: 50%;
  background: $app-surface;
  box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.15);
  transition: transform 0.2s ease;

  .mini-switch.active & {
    transform: translateX(28rpx);
  }
}
</style>
