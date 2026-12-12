<template>
  <view class="container" :class="themeClass">
    <PageHeader title="⚙️ 系统设置" subtitle="应用管理与维护" />

    <view class="page-content">
      <view class="group">
        <view class="group-header">概览</view>
        <view class="row">
          <view class="row-icon">
            <wd-icon name="save" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">当前缓存</text>
          </view>
          <text class="row-value">{{ storageSize }}</text>
        </view>
        <view class="row">
          <view class="row-icon">
            <wd-icon name="info-circle" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">应用版本</text>
          </view>
          <text class="row-value">{{ appVersion }}</text>
        </view>
        <view class="row">
          <view class="row-icon">
            <wd-icon name="time" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">最近备份</text>
          </view>
          <text class="row-value">{{ lastBackupTime }}</text>
        </view>
      </view>

      <view class="group">
        <view class="group-header">外观</view>
        <view class="row row-multi">
          <view class="row-main">
            <view class="row-icon">
              <wd-icon name="eye" size="30rpx" color="#007aff" />
            </view>
            <view class="row-copy">
              <text class="row-title">主题模式</text>
              <text class="row-desc">默认跟随系统，也可以手动指定</text>
            </view>
          </view>
          <view class="row-actions">
            <view class="theme-segment">
              <view
                v-for="option in themeOptions"
                :key="option.value"
                class="theme-option"
                :class="{ active: themeMode === option.value }"
                @click="setThemeMode(option.value)"
              >
                {{ option.label }}
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="group">
        <view class="group-header">交互</view>
        <view class="row">
          <view class="row-icon">
            <wd-icon name="mobile" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">震动反馈</text>
            <text class="row-desc">成功、失败和长按操作时触发震动</text>
          </view>
          <switch :checked="hapticsEnabled" color="var(--app-primary)" @change="toggleHaptics" />
        </view>
      </view>

      <view class="group">
        <view class="group-header">操作</view>
        <view class="row" role="button" aria-label="清除缓存" @click="clearCache">
          <view class="row-icon danger">
            <wd-icon name="delete" size="30rpx" color="#ff3b30" />
          </view>
          <view class="row-copy">
            <text class="row-title">清除缓存</text>
            <text class="row-desc">清除所有本地缓存数据</text>
          </view>
          <text class="row-chevron">›</text>
        </view>
        <view class="row" role="button" aria-label="重启应用" @click="restartApp">
          <view class="row-icon">
            <wd-icon name="refresh" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">重启应用</text>
            <text class="row-desc">重新加载应用并返回首页</text>
          </view>
          <text class="row-chevron">›</text>
        </view>
        <view class="row" role="button" aria-label="检查更新" @click="checkUpdate">
          <view class="row-icon">
            <wd-icon name="download" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">检查更新</text>
            <text class="row-desc">{{
              isCheckingUpdate ? '正在检查新版本' : '检查新版本并更新'
            }}</text>
          </view>
          <text class="row-chevron">›</text>
        </view>
        <view class="row" role="button" aria-label="工具管理" @click="goToToolsManager">
          <view class="row-icon">
            <wd-icon name="tools" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">工具管理</text>
            <text class="row-desc">调整菜单显示顺序和显示状态</text>
          </view>
          <text class="row-chevron">›</text>
        </view>
        <view class="row" role="button" aria-label="数据管理" @click="goToDataManager">
          <view class="row-icon">
            <wd-icon name="folder" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">数据管理</text>
            <text class="row-desc">查看和清理本地数据</text>
          </view>
          <text class="row-chevron">›</text>
        </view>
      </view>

      <view class="group">
        <view class="group-header">备份与恢复</view>
        <view class="row row-multi">
          <view class="row-main">
            <view class="row-icon">
              <wd-icon name="upload" size="30rpx" color="#007aff" />
            </view>
            <view class="row-copy">
              <text class="row-title">导出备份</text>
              <text class="row-desc">先文件导出，再发送备份文件</text>
            </view>
          </view>
          <view class="row-actions">
            <AppButton size="sm" variant="secondary" pill @click="exportToFile">文件导出</AppButton>
            <AppButton size="sm" variant="secondary" pill @click="exportToClipboard"
              >剪切板</AppButton
            >
            <AppButton
              v-if="canShareLastBackupFile"
              size="sm"
              variant="secondary"
              pill
              @click="shareLastBackupFile"
            >
              发送
            </AppButton>
          </view>
        </view>

        <view class="row row-multi">
          <view class="row-main">
            <view class="row-icon">
              <wd-icon name="download" size="30rpx" color="#007aff" />
            </view>
            <view class="row-copy">
              <text class="row-title">导入备份</text>
              <text class="row-desc">支持文件与剪切板导入，会覆盖当前数据</text>
            </view>
          </view>
          <view class="row-actions">
            <AppButton size="sm" variant="secondary" pill @click="importFromFile"
              >导入文件</AppButton
            >
            <AppButton size="sm" variant="secondary" pill @click="importFromClipboard"
              >导入剪切板</AppButton
            >
          </view>
        </view>

        <view class="row row-multi">
          <view class="row-main">
            <view class="row-icon">
              <wd-icon name="notification" size="30rpx" color="#007aff" />
            </view>
            <view class="row-copy">
              <text class="row-title">备份提醒</text>
              <text class="row-desc">当前每 {{ backupReminderDays }} 天提醒一次</text>
            </view>
          </view>
          <view class="row-actions">
            <AppButton size="sm" variant="secondary" pill @click="changeBackupReminderDays"
              >提醒频率</AppButton
            >
            <AppButton size="sm" variant="secondary" pill @click="checkBackupReminder(true)"
              >立即检查</AppButton
            >
          </view>
        </view>

        <view class="row" role="button" aria-label="设置同步" @click="goToSettingsSync">
          <view class="row-icon">
            <wd-icon name="qrcode" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">设置同步</text>
            <text class="row-desc">通过二维码同步工具顺序和偏好</text>
          </view>
          <text class="row-chevron">›</text>
        </view>
      </view>

      <view class="group">
        <view class="group-header">系统信息</view>
        <view class="row">
          <view class="row-copy"><text class="row-title">平台</text></view>
          <text class="row-value">{{ systemInfo.platformLabel }}</text>
        </view>
        <view class="row">
          <view class="row-copy"><text class="row-title">系统版本</text></view>
          <text class="row-value">{{ systemInfo.osVersion }}</text>
        </view>
        <view class="row">
          <view class="row-copy"><text class="row-title">机型</text></view>
          <text class="row-value">{{ systemInfo.model }}</text>
        </view>
        <view class="row">
          <view class="row-copy"><text class="row-title">屏幕高度</text></view>
          <text class="row-value">{{ systemInfo.screenHeight }}px</text>
        </view>
      </view>

      <view class="group">
        <view class="group-header">开发者</view>
        <view class="row" role="button" aria-label="设计系统" @click="goToDesignSystem">
          <view class="row-icon">
            <wd-icon name="tools" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">设计系统</text>
            <text class="row-desc">预览按钮、输入框、卡片和主题</text>
          </view>
          <text class="row-chevron">›</text>
        </view>
      </view>

      <view class="group">
        <view class="group-header">关于</view>
        <view class="row">
          <view class="row-copy">
            <text class="row-title">DM工具箱</text>
            <text class="row-desc">集成多种不实用功能的离线工具</text>
          </view>
          <text class="row-value">v{{ appVersion }}</text>
        </view>
        <view class="row" role="button" aria-label="诊断信息" @click="showDiagnostics">
          <view class="row-icon">
            <wd-icon name="warning" size="30rpx" color="#ff9f0a" />
          </view>
          <view class="row-copy">
            <text class="row-title">诊断信息</text>
            <text class="row-desc">查看最近的错误记录</text>
          </view>
          <text class="row-chevron">›</text>
        </view>
        <view class="row" role="button" aria-label="更新日志" @click="showChangelog">
          <view class="row-icon">
            <wd-icon name="info-circle" size="30rpx" color="#007aff" />
          </view>
          <view class="row-copy">
            <text class="row-title">更新日志</text>
            <text class="row-desc">查看最近版本的主要变化</text>
          </view>
          <text class="row-chevron">›</text>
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
    title: '系统设置 - DM工具箱',
    path: '/pages/components/systemSettings/systemSettings'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { useSystemSettings } from './useSystemSettings'

const {
  themeClass,
  themeMode,
  setThemeMode,
  themeOptions,
  hapticsEnabled,
  toggleHaptics,
  storageSize,
  appVersion,
  lastBackupTime,
  backupReminderDays,
  canShareLastBackupFile,
  changeBackupReminderDays,
  checkBackupReminder,
  checkUpdate,
  clearCache,
  exportToClipboard,
  exportToFile,
  goToDataManager,
  goToDesignSystem,
  goToSettingsSync,
  goToToolsManager,
  importFromClipboard,
  importFromFile,
  isCheckingUpdate,
  restartApp,
  shareLastBackupFile,
  showChangelog,
  showDiagnostics,
  systemInfo
} = useSystemSettings()
</script>

<style lang="scss" scoped>
@use '../../../styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding: 0 0 40rpx 0;
}

.page-content {
  padding: 30rpx;
}

/* iOS 分组列表 */
.group {
  background: $app-surface;
  border-radius: $app-radius-lg;
  box-shadow: $app-shadow-soft;
  overflow: hidden;
  margin-bottom: 28rpx;
}

.group-header {
  padding: 20rpx 24rpx 8rpx;
  font-size: 22rpx;
  color: $app-text-secondary;
  text-transform: uppercase;
  letter-spacing: 1rpx;
}

.row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  border-top: 1rpx solid $app-border;

  &:first-of-type {
    border-top: none;
  }

  &:active {
    background: $app-surface-muted;
  }
}

.row-icon {
  width: 56rpx;
  height: 56rpx;
  flex: 0 0 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 122, 255, 0.1);
  border-radius: 14rpx;

  &.danger {
    background: rgba(255, 59, 48, 0.1);
  }
}

.row-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2rpx;
}

.row-title {
  font-size: 28rpx;
  color: $app-text-primary;
}

.row-desc {
  font-size: 22rpx;
  color: $app-text-secondary;
}

.row-value {
  font-size: 26rpx;
  color: $app-text-secondary;
}

.row-chevron {
  font-size: 32rpx;
  color: $app-text-tertiary;
  line-height: 1;
}

.row-multi {
  flex-direction: column;
  align-items: stretch;
}

.row-main {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.row-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 14rpx;
}

.theme-segment {
  display: flex;
  padding: 4rpx;
  background: $app-surface-muted;
  border-radius: $app-radius-full;
}

.theme-option {
  padding: 8rpx 18rpx;
  border-radius: $app-radius-full;
  font-size: 24rpx;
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
</style>
