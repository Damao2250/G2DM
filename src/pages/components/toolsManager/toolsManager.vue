<template>
  <view class="container" :class="themeClass">
    <PageHeader title="🛠️ 工具管理" subtitle="调整菜单顺序和显示状态" />

    <view class="page-content">
      <view class="mode-segment">
        <view
          class="mode-option"
          :class="{ active: editMode === 'order' }"
          @click="editMode = 'order'"
        >
          调整顺序
        </view>
        <view
          class="mode-option"
          :class="{ active: editMode === 'visible' }"
          @click="editMode = 'visible'"
        >
          显示/隐藏
        </view>
      </view>

      <AppCard padding="none" class="tools-card">
        <view v-for="(tool, index) in tempTools" :key="tool.url" class="tool-row">
          <view class="tool-icon" :style="getToolIconStyle(tool)">
            <wd-icon :name="getToolIconName(tool.title) || 'app'" size="32rpx" color="#ffffff" />
          </view>

          <view class="tool-copy">
            <text class="tool-title">{{ tool.title }}</text>
            <text v-if="editMode === 'visible'" class="tool-desc">
              {{ tool.visible !== false ? '首页显示' : '首页隐藏' }}
            </text>
          </view>

          <view v-if="editMode === 'order'" class="tool-actions">
            <AppButton
              size="sm"
              variant="secondary"
              icon="arrow-up"
              icon-only
              label="上移"
              :disabled="index === 0"
              @click="moveToolUp(index)"
            />
            <AppButton
              size="sm"
              variant="secondary"
              icon="arrow-down"
              icon-only
              label="下移"
              :disabled="index === tempTools.length - 1"
              @click="moveToolDown(index)"
            />
          </view>

          <switch
            v-else
            :checked="tool.visible !== false"
            color="var(--app-primary)"
            @change="toggleToolVisibility(index)"
          />
        </view>
      </AppCard>

      <view v-if="editMode === 'visible'" class="visible-info">
        当前显示 {{ visibleCount }} / {{ tempTools.length }} 个工具
      </view>

      <view class="action-row">
        <AppButton variant="secondary" size="lg" block @click="handleResetOrder">
          恢复默认
        </AppButton>
        <AppButton variant="primary" size="lg" block :loading="isSaving" @click="handleSaveOrder">
          保存
        </AppButton>
      </view>

      <AppCard variant="muted" padding="md" class="tips-card">
        <view class="tips-title">
          <wd-icon name="info-circle" size="28rpx" color="var(--app-primary)" />
          <text>使用说明</text>
        </view>
        <text class="tips-item">调整顺序：使用上下按钮改变工具在首页的显示位置</text>
        <text class="tips-item">显示/隐藏：控制工具是否出现在首页</text>
        <text class="tips-item">保存后更改会立即应用到首页</text>
      </AppCard>
    </view>
    <FeedbackHost />
  </view>
</template>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { dialog, toast } from '@/utils/feedback'
import { ref, computed, onMounted } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import { getToolColor } from '@/utils/toolColors'
import { getToolIconName } from '@/utils/toolIcons'
import {
  getDefaultToolsList,
  getToolsList,
  saveToolsOrder,
  resetToolsOrder,
  moveToolItem,
  toggleToolVisibility as toggleToolVisibilityUtil,
  type ToolItem
} from '@/utils/toolsManager'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

const getToolIconStyle = (tool: ToolItem) => {
  const color = getToolColor(tool.url)

  return {
    background: color.gradient,
    boxShadow: color.iconShadow
  }
}

const editMode = ref<'order' | 'visible'>('order')
const tempTools = ref<ToolItem[]>([])
const isSaving = ref(false)

const visibleCount = computed(() => {
  return tempTools.value.filter((tool) => tool.visible !== false).length
})

onMounted(async () => {
  await loadTools()
})

/**
 * 加载工具列表
 */
const loadTools = async () => {
  try {
    const tools = await getToolsList()
    tempTools.value = JSON.parse(JSON.stringify(tools))
  } catch (e) {
    console.error('加载工具列表失败:', e)
    tempTools.value = getDefaultToolsList()
  }
}

/**
 * 上移工具
 */
const moveToolUp = (index: number) => {
  if (index > 0) {
    tempTools.value = moveToolItem(tempTools.value, index, index - 1)
  }
}

/**
 * 下移工具
 */
const moveToolDown = (index: number) => {
  if (index < tempTools.value.length - 1) {
    tempTools.value = moveToolItem(tempTools.value, index, index + 1)
  }
}

/**
 * 切换工具可见性
 */
const toggleToolVisibility = (index: number) => {
  tempTools.value = toggleToolVisibilityUtil(tempTools.value, index)
}

/**
 * 保存工具顺序
 */
const handleSaveOrder = async () => {
  isSaving.value = true
  try {
    await saveToolsOrder(tempTools.value)
    toast.show({
      title: '保存成功',
      duration: 1500,
      icon: 'success'
    })

    // 延迟后返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch {
    toast.show({
      title: '保存失败',
      icon: 'none',
      duration: 1500
    })
  } finally {
    isSaving.value = false
  }
}

/**
 * 恢复默认顺序
 */
const handleResetOrder = async () => {
  const confirmed = await dialog.confirm({
    title: '恢复默认',
    content: '确定要恢复默认菜单顺序吗？',
    confirmText: '恢复',
    confirmColor: '#ff3b30',
    cancelText: '取消'
  })

  if (!confirmed) {
    return
  }

  try {
    await resetToolsOrder()
    await loadTools()
    toast.success('已恢复默认顺序')
  } catch {
    toast.error('恢复失败')
  }
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding: 0 0 40rpx 0;
}

.page-content {
  padding: 24rpx 32rpx 40rpx;
}

.mode-segment {
  display: flex;
  padding: 6rpx;
  margin-bottom: 24rpx;
  background: $app-surface-muted;
  border-radius: $app-radius-full;
}

.mode-option {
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

.tools-card {
  overflow: hidden;
}

.tool-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  border-top: 1rpx solid $app-border;

  &:first-child {
    border-top: none;
  }
}

.tool-icon {
  width: 64rpx;
  height: 64rpx;
  flex: 0 0 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18rpx;
}

.tool-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2rpx;
}

.tool-title {
  font-size: 28rpx;
  color: $app-text-primary;
}

.tool-desc {
  font-size: 22rpx;
  color: $app-text-secondary;
}

.tool-actions {
  display: flex;
  gap: 8rpx;
}

.visible-info {
  margin-top: 16rpx;
  text-align: center;
  font-size: 22rpx;
  color: $app-text-secondary;
}

.action-row {
  display: flex;
  gap: 16rpx;
  margin-top: 24rpx;
}

.tips-card {
  margin-top: 24rpx;
}

.tips-title {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 12rpx;
  font-size: 26rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.tips-item {
  display: block;
  font-size: 22rpx;
  line-height: 1.7;
  color: $app-text-secondary;
}
</style>
