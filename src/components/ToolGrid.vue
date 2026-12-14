<template>
  <view
    class="tools-grid"
    :class="[`align-${align}`, { 'is-sorting': isDragging, sortable }]"
    @touchmove="handlePressMove"
    @touchend="handlePressEnd"
    @touchcancel="handlePressEnd"
  >
    <template v-for="(item, index) in displayItems" :key="getItemKey(item)">
      <view v-if="isDragging && draggingKey === getItemKey(item)" class="tool-placeholder" />
      <view
        class="tool-item"
        :class="{
          disabled: item.disabled,
          dragging: isDragging && draggingKey === getItemKey(item)
        }"
        :style="[getCardStyle(item), getItemStyle(item)]"
        role="button"
        :aria-label="item.title"
        @click="handleSelect(item)"
        @touchstart="handlePressStart($event, index)"
        @mousedown="handlePressStart($event, index)"
      >
        <view class="tool-icon" :style="getIconStyle(item)">
          <wd-icon :name="getToolIconName(item.title) || 'app'" size="40rpx" color="#ffffff" />
        </view>

        <view class="tool-copy">
          <text class="tool-name">{{ item.title }}</text>
          <text v-if="item.description" class="tool-desc">{{ item.description }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { getToolIconName } from '@/utils/toolIcons'
import { getToolColor } from '@/utils/toolColors'
import { useTheme } from '@/utils/theme'
import { useToolGridDrag, type ToolGridItem } from './useToolGridDrag'

const props = withDefaults(
  defineProps<{
    items: ToolGridItem[]
    align?: 'left' | 'center'
    sortable?: boolean
    getScrollTop?: () => number
    scrollTo?: (top: number) => void
  }>(),
  {
    align: 'left',
    sortable: false
  }
)

const emit = defineEmits<{
  select: [item: ToolGridItem]
  reorder: [items: ToolGridItem[]]
  'reorder-end': [items: ToolGridItem[]]
  'drag-start': []
  'drag-end': []
}>()

const { resolvedTheme } = useTheme()

const {
  displayItems,
  isDragging,
  draggingKey,
  getItemKey,
  getItemStyle,
  handleSelect,
  handlePressStart,
  handlePressMove,
  handlePressEnd
} = useToolGridDrag({
  items: () => props.items,
  sortable: () => props.sortable,
  getScrollTop: () => props.getScrollTop?.(),
  scrollTo: (top) => props.scrollTo?.(top),
  onSelect: (item) => emit('select', item),
  onReorder: (items) => emit('reorder', items),
  onReorderEnd: (items) => emit('reorder-end', items),
  onDragStart: () => emit('drag-start'),
  onDragEnd: () => emit('drag-end')
})

const getCardStyle = (item: ToolGridItem) => {
  if (resolvedTheme.value === 'dark') {
    return {
      background: 'var(--app-surface)'
    }
  }

  return {
    background: getToolColor(getItemKey(item)).cardBackground
  }
}

const getIconStyle = (item: ToolGridItem) => {
  const color = getToolColor(getItemKey(item))

  return {
    background: color.gradient,
    boxShadow: color.iconShadow
  }
}
</script>

<style lang="scss" scoped>
@use '../styles/theme.scss' as *;

.tools-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.tools-grid.is-sorting {
  touch-action: none;
}

.tool-item {
  width: calc((100% - 20rpx) / 2);
  min-height: 160rpx;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12rpx;
  padding: 22rpx;
  background: $app-surface;
  border: 1rpx solid $app-border;
  border-radius: $app-radius-lg;
  box-shadow: $app-shadow-soft;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
  user-select: none;
  -webkit-user-select: none;

  &:active {
    transform: scale(0.98);
    box-shadow: $app-shadow-hard-sm;
  }

  &.disabled {
    opacity: 0.5;
  }
}

.tools-grid.align-center .tool-item {
  align-items: center;
  min-height: 150rpx;
  padding: 20rpx;
  text-align: center;
}

.tools-grid.align-center .tool-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 20rpx;
  font-size: 34rpx;
}

.tools-grid.align-center .tool-copy {
  align-items: center;
}

.tools-grid.align-center .tool-name {
  text-align: center;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.tools-grid.sortable .tool-item {
  height: 168rpx;
}

.tools-grid.sortable .tool-name {
  -webkit-line-clamp: 1;
}

.tools-grid.is-sorting .tool-item:not(.dragging) {
  animation: tool-jiggle 0.32s ease-in-out infinite alternate;
}

@keyframes tool-jiggle {
  from {
    transform: rotate(-0.4deg);
  }

  to {
    transform: rotate(0.4deg);
  }
}

.tool-item.dragging {
  box-shadow: 0 24rpx 60rpx rgba(0, 0, 0, 0.22);
  opacity: 0.98;
}

.tool-placeholder {
  width: calc((100% - 20rpx) / 2);
  height: 168rpx;
  border: 2rpx dashed rgba(0, 122, 255, 0.35);
  border-radius: $app-radius-lg;
  background: rgba(0, 122, 255, 0.04);
}

.tool-icon {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 22rpx;
  box-shadow: 0 8rpx 18rpx rgba(0, 0, 0, 0.12);
  font-size: 38rpx;
  line-height: 1;
}

.tool-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  min-width: 0;
}

.tool-name {
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
  line-height: 1.35;
  word-break: break-word;
}

.tool-desc {
  font-size: 24rpx;
  line-height: 1.5;
  color: $app-text-secondary;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
