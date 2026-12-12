<template>
  <view class="container" :class="themeClass">
    <!-- 顶部标题栏 -->
    <PageHeader title="👨‍👩‍👧‍👦 亲戚计算器" subtitle="快速查询家庭称谓关系" />

    <!-- 说明卡片 -->
    <view class="guide-card">
      <text class="guide-text">💡 支持输入文字或点击按钮快速构建关系链，轻松查询家庭称谓关系</text>
    </view>

    <!-- 文字输入模式 -->
    <view class="card">
      <view class="card-title">方式一：文字输入</view>
      <view class="input-section">
        <AppInput
          v-model="inputText"
          placeholder="例如：爸爸的妈妈、妈妈的哥哥的女儿"
          @input="onInputChange"
        />
        <view class="input-actions">
          <view class="input-tip">支持多种叫法：爸/爹/老爸、妈/娘/老妈等</view>
          <AppButton v-if="inputText" variant="ghost" size="sm" @click="clearInput">清空</AppButton>
        </view>
      </view>
      <view class="result-box" v-if="inputResult">
        <view class="result-label">计算结果：</view>
        <view class="result-text">{{ inputResult }}</view>
      </view>
    </view>

    <!-- 快捷按钮模式 -->
    <view class="card">
      <view class="card-title">方式二：快捷按钮</view>
      <view class="result-section">
        <view class="result-info">
          <view class="result-label">当前称呼</view>
          <view class="result-value">{{ buttonResult || '待查询' }}</view>
        </view>
        <view class="step-display" v-if="relationChain.length > 0">
          <view class="step-item" v-for="(item, index) in relationChain" :key="index">
            <view class="step-number">{{ index + 1 }}</view>
            <view class="step-name">{{ item }}</view>
            <view class="step-close" @tap="removeStep(index)">✕</view>
          </view>
          <AppButton variant="secondary" size="sm" @click="resetRelations">重置</AppButton>
        </view>
        <view v-else class="empty-state"> 👇 点击下方按钮构建关系 </view>
      </view>

      <view class="button-section">
        <view class="card-title">{{
          relationChain.length === 0
            ? '选择对方是你的'
            : `然后${relationChain[relationChain.length - 1]}的`
        }}</view>
        <view class="button-grid">
          <view class="btn" @tap="addRelation('爸爸')">👨 爸爸</view>
          <view class="btn" @tap="addRelation('妈妈')">👩 妈妈</view>
          <view class="btn" @tap="addRelation('哥哥')">🧔 哥哥</view>
          <view class="btn" @tap="addRelation('姐姐')">👧 姐姐</view>
          <view class="btn" @tap="addRelation('弟弟')">👦 弟弟</view>
          <view class="btn" @tap="addRelation('妹妹')">👧 妹妹</view>
          <view class="btn" @tap="addRelation('儿子')" v-if="relationChain.length > 0"
            >👶 儿子</view
          >
          <view class="btn" @tap="addRelation('女儿')" v-if="relationChain.length > 0"
            >👶 女儿</view
          >
          <view class="btn" @tap="addRelation('丈夫')" v-if="relationChain.length > 0"
            >💍 丈夫</view
          >
          <view class="btn" @tap="addRelation('妻子')" v-if="relationChain.length > 0"
            >💍 妻子</view
          >
        </view>
      </view>
    </view>

    <!-- 快速示例 -->
    <view class="card">
      <view class="card-title">快速示例</view>
      <view class="example-grid">
        <view class="example-btn" @tap="loadExample('爸爸的爸爸')">爷爷</view>
        <view class="example-btn" @tap="loadExample('妈妈的妈妈')">外婆</view>
        <view class="example-btn" @tap="loadExample('爸爸的哥哥')">伯父</view>
        <view class="example-btn" @tap="loadExample('妈妈的哥哥')">舅舅</view>
        <view class="example-btn" @tap="loadExample('哥哥的儿子')">侄子</view>
        <view class="example-btn" @tap="loadExample('儿子的儿子')">孙子</view>
        <view class="example-btn" @tap="loadExample('爸爸的姐姐的儿子')">表哥/表弟</view>
        <view class="example-btn" @tap="loadExample('丈夫的爸爸')">公公</view>
      </view>
    </view>
    <FeedbackHost />
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '亲戚计算器 - DM工具箱',
    path: '/pages/components/relativeCalculator/relativeCalculator'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { ref, watch } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import relationship from 'relationship.js'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

// 文字输入模式
const inputText = ref<string>('')
const inputResult = ref<string>('')

// 快捷按钮模式
const relationChain = ref<string[]>([])
const buttonResult = ref<string>('')

/**
 * 文字输入变化时计算结果
 */
function onInputChange() {
  if (!inputText.value.trim()) {
    inputResult.value = ''
    return
  }

  try {
    const result = relationship({ text: inputText.value.trim() })
    if (result && result.length > 0) {
      // 如果有多个结果，显示所有可能的称呼
      inputResult.value = result.join('、')
    } else {
      inputResult.value = '未找到匹配的称呼'
    }
  } catch (error) {
    inputResult.value = '输入格式有误，请检查后重试'
    console.error('计算错误:', error)
  }
}

/**
 * 清空文字输入
 */
function clearInput() {
  inputText.value = ''
  inputResult.value = ''
}

/**
 * 添加关系（按钮模式）
 */
function addRelation(relationName: string) {
  relationChain.value.push(relationName)
  calculateButtonResult()
}

/**
 * 移除某一步
 */
function removeStep(index: number) {
  relationChain.value.splice(index, 1)
  calculateButtonResult()
}

/**
 * 重置按钮模式
 */
function resetRelations() {
  relationChain.value = []
  buttonResult.value = ''
}

/**
 * 计算按钮模式的结果
 */
function calculateButtonResult() {
  if (relationChain.value.length === 0) {
    buttonResult.value = ''
    return
  }

  try {
    // 将关系链用"的"连接
    const text = relationChain.value.join('的')
    const result = relationship({ text })

    if (result && result.length > 0) {
      // 如果有多个结果，显示所有可能的称呼
      buttonResult.value = result.join('、')
    } else {
      buttonResult.value = '未找到匹配的称呼'
    }
  } catch (error) {
    buttonResult.value = '计算出错'
    console.error('计算错误:', error)
  }
}

/**
 * 加载示例
 */
function loadExample(example: string) {
  inputText.value = example
  onInputChange()
}

// 监听关系链变化
watch(
  relationChain,
  () => {
    calculateButtonResult()
  },
  { deep: true }
)
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding: 0 0 40rpx 0;
}

/* 说明卡片 */
.guide-card {
  margin: 20rpx 30rpx;
  padding: 24rpx;
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  border-radius: $app-radius-lg;
  box-shadow: 0 8rpx 20rpx rgba(0, 122, 255, 0.24);

  .guide-text {
    font-size: 26rpx;
    color: white;
    line-height: 1.8;
  }
}

/* 卡片 */
.card {
  margin: 20rpx 30rpx;
  padding: 24rpx;
  background: $app-surface;
  border-radius: $app-radius-lg;
  box-shadow: $app-shadow-soft;
}

.card-title {
  font-size: 28rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 20rpx;
  padding-bottom: 12rpx;
  border-bottom: 2rpx solid $app-border;
}

/* 文字输入区域 */
.input-section {
  .input-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 16rpx;
  }

  .input-tip {
    font-size: 22rpx;
    color: $app-text-tertiary;
    flex: 1;
  }
}

.result-box {
  margin-top: 24rpx;
  padding: 20rpx;
  background: linear-gradient(135deg, $app-warning-color 0%, $app-secondary-color 100%);
  border-radius: 20rpx;

  .result-label {
    font-size: 24rpx;
    color: rgba(255, 255, 255, 0.9);
    margin-bottom: 8rpx;
  }

  .result-text {
    font-size: 36rpx;
    font-weight: 600;
    color: white;
    line-height: 1.4;
  }
}

/* 结果展示区（按钮模式） */
.result-section {
  padding: 20rpx 0;
}

.result-info {
  text-align: center;
  margin-bottom: 20rpx;
}

.result-label {
  font-size: 24rpx;
  color: $app-text-tertiary;
  margin-bottom: 8rpx;
}

.result-value {
  font-size: 48rpx;
  font-weight: 600;
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  min-height: 60rpx;
  line-height: 60rpx;
}

/* 步骤显示 */
.step-display {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid $app-surface-muted;
}

.step-item {
  display: flex;
  align-items: center;
  background: $app-surface-muted;
  border-radius: $app-radius-sm;
  padding: 10rpx 16rpx;
  gap: 8rpx;
  font-size: 24rpx;
}

.step-number {
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  color: white;
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20rpx;
  font-weight: 600;
}

.step-name {
  color: $app-text-primary;
  font-weight: 500;
}

.step-close {
  color: $app-text-tertiary;
  font-size: 20rpx;
  padding: 0 6rpx;
  margin-left: 4rpx;

  &:active {
    color: $app-secondary-color;
  }
}

.empty-state {
  text-align: center;
  padding: 20rpx 0;
  color: $app-text-tertiary;
  font-size: 26rpx;
}

/* 按钮区域 */
.button-section {
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 2rpx solid $app-surface-muted;
}

/* 按钮网格 */
.button-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
}

.btn {
  padding: 16rpx 8rpx;
  background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
  color: white;
  border-radius: $app-radius-md;
  text-align: center;
  font-size: 24rpx;
  font-weight: 500;
  transition: all 0.2s;
  box-shadow: 0 2rpx 8rpx rgba(0, 122, 255, 0.2);

  &:active {
    transform: scale(0.96);
    box-shadow: 0 1rpx 4rpx rgba(0, 122, 255, 0.16);
  }
}

/* 示例按钮 */
.example-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
}

.example-btn {
  padding: 16rpx 8rpx;
  background: $app-surface-muted;
  color: $app-text-primary;
  border-radius: $app-radius-md;
  text-align: center;
  font-size: 24rpx;
  font-weight: 500;
  border: 1rpx solid $app-border;
  transition: all 0.2s;

  &:active {
    background: linear-gradient(135deg, $app-primary-color 0%, $app-primary-dark 100%);
    color: white;
    border-color: transparent;
    transform: scale(0.96);
  }
}

/* 信息卡片 */
</style>
