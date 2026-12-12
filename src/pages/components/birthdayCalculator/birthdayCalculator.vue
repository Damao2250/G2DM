<template>
  <view class="container" :class="themeClass">
    <!-- 页面头部 -->
    <PageHeader title="🎂 生日/星座计算" subtitle="查看你的星座运势" />

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 输入区域 -->
      <view class="input-section">
        <AppCard padding="lg">
          <view class="input-item">
            <text class="input-label">出生日期</text>
            <picker mode="date" @change="onDateChange" :value="birthDate">
              <view class="date-picker">
                <text>{{ birthDate || '请选择日期' }}</text>
                <text class="picker-arrow">▼</text>
              </view>
            </picker>
          </view>

          <AppButton
            class="submit-btn"
            variant="primary"
            size="lg"
            block
            icon="star"
            :disabled="!birthDate"
            @click="calculateZodiac"
          >
            查看详情
          </AppButton>
        </AppCard>
      </view>

      <!-- 结果展示 -->
      <view v-if="showResult" class="result-section">
        <!-- 基本信息 -->
        <view class="info-card">
          <view class="info-header">
            <text class="info-emoji">{{ zodiacEmoji }}</text>
            <view class="info-text">
              <text class="info-title">{{ zodiacName }}</text>
              <text class="info-date">{{ birthDate }}</text>
            </view>
          </view>
        </view>

        <!-- 详细信息 -->
        <view class="details-card">
          <view class="detail-item">
            <text class="detail-label">实际年龄</text>
            <text class="detail-value">{{ age }}岁</text>
          </view>

          <view class="detail-item">
            <text class="detail-label">出生生肖</text>
            <text class="detail-value">{{ chineseZodiac }}</text>
          </view>

          <view class="detail-item">
            <text class="detail-label">星座日期</text>
            <text class="detail-value">{{ zodiacDateRange }}</text>
          </view>

          <view class="detail-item">
            <text class="detail-label">星座代表</text>
            <text class="detail-value">{{ zodiacSymbol }}</text>
          </view>

          <view class="detail-item">
            <text class="detail-label">星座属性</text>
            <text class="detail-value">{{ zodiacElement }}</text>
          </view>

          <view class="detail-item">
            <text class="detail-label">幸运数字</text>
            <text class="detail-value">{{ luckyNumber }}</text>
          </view>

          <view class="detail-item">
            <text class="detail-label">幸运颜色</text>
            <view class="color-display">
              <view class="color-box" :style="{ backgroundColor: luckyColor }"></view>
              <text class="color-name">{{ luckyColorName }}</text>
            </view>
          </view>
        </view>

        <!-- 性格特点 -->
        <view class="traits-card">
          <view class="traits-title">性格特点</view>
          <view class="traits-tags">
            <view v-for="(trait, index) in traits" :key="index" class="trait-tag">
              {{ trait }}
            </view>
          </view>
        </view>

        <!-- 生日提醒 -->
        <view class="birthday-section">
          <view class="birthday-label">距离下一次生日</view>
          <view class="days-until">
            <text class="days-number">{{ daysUntilBirthday }}</text>
            <text class="days-label">天</text>
          </view>
          <button class="reminder-btn" @click="setBirthdayReminder">
            <text class="btn-icon">🔔</text>
            <text>设置生日提醒</text>
          </button>
        </view>

        <!-- 分享提示 -->
        <view class="share-tips">
          <text class="tips-icon">👇</text>
          <text class="tips-text">向下滑动可分享你的星座信息</text>
        </view>
      </view>

      <!-- 星座列表说明 -->
      <view v-if="!showResult" class="zodiac-guide">
        <view class="guide-title">12星座一览</view>
        <view class="zodiac-list">
          <view v-for="(item, index) in zodiacList" :key="index" class="zodiac-item">
            <text class="zodiac-emoji">{{ item.emoji }}</text>
            <view class="zodiac-info">
              <text class="zodiac-name">{{ item.name }}</text>
              <text class="zodiac-date">{{ item.date }}</text>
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
  name: 'BirthdayCalculator',
  ...getShareConfig({
    title: '生日/星座计算 - DM工具箱',
    path: '/pages/components/birthdayCalculator/birthdayCalculator'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { toast } from '@/utils/feedback'
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import dayjs from '@/utils/dayjs'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

const birthDate = ref('')
const showResult = ref(false)

// 星座信息
const zodiacName = ref('')
const zodiacEmoji = ref('')
const zodiacDateRange = ref('')
const zodiacSymbol = ref('')
const zodiacElement = ref('')
const luckyNumber = ref('')
const luckyColor = ref('')
const luckyColorName = ref('')
const traits = ref<string[]>([])
const chineseZodiac = ref('')
const age = ref(0)
const daysUntilBirthday = ref(0)

// 星座列表
const zodiacList = ref([
  { name: '白羊座', emoji: '♈', date: '3.21 - 4.19' },
  { name: '金牛座', emoji: '♉', date: '4.20 - 5.20' },
  { name: '双子座', emoji: '♊', date: '5.21 - 6.20' },
  { name: '巨蟹座', emoji: '♋', date: '6.21 - 7.22' },
  { name: '狮子座', emoji: '♌', date: '7.23 - 8.22' },
  { name: '处女座', emoji: '♍', date: '8.23 - 9.22' },
  { name: '天秤座', emoji: '♎', date: '9.23 - 10.22' },
  { name: '天蝎座', emoji: '♏', date: '10.23 - 11.21' },
  { name: '射手座', emoji: '♐', date: '11.22 - 12.21' },
  { name: '摩羯座', emoji: '♑', date: '12.22 - 1.19' },
  { name: '水瓶座', emoji: '♒', date: '1.20 - 2.18' },
  { name: '双鱼座', emoji: '♓', date: '2.19 - 3.20' }
])

/**
 * 根据日期计算星座
 */
const getZodiacByDate = (month: number, day: number) => {
  const zodiacs = [
    {
      name: '摩羯座',
      emoji: '♑',
      startMonth: 12,
      startDay: 22,
      endMonth: 1,
      endDay: 19,
      symbol: '山羊',
      element: '土',
      lucky: [3, 7],
      color: '#8B4513',
      colorName: '棕色',
      traits: ['坚定', '务实', '谨慎', '成熟']
    },
    {
      name: '水瓶座',
      emoji: '♒',
      startMonth: 1,
      startDay: 20,
      endMonth: 2,
      endDay: 18,
      symbol: '水瓶',
      element: '风',
      lucky: [4, 8],
      color: '#87CEEB',
      colorName: '天蓝色',
      traits: ['创新', '独立', '理性', '友善']
    },
    {
      name: '双鱼座',
      emoji: '♓',
      startMonth: 2,
      startDay: 19,
      endMonth: 3,
      endDay: 20,
      symbol: '鱼',
      element: '水',
      lucky: [3, 9],
      color: '#4169E1',
      colorName: '皇家蓝',
      traits: ['温柔', '梦幻', '同情', '直觉']
    },
    {
      name: '白羊座',
      emoji: '♈',
      startMonth: 3,
      startDay: 21,
      endMonth: 4,
      endDay: 19,
      symbol: '羊',
      element: '火',
      lucky: [5, 8],
      color: '#FF6347',
      colorName: '番茄红',
      traits: ['热情', '勇敢', '直率', '冒险']
    },
    {
      name: '金牛座',
      emoji: '♉',
      startMonth: 4,
      startDay: 20,
      endMonth: 5,
      endDay: 20,
      symbol: '公牛',
      element: '土',
      lucky: [2, 6],
      color: '#228B22',
      colorName: '森林绿',
      traits: ['稳定', '踏实', '温和', '执着']
    },
    {
      name: '双子座',
      emoji: '♊',
      startMonth: 5,
      startDay: 21,
      endMonth: 6,
      endDay: 20,
      symbol: '双人',
      element: '风',
      lucky: [3, 5],
      color: '#FFD700',
      colorName: '金黄色',
      traits: ['聪慧', '灵活', '好奇', '善辩']
    },
    {
      name: '巨蟹座',
      emoji: '♋',
      startMonth: 6,
      startDay: 21,
      endMonth: 7,
      endDay: 22,
      symbol: '螃蟹',
      element: '水',
      lucky: [2, 7],
      color: '#FFFFFF',
      colorName: '白色',
      traits: ['体贴', '敏感', '慈爱', '保护']
    },
    {
      name: '狮子座',
      emoji: '♌',
      startMonth: 7,
      startDay: 23,
      endMonth: 8,
      endDay: 22,
      symbol: '狮子',
      element: '火',
      lucky: [1, 9],
      color: '#FFD700',
      colorName: '金黄色',
      traits: ['热烈', '自信', '慷慨', '领导']
    },
    {
      name: '处女座',
      emoji: '♍',
      startMonth: 8,
      startDay: 23,
      endMonth: 9,
      endDay: 22,
      symbol: '处女',
      element: '土',
      lucky: [4, 6],
      color: '#8FBC8F',
      colorName: '暗海绿',
      traits: ['谨慎', '细致', '务实', '挑剔']
    },
    {
      name: '天秤座',
      emoji: '♎',
      startMonth: 9,
      startDay: 23,
      endMonth: 10,
      endDay: 22,
      symbol: '天秤',
      element: '风',
      lucky: [4, 7],
      color: '#FFB6C1',
      colorName: '浅粉色',
      traits: ['优雅', '公正', '外交', '犹豫']
    },
    {
      name: '天蝎座',
      emoji: '♏',
      startMonth: 10,
      startDay: 23,
      endMonth: 11,
      endDay: 21,
      symbol: '蝎子',
      element: '水',
      lucky: [1, 8],
      color: '#8B0000',
      colorName: '深红色',
      traits: ['神秘', '深沉', '专注', '执着']
    },
    {
      name: '射手座',
      emoji: '♐',
      startMonth: 11,
      startDay: 22,
      endMonth: 12,
      endDay: 21,
      symbol: '弓箭手',
      element: '火',
      lucky: [3, 9],
      color: '#9370DB',
      colorName: '中紫色',
      traits: ['乐观', '直率', '冒险', '哲学']
    }
  ]

  for (const zodiac of zodiacs) {
    const isInRange =
      zodiac.startMonth < zodiac.endMonth
        ? (month === zodiac.startMonth && day >= zodiac.startDay) ||
          (month === zodiac.endMonth && day <= zodiac.endDay) ||
          (month > zodiac.startMonth && month < zodiac.endMonth)
        : (month === zodiac.startMonth && day >= zodiac.startDay) ||
          (month === zodiac.endMonth && day <= zodiac.endDay) ||
          month > zodiac.startMonth ||
          month < zodiac.endMonth

    if (isInRange) {
      return zodiac
    }
  }

  return zodiacs[0]
}

/**
 * 计算生肖
 */
const getChineseZodiac = (year: number) => {
  const zodiacs = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪']
  const offset = (((year - 1900) % 12) + 12) % 12
  return zodiacs[offset]
}

/**
 * 日期变化回调
 */
const onDateChange = (event: Event) => {
  birthDate.value = (event as unknown as { detail: { value: string } }).detail.value
}

/**
 * 计算星座信息
 */
const calculateZodiac = () => {
  if (!birthDate.value) {
    toast.show({
      title: '请选择出生日期',
      icon: 'none'
    })
    return
  }

  const birth = dayjs(birthDate.value)
  const month = birth.month() + 1
  const day = birth.date()
  const year = birth.year()

  // 计算星座
  const zodiac = getZodiacByDate(month, day)
  zodiacName.value = zodiac.name
  zodiacEmoji.value = zodiac.emoji
  zodiacSymbol.value = zodiac.symbol
  zodiacElement.value = zodiac.element
  luckyNumber.value = zodiac.lucky.join('、')
  luckyColor.value = zodiac.color
  luckyColorName.value = zodiac.colorName
  traits.value = zodiac.traits

  // 计算年龄
  const today = dayjs()
  age.value = today.diff(birth, 'year')

  // 计算生肖
  chineseZodiac.value = getChineseZodiac(year)

  // 计算生日范围
  zodiacDateRange.value = `${zodiac.startMonth}.${zodiac.startDay} - ${zodiac.endMonth}.${zodiac.endDay}`

  // 计算距离下一个生日的天数
  let nextBirthday = birth.year(today.year())
  if (!nextBirthday.isAfter(today, 'day')) {
    nextBirthday = nextBirthday.add(1, 'year')
  }
  daysUntilBirthday.value = nextBirthday.startOf('day').diff(today.startOf('day'), 'day')

  showResult.value = true

  // 滚动到结果
  setTimeout(() => {
    uni.pageScrollTo({
      scrollTop: 300,
      duration: 300
    })
  }, 100)
}

/**
 * 设置生日提醒
 */
const setBirthdayReminder = () => {
  toast.show({
    title: '提醒已设置',
    duration: 1000
  })
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: linear-gradient(135deg, $app-bg-primary 0%, $app-bg-primary 100%);
  padding: 0 0 40rpx 0;
}

.page-content {
  padding: 30rpx;
}

/* 输入区域 */
.input-section {
  margin-bottom: 30rpx;
}

.input-item {
  margin-bottom: 24rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.input-label {
  display: block;
  font-size: 28rpx;
  color: $app-text-secondary;
  font-weight: 500;
  margin-bottom: 12rpx;
}

.date-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 24rpx;
  background: $app-surface-muted;
  border: 2rpx solid transparent;
  border-radius: $app-radius-md;
  font-size: 28rpx;
  color: $app-text-primary;
}

.picker-arrow {
  font-size: 20rpx;
  color: $app-text-tertiary;
}

.submit-btn {
  margin-top: 24rpx;
}

/* 结果区域 */
.result-section {
  animation: slideUp 0.4s ease;
}

.info-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.info-header {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.info-emoji {
  font-size: 56rpx;
}

.info-text {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.info-title {
  font-size: 36rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.info-date {
  font-size: 24rpx;
  color: $app-text-tertiary;
}

/* 详细信息 */
.details-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18rpx 0;
  border-bottom: 1rpx solid $app-surface-muted;

  &:last-child {
    border-bottom: none;
  }
}

.detail-label {
  font-size: 28rpx;
  color: $app-text-secondary;
  font-weight: 500;
}

.detail-value {
  font-size: 28rpx;
  color: $app-text-primary;
  font-weight: 600;
}

.color-display {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.color-box {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  border: 1rpx solid rgba(60, 60, 67, 0.12);
}

.color-name {
  font-size: 28rpx;
  color: $app-text-primary;
}

/* 性格特点 */
.traits-card {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 30rpx;
  margin-bottom: 24rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.traits-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 20rpx;
}

.traits-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.trait-tag {
  padding: 10rpx 18rpx;
  background: linear-gradient(135deg, rgba(0, 122, 255, 0.08), rgba(0, 98, 204, 0.08));
  border: 1rpx solid $app-primary-color;
  border-radius: 28rpx;
  font-size: 26rpx;
  color: $app-primary-color;
  font-weight: 500;
}

/* 生日提醒 */
.birthday-section {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 40rpx 30rpx;
  margin-bottom: 24rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
  text-align: center;
}

.birthday-label {
  font-size: 28rpx;
  color: $app-text-tertiary;
  margin-bottom: 20rpx;
}

.days-until {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 8rpx;
  margin-bottom: 24rpx;
}

.days-number {
  font-size: 56rpx;
  font-weight: 600;
  color: $app-primary-dark;
}

.days-label {
  font-size: 32rpx;
  color: $app-text-secondary;
  margin-bottom: 8rpx;
}

.reminder-btn {
  width: 100%;
  height: 80rpx;
  border: none;
  border-radius: 20rpx;
  background: $app-surface-muted;
  color: $app-text-secondary;
  font-size: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;

  &:active {
    background: $app-border;
  }
}

/* 分享提示 */
.share-tips {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 20rpx 0;
  font-size: 26rpx;
  color: $app-text-tertiary;
}

.tips-icon {
  font-size: 28rpx;
  animation: bounce 1.5s infinite;
}

/* 星座列表 */
.zodiac-guide {
  background: $app-surface;
  border-radius: 28rpx;
  padding: 30rpx;
  box-shadow:
    0 2rpx 8rpx rgba(0, 0, 0, 0.04),
    0 12rpx 32rpx rgba(0, 0, 0, 0.06);
}

.guide-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 24rpx;
}

.zodiac-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}

.zodiac-item {
  padding: 16rpx;
  background: $app-bg-primary;
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.zodiac-emoji {
  font-size: 40rpx;
  min-width: 40rpx;
}

.zodiac-info {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.zodiac-name {
  font-size: 26rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.zodiac-date {
  font-size: 20rpx;
  color: $app-text-tertiary;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(4rpx);
  }
}
</style>
