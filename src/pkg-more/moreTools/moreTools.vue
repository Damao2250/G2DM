<template>
  <view class="page-container" :class="themeClass">
    <PageHeader title="🪄 更多工具" subtitle="脑洞试验区 · 下一批奇怪功能都在这里排队" />

    <view class="page-content">
      <view class="intro-card">
        <text class="intro-title">收录 {{ moreToolIdeas.length }} 个脑洞工具</text>
        <text class="intro-desc"
          >现在每张卡片都能直接进入，试试看哪一个最像你下一步会真的用到的奇怪功能。</text
        >
      </view>

      <ToolGrid :items="moreToolIdeas" @select="openTool" />
    </view>
    <FeedbackHost />
  </view>
</template>

<route lang="json5">
{
  style: {
    navigationBarTitleText: '更多工具'
  }
}
</route>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '更多工具 - DM工具箱',
    path: '/pkg-more/moreTools/moreTools',
    imageUrl: '/static/dm-logo.png'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import PageHeader from '@/components/PageHeader.vue'
import ToolGrid from '@/components/ToolGrid.vue'
import { moreToolIdeas } from '../utils/moreTools'
import { recordToolUsage } from '@/utils/toolUsage'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

const openTool = (item: { title: string; url?: string }) => {
  if (!item.url) {
    return
  }

  recordToolUsage(
    {
      title: item.title,
      url: item.url
    },
    'more-tools'
  )

  uni.navigateTo({
    url: item.url
  })
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.page-container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding-bottom: calc(48rpx + env(safe-area-inset-bottom));
}

.page-content {
  padding: $app-spacing-lg;
}

.intro-card {
  background: linear-gradient(135deg, rgba(0, 122, 255, 0.1) 0%, rgba(90, 200, 250, 0.08) 100%);
  border: 1rpx solid rgba(0, 122, 255, 0.12);
  border-radius: $app-radius-lg;
  padding: 28rpx 32rpx;
  margin-bottom: $app-spacing-lg;
  box-shadow: $app-shadow-soft;
}

.intro-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.intro-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  line-height: 1.7;
  color: $app-text-secondary;
}
</style>
