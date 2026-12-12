<template>
  <view class="container" :class="themeClass">
    <PageHeader title="🗂️ 数据管理" subtitle="查看和清理本地数据" />

    <view class="page-content">
      <AppCard padding="lg">
        <view class="summary">
          <view class="summary-item">
            <text class="summary-label">已用空间</text>
            <text class="summary-value">{{ formatBytes(totalSize) }}</text>
          </view>
          <view class="summary-item">
            <text class="summary-label">数据项</text>
            <text class="summary-value">{{ entries.length }}</text>
          </view>
          <view class="summary-item">
            <text class="summary-label">上限</text>
            <text class="summary-value">{{ limitText }}</text>
          </view>
        </view>
      </AppCard>

      <AppCard padding="none" class="list-card">
        <view v-if="entries.length === 0" class="empty-state">
          <text class="empty-title">暂无本地数据</text>
          <text class="empty-desc">使用工具后，数据会出现在这里。</text>
        </view>

        <view v-for="entry in entries" :key="entry.key" class="data-row">
          <view class="data-copy">
            <text class="data-label">{{ entry.label }}</text>
            <text class="data-key">{{ entry.key }}</text>
          </view>
          <text class="data-size">{{ entry.sizeText }}</text>
          <AppButton variant="danger" size="sm" @click="clearEntry(entry)">清除</AppButton>
        </view>
      </AppCard>

      <AppButton
        variant="danger"
        size="lg"
        block
        :disabled="entries.length === 0"
        @click="clearAll"
      >
        清空全部数据
      </AppButton>
    </view>

    <FeedbackHost />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { dialog, toast } from '@/utils/feedback'
import { STORAGE_KEY_LABELS, formatBytes, getByteSize } from '@/utils/storage'
import { useTheme } from '@/utils/theme'

interface StorageEntry {
  key: string
  label: string
  size: number
  sizeText: string
}

const { themeClass } = useTheme()
const entries = ref<StorageEntry[]>([])
const totalSize = ref(0)
const limitSize = ref(0)

const limitText = computed(() => {
  if (!Number.isFinite(limitSize.value) || limitSize.value > 1024 * 1024 * 1024) {
    return '不限'
  }

  return formatBytes(limitSize.value)
})

const loadEntries = async () => {
  try {
    const info = await uni.getStorageInfo()
    const keys = info.keys || []

    totalSize.value = (info.currentSize || 0) * 1024
    limitSize.value = (info.limitSize || 0) * 1024

    const result: StorageEntry[] = []

    for (const key of keys) {
      try {
        const res = await uni.getStorage({ key })
        const raw = typeof res.data === 'string' ? res.data : JSON.stringify(res.data)
        const size = getByteSize(raw || '')

        result.push({
          key,
          label: STORAGE_KEY_LABELS[key] || key,
          size,
          sizeText: formatBytes(size)
        })
      } catch {
        // 跳过读取失败的缓存项
      }
    }

    result.sort((left, right) => right.size - left.size)
    entries.value = result
  } catch {
    entries.value = []
  }
}

const clearEntry = async (entry: StorageEntry) => {
  const confirmed = await dialog.confirm({
    title: '清除数据',
    content: `确定要清除「${entry.label}」吗？此操作不可恢复。`,
    confirmText: '清除',
    confirmColor: '#ff3b30'
  })

  if (!confirmed) {
    return
  }

  try {
    uni.removeStorageSync(entry.key)
    toast.success('已清除')
    await loadEntries()
  } catch {
    toast.error('清除失败')
  }
}

const clearAll = async () => {
  const confirmed = await dialog.confirm({
    title: '清空全部数据',
    content: '确定要清空所有本地数据吗？此操作不可恢复。',
    confirmText: '清空',
    confirmColor: '#ff3b30'
  })

  if (!confirmed) {
    return
  }

  try {
    await uni.clearStorage()
    toast.success('已清空')
    await loadEntries()
  } catch {
    toast.error('清空失败')
  }
}

onShow(() => {
  void loadEntries()
})
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
}

.page-content {
  padding: 24rpx 32rpx 40rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.summary {
  display: flex;
  justify-content: space-between;
  gap: 16rpx;
}

.summary-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.summary-label {
  font-size: 22rpx;
  color: $app-text-tertiary;
}

.summary-value {
  font-size: 32rpx;
  font-weight: 700;
  color: $app-text-primary;
}

.list-card {
  overflow: hidden;
}

.data-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  border-top: 1rpx solid $app-border;

  &:first-child {
    border-top: none;
  }
}

.data-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.data-label {
  font-size: 28rpx;
  color: $app-text-primary;
}

.data-key {
  font-size: 20rpx;
  color: $app-text-tertiary;
  word-break: break-all;
}

.data-size {
  font-size: 24rpx;
  color: $app-text-secondary;
}

.empty-state {
  padding: 64rpx 32rpx;
  text-align: center;
}

.empty-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.empty-desc {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  color: $app-text-secondary;
}
</style>
