<template>
  <view class="home-page" :class="themeClass" :style="homeBackgroundStyle">
    <scroll-view
      class="home-scroll"
      :scroll-y="scrollEnabled"
      :scroll-top="scrollTop"
      :scroll-with-animation="false"
      :show-scrollbar="false"
      @scroll="handleScroll"
    >
      <view class="home" :style="homeStyle">
        <view class="home-top">
          <view class="home-heading">
            <text class="home-eyebrow">{{ todayLabel }}</text>
            <text class="home-title">工具箱</text>
          </view>
          <view class="home-action" role="button" aria-label="系统设置" @click="goSettings">
            <wd-icon name="setting" size="32rpx" color="rgba(60, 60, 67, 0.6)" />
          </view>
        </view>

        <view class="search-box">
          <wd-icon name="search" size="30rpx" color="rgba(60, 60, 67, 0.6)" />
          <input
            v-model="keyword"
            class="search-input"
            type="text"
            placeholder="搜索工具"
            confirm-type="search"
            @confirm="saveSearchHistory"
            @focus="handleSearchFocus"
            @blur="handleSearchBlur"
          />
          <text
            v-if="keyword"
            class="search-clear"
            role="button"
            aria-label="清空搜索"
            @click="keyword = ''"
            >✕</text
          >
        </view>

        <view v-if="searchFocused && !keyword && searchHistory.length > 0" class="search-history">
          <view class="search-history__head">
            <text class="search-history__title">最近搜索</text>
            <text
              class="search-history__clear"
              role="button"
              aria-label="清空搜索历史"
              @click="clearSearchHistory"
              >清空</text
            >
          </view>
          <view class="search-history__list">
            <view
              v-for="item in searchHistory"
              :key="item"
              class="search-history__item"
              role="button"
              :aria-label="item"
              @click="applySearchHistory(item)"
            >
              {{ item }}
            </view>
          </view>
        </view>

        <view class="hero">
          <view class="hero-badge">DM</view>
          <view class="hero-title">今天想用点什么？</view>
          <view class="hero-desc">从最近使用继续，或者挑一个顺手的工具。</view>
          <view class="hero-meta">
            <text class="hero-meta-item">{{ toolsList.length }} 个工具</text>
            <view class="hero-meta-dot"></view>
            <text class="hero-meta-item">本地优先</text>
          </view>
        </view>

        <view v-if="recentTools.length > 0 && !keyword" class="section">
          <view class="section-head">
            <text class="section-title">最近使用</text>
          </view>
          <view class="recent-list">
            <view
              v-for="item in recentTools"
              :key="item.url"
              class="recent-item"
              role="button"
              :aria-label="item.title"
              @click="gotoPage(item)"
            >
              <view class="recent-icon" :style="getRecentStyle(item.url)">
                <wd-icon
                  :name="getToolIconName(item.title) || 'app'"
                  size="44rpx"
                  color="#ffffff"
                />
              </view>
              <text class="recent-name">{{ item.title }}</text>
            </view>
          </view>
        </view>

        <view class="section">
          <view class="section-head">
            <view class="section-heading">
              <text class="section-title">{{ keyword ? '搜索结果' : '全部工具' }}</text>
              <text v-if="!keyword" class="sort-hint">长按卡片可拖动排序</text>
            </view>
            <text class="section-meta">{{ filteredTools.length }} 个工具</text>
          </view>

          <ToolGrid
            v-if="filteredTools.length > 0"
            :items="filteredTools"
            align="center"
            :sortable="!keyword"
            :get-scroll-top="getScrollTop"
            :scroll-to="scrollToPosition"
            @select="gotoPage"
            @reorder="handleReorder"
            @reorder-end="handleReorderEnd"
            @drag-start="handleDragStart"
            @drag-end="handleDragEnd"
          />

          <view v-else class="empty-state">
            <text class="empty-title">没有找到相关工具</text>
            <text class="empty-desc">换个关键词试试，或者看看这些常用工具。</text>
            <view class="empty-actions">
              <AppButton variant="secondary" size="sm" @click="keyword = ''">清空搜索</AppButton>
            </view>

            <view v-if="recommendedTools.length > 0" class="recommend-section">
              <text class="recommend-title">试试这些</text>
              <ToolGrid
                :items="recommendedTools"
                align="center"
                :sortable="false"
                @select="gotoPage"
              />
            </view>
          </view>
        </view>

        <view class="home-footer">
          <text class="footer-text">本地优先 · 无需登录 · v{{ appVersion }}</text>
        </view>
      </view>
    </scroll-view>
    <InstallPrompt />
    <Onboarding />
    <FeedbackHost />
  </view>
</template>

<route lang="json5">
{
  style: {
    navigationBarTitleText: 'DM工具箱',
    navigationStyle: 'custom'
  }
}
</route>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: 'DM工具箱 - 不实用的工具',
    path: '/pages/index/index',
    imageUrl: '/static/dm-logo.png'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import Onboarding from '@/components/Onboarding.vue'
import InstallPrompt from '@/components/InstallPrompt.vue'
import { toast } from '@/utils/feedback'
import { computed, ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import ToolGrid from '@/components/ToolGrid.vue'
import AppButton from '@/components/ui/AppButton.vue'
import dayjs from '@/utils/dayjs'
import { getToolsList, getVisibleTools, saveToolsOrder, type ToolItem } from '@/utils/toolsManager'
import { getToolUsageHistory, recordToolUsage } from '@/utils/toolUsage'
import { getToolColor } from '@/utils/toolColors'
import { getToolIconName } from '@/utils/toolIcons'
import { readRaw, writeRaw, STORAGE_KEYS } from '@/utils/storage'
import { buildToolSearchIndex, matchesToolQuery } from '@/utils/toolSearch'
import { useTheme } from '@/utils/theme'
import { getHeaderPaddingTop } from '@/utils/layout'

const { themeClass, resolvedTheme } = useTheme()

// 小程序：page 元素背景只跟随系统主题，这里用内联样式兜底，
// 确保手动切换深色后首页背景立即变深（不依赖 WXSS 是否已刷新）
const homeBackgroundStyle = computed<Record<string, string>>(() => {
  let style: Record<string, string> = {}
  // #ifdef MP
  style = { backgroundColor: resolvedTheme.value === 'dark' ? '#000000' : '#f2f2f7' }
  // #endif
  return style
})

// 小程序：用真实状态栏高度撑开顶部留白，避免标题贴到刘海/状态栏
const homeStyle = computed<Record<string, string>>(() => {
  let paddingTop = ''
  // #ifdef MP
  paddingTop = `${getHeaderPaddingTop(96)}px`
  // #endif
  return paddingTop ? { paddingTop } : {}
})

const appVersion = __APP_VERSION__
const allTools = ref<ToolItem[]>([])
const toolsList = ref<ToolItem[]>([])
const searchIndex = ref<Map<string, string>>(new Map())
const keyword = ref('')
const searchFocused = ref(false)
const searchHistory = ref<string[]>([])
let searchBlurTimer: ReturnType<typeof setTimeout> | null = null
const isSorting = ref(false)
const scrollTop = ref(0)
let currentScrollTop = 0
const getScrollTop = () => currentScrollTop

// 小程序：拖动排序时关闭 scroll-y，彻底禁止页面跟着手指滚动
// H5：touchmove 里 preventDefault 已能阻止滚动，保留 scroll-y 让自动滚动可用
const scrollEnabled = computed(() => {
  let enabled = true
  // #ifdef MP
  enabled = !isSorting.value
  // #endif
  return enabled
})

const handleScroll = (event: { detail?: { scrollTop?: number } }) => {
  currentScrollTop = event.detail?.scrollTop ?? 0
}

const scrollToPosition = (top: number) => {
  scrollTop.value = top
}

const getRecentStyle = (key: string) => {
  const color = getToolColor(key)

  return {
    background: color.gradient,
    boxShadow: color.iconShadow
  }
}

const todayLabel = computed(() => {
  const now = dayjs()
  const weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.day()]
  return `${now.format('M月D日')} · ${weekday}`
})

const filteredTools = computed(() => {
  const query = keyword.value.trim()

  if (!query) {
    return toolsList.value
  }

  return toolsList.value.filter((tool) => {
    const searchText = searchIndex.value.get(tool.url) ?? tool.title.toLowerCase()
    return matchesToolQuery(searchText, query)
  })
})

const recommendedTools = computed(() => {
  if (recentTools.value.length > 0) {
    return recentTools.value.slice(0, 4)
  }

  return toolsList.value.slice(0, 4)
})

const recentTools = computed(() => {
  const history = getToolUsageHistory()
  const toolMap = new Map(toolsList.value.map((tool) => [tool.url, tool]))
  const seen = new Set<string>()
  const result: ToolItem[] = []

  for (const record of history) {
    if (seen.has(record.url)) {
      continue
    }

    const tool = toolMap.get(record.url)

    if (!tool) {
      continue
    }

    seen.add(record.url)
    result.push(tool)

    if (result.length >= 4) {
      break
    }
  }

  return result
})

const loadTools = async () => {
  try {
    const list = await getToolsList()
    allTools.value = list
    toolsList.value = getVisibleTools(list)
    searchIndex.value = buildToolSearchIndex(toolsList.value)
  } catch (error) {
    console.error('加载工具列表失败:', error)
  }
}

const loadSearchHistory = () => {
  searchHistory.value = readRaw<string[]>(STORAGE_KEYS.searchHistory, [])
}

const saveSearchHistory = () => {
  const query = keyword.value.trim()

  if (!query) {
    return
  }

  const next = [query, ...searchHistory.value.filter((item) => item !== query)].slice(0, 8)
  searchHistory.value = next
  writeRaw(STORAGE_KEYS.searchHistory, next)
}

const handleSearchFocus = () => {
  if (searchBlurTimer) {
    clearTimeout(searchBlurTimer)
    searchBlurTimer = null
  }

  searchFocused.value = true
}

const handleSearchBlur = () => {
  searchBlurTimer = setTimeout(() => {
    searchFocused.value = false
    searchBlurTimer = null
  }, 150)
}

const applySearchHistory = (query: string) => {
  keyword.value = query
  saveSearchHistory()
  searchFocused.value = false
}

const clearSearchHistory = () => {
  searchHistory.value = []
  writeRaw(STORAGE_KEYS.searchHistory, [])
}

const handleReorder = (next: ToolItem[]) => {
  toolsList.value = next
}

const handleDragStart = () => {
  isSorting.value = true
}

const handleDragEnd = () => {
  isSorting.value = false
  // 同步 scroll-view 的 scroll-top，避免下次自动滚动因值相同而不生效
  scrollTop.value = currentScrollTop
}

const handleReorderEnd = async (next: ToolItem[]) => {
  const visibleUrlSet = new Set(next.map((tool) => tool.url))
  const hiddenTools = allTools.value.filter((tool) => !visibleUrlSet.has(tool.url))
  const merged = [...next, ...hiddenTools]

  allTools.value = merged
  toolsList.value = next

  try {
    await saveToolsOrder(merged)
    toast.show({
      title: '顺序已保存',
      icon: 'none',
      duration: 1200
    })
  } catch (error) {
    console.error('保存工具顺序失败:', error)
    toast.show({
      title: '保存顺序失败',
      icon: 'none'
    })
  }
}

const gotoPage = (item: ToolItem) => {
  if (!item.url) {
    return
  }

  recordToolUsage(
    {
      title: item.title,
      url: item.url
    },
    'home'
  )

  uni.navigateTo({
    url: item.url
  })
}

const goSettings = () => {
  uni.navigateTo({
    url: '/pages/components/systemSettings/systemSettings'
  })
}

onLoad(() => {
  void loadTools()
  loadSearchHistory()
})

onShow(() => {
  void loadTools()
})
</script>

<style lang="scss" scoped>
@use '../../styles/theme.scss' as *;

.home-page {
  height: 100vh;
  overflow: hidden;
  /* 背景跟随应用内主题，而不是系统主题 */
  background-color: $app-bg-primary;
  background-image: var(--app-page-gradient);
}

.home-scroll {
  height: 100vh;
}

.home {
  min-height: 100vh;
  padding: 32rpx 32rpx calc(48rpx + env(safe-area-inset-bottom));

  /* #ifdef MP */
  /* 兜底值，实际由内联样式按真实状态栏高度覆盖 */
  padding-top: calc(var(--status-bar-height) + 96rpx);
  /* #endif */
}

.home-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24rpx;
  margin-bottom: 24rpx;
}

.home-heading {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.home-eyebrow {
  font-size: 22rpx;
  color: $app-text-secondary;
}

.home-title {
  font-size: 56rpx;
  font-weight: 700;
  color: $app-text-primary;
  letter-spacing: -1rpx;
  line-height: 1.15;
}

.home-action {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(118, 118, 128, 0.12);
  border-radius: 50%;

  &:active {
    background: rgba(118, 118, 128, 0.2);
  }
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12rpx;
  height: 80rpx;
  padding: 0 24rpx;
  background: rgba(118, 118, 128, 0.12);
  border-radius: $app-radius-full;
  margin-bottom: 32rpx;
}

.search-input {
  flex: 1;
  height: 100%;
  font-size: 28rpx;
  color: $app-text-primary;
}

.search-clear {
  font-size: 24rpx;
  color: $app-text-secondary;
  padding: 8rpx;
}

.search-history {
  margin: -16rpx 0 32rpx;
  padding: 20rpx 24rpx;
  background: $app-surface;
  border-radius: $app-radius-lg;
  box-shadow: $app-shadow-soft;
}

.search-history__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}

.search-history__title {
  font-size: 24rpx;
  color: $app-text-secondary;
}

.search-history__clear {
  font-size: 24rpx;
  color: $app-primary-color;
  padding: 4rpx 8rpx;
}

.search-history__list {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.search-history__item {
  padding: 10rpx 20rpx;
  background: $app-surface-muted;
  border-radius: $app-radius-full;
  font-size: 24rpx;
  color: $app-text-primary;

  &:active {
    opacity: 0.7;
  }
}

.hero {
  position: relative;
  overflow: hidden;
  padding: 28rpx 30rpx;
  border-radius: $app-radius-xl;
  background: linear-gradient(135deg, #0a84ff 0%, #64d2ff 100%);
  box-shadow: 0 16rpx 40rpx rgba(0, 122, 255, 0.24);
  color: #ffffff;
  margin-bottom: 32rpx;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4rpx 14rpx;
  border-radius: $app-radius-full;
  background: rgba(255, 255, 255, 0.92);
  color: $app-primary-color;
  font-size: 20rpx;
  font-weight: 700;
  letter-spacing: 1rpx;
}

.hero-title {
  margin-top: 18rpx;
  font-size: 42rpx;
  font-weight: 700;
  letter-spacing: -0.6rpx;
  line-height: 1.2;
}

.hero-desc {
  margin-top: 10rpx;
  font-size: 24rpx;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.82);
}

.hero-meta {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-top: 24rpx;
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.82);
}

.hero-meta-dot {
  width: 6rpx;
  height: 6rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
}

.section {
  margin-bottom: 40rpx;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  letter-spacing: -0.3rpx;
}

.section-heading {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.sort-hint {
  font-size: 22rpx;
  color: $app-text-tertiary;
}

.section-meta {
  font-size: 22rpx;
  color: $app-text-secondary;
}

.recent-list {
  display: flex;
  gap: 24rpx;
  overflow-x: auto;
  padding-bottom: 4rpx;
}

.recent-item {
  flex: 0 0 auto;
  width: 132rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;

  &:active {
    opacity: 0.7;
  }
}

.recent-icon {
  width: 96rpx;
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 24rpx;
  font-size: 44rpx;
  line-height: 1;
}

.recent-name {
  width: 100%;
  font-size: 22rpx;
  color: $app-text-secondary;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-state {
  padding: 64rpx 32rpx;
  text-align: center;
  background: $app-surface;
  border-radius: $app-radius-lg;
  box-shadow: $app-shadow-soft;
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

.empty-actions {
  display: flex;
  justify-content: center;
  margin-top: 24rpx;
}

.recommend-section {
  margin-top: 40rpx;
  text-align: left;
}

.recommend-title {
  display: block;
  margin-bottom: 16rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.home-footer {
  margin-top: 48rpx;
  text-align: center;
}

.footer-text {
  font-size: 20rpx;
  color: $app-text-tertiary;
}
</style>
