<template>
  <view class="page-header" :style="headerStyle">
    <view class="header-main">
      <view class="header-back" role="button" aria-label="返回" @click="goBack">
        <wd-icon name="arrow-left" size="32rpx" color="var(--app-text-primary)" />
      </view>
      <view v-if="iconName" class="header-icon" :style="iconStyle">
        <wd-icon :name="iconName" size="40rpx" color="#ffffff" />
      </view>
      <view v-else-if="icon" class="header-icon" :style="iconStyle">
        {{ icon }}
      </view>
      <view class="header-copy">
        <view class="header-title">{{ text }}</view>
        <view v-if="subtitle" class="header-subtitle">{{ subtitle }}</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getToolIconName } from '@/utils/toolIcons'
import { getToolColor } from '@/utils/toolColors'
import { getHeaderPaddingTop } from '@/utils/layout'

interface Props {
  title: string
  subtitle?: string
}

const props = defineProps<Props>()

const titleParts = computed(() => {
  const raw = (props.title || '').trim()
  const [first, ...rest] = raw.split(/\s+/)

  // 标题约定为「emoji + 空格 + 文案」，把 emoji 拆出来放进图标块
  if (rest.length > 0 && first && !/^[A-Za-z0-9]+$/.test(first)) {
    return {
      icon: first,
      text: rest.join(' ')
    }
  }

  return {
    icon: '',
    text: raw
  }
})

const icon = computed(() => titleParts.value.icon)
const text = computed(() => titleParts.value.text)
const iconName = computed(() => getToolIconName(text.value))

const currentRoute = computed(() => {
  const pages = getCurrentPages()
  const current = pages[pages.length - 1]
  const route = current?.route || ''
  return route ? `/${route}` : ''
})

const iconStyle = computed(() => {
  const color = getToolColor(currentRoute.value || text.value)

  return {
    background: color.gradient,
    boxShadow: color.iconShadow
  }
})

// 小程序：用真实状态栏高度撑开顶部留白，避免标题贴到刘海/状态栏
const headerStyle = computed<Record<string, string>>(() => {
  let paddingTop = ''
  // #ifdef MP
  paddingTop = `${getHeaderPaddingTop(24)}px`
  // #endif
  return paddingTop ? { paddingTop } : {}
})

const goBack = () => {
  const pages = getCurrentPages()

  if (pages.length > 1) {
    uni.navigateBack()
    return
  }

  uni.reLaunch({
    url: '/pages/index/index'
  })
}
</script>

<style lang="scss" scoped>
@use '../styles/theme.scss' as *;

.page-header {
  position: sticky;
  top: 0;
  z-index: 100;
  padding: 20rpx 32rpx 24rpx;
  background: var(--app-header-bg);
  backdrop-filter: blur(20px);
  border-bottom: 1rpx solid $app-border;

  /* #ifdef MP */
  /* 兜底值，实际由内联样式按真实状态栏高度覆盖 */
  padding-top: calc(var(--status-bar-height) + 24rpx);
  padding-right: 180rpx;
  /* #endif */
}

.header-main {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.header-back {
  width: 64rpx;
  height: 64rpx;
  flex: 0 0 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(118, 118, 128, 0.12);

  &:active {
    background: rgba(118, 118, 128, 0.2);
  }
}

.header-icon {
  width: 72rpx;
  height: 72rpx;
  flex: 0 0 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 20rpx;
  box-shadow: 0 8rpx 18rpx rgba(0, 0, 0, 0.16);
  font-size: 36rpx;
  line-height: 1;
}

.header-copy {
  flex: 1;
  min-width: 0;
}

.header-title {
  font-size: 44rpx;
  font-weight: 700;
  color: $app-text-primary;
  letter-spacing: -0.8rpx;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-subtitle {
  margin-top: 4rpx;
  font-size: 24rpx;
  color: $app-text-secondary;
  line-height: 1.5;
}
</style>
