<template>
  <view class="container" :class="themeClass">
    <PageHeader title="🕰️ 时间胶囊" subtitle="把今天的时间、设备和短句封存到未来某天" />

    <view class="page-content">
      <AppCard padding="lg">
        <view class="card-title">此刻快照</view>
        <view class="snapshot-grid">
          <view class="snapshot-item">
            <text class="snapshot-label">当前时间</text>
            <text class="snapshot-value">{{ snapshotPreview.timeText }}</text>
          </view>
          <view class="snapshot-item">
            <text class="snapshot-label">设备</text>
            <text class="snapshot-value">{{ snapshotPreview.deviceText }}</text>
          </view>
          <view class="snapshot-item">
            <text class="snapshot-label">网络</text>
            <text class="snapshot-value">{{ snapshotPreview.networkType }}</text>
          </view>
          <view class="snapshot-item">
            <text class="snapshot-label">随机结果</text>
            <text class="snapshot-value">{{ snapshotPreview.randomNumber }}</text>
          </view>
        </view>
      </AppCard>

      <AppCard padding="lg">
        <view class="card-title">封存新的胶囊</view>
        <AppInput
          v-model="capsuleTitle"
          class="field-spacing"
          placeholder="胶囊标题，例如：三月末的我"
        />
        <AppTextarea
          v-model="capsuleNote"
          class="field-spacing"
          :maxlength="200"
          placeholder="写下一句给未来自己的话"
        />
        <picker mode="date" :value="openDate" :start="minOpenDate" @change="handleDateChange">
          <view class="picker-field">开启日期：{{ openDate }}</view>
        </picker>
        <AppButton variant="primary" size="lg" block @click="createCapsule">封存这一天</AppButton>
      </AppCard>

      <AppCard padding="lg">
        <view class="card-title">已封存的胶囊</view>
        <view v-if="capsules.length === 0" class="empty-text"
          >还没有封存任何胶囊，先留一句给未来的话吧。</view
        >
        <view v-for="capsule in capsules" :key="capsule.id" class="capsule-item">
          <view class="capsule-header">
            <view>
              <text class="capsule-title">{{ capsule.title }}</text>
              <text class="capsule-meta"
                >开启于 {{ formatDate(capsule.openAt) }} ·
                {{ isUnlocked(capsule) ? '可开启' : '未到时间' }}</text
              >
            </view>
            <view class="capsule-actions">
              <text class="capsule-link" @click="openCapsule(capsule)">{{
                activeCapsuleId === capsule.id && isUnlocked(capsule) ? '关闭' : '打开'
              }}</text>
              <text class="capsule-link danger" @click="removeCapsule(capsule.id)">删除</text>
            </view>
          </view>
          <view v-if="activeCapsuleId === capsule.id && isUnlocked(capsule)" class="capsule-detail">
            <text class="detail-line"
              >写给未来：{{ capsule.note || '这次没写备注，只留下了当时的状态。' }}</text
            >
            <text class="detail-line">封存时间：{{ formatDateTime(capsule.createdAt) }}</text>
            <text class="detail-line">设备信息：{{ capsule.snapshot.deviceText }}</text>
            <text class="detail-line">网络情况：{{ capsule.snapshot.networkType }}</text>
            <text class="detail-line">随机结果：{{ capsule.snapshot.randomNumber }}</text>
          </view>
        </view>
      </AppCard>
    </view>
    <FeedbackHost />
  </view>
</template>

<route lang="json5">
{
  style: {
    navigationBarTitleText: '时间胶囊'
  }
}
</route>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '时间胶囊 - DM工具箱',
    path: '/pkg-more/timeCapsule/timeCapsule'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { dialog, toast } from '@/utils/feedback'
import { computed, onMounted, ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppTextarea from '@/components/ui/AppTextarea.vue'
import dayjs from '@/utils/dayjs'
import { recordPersonaSignal } from '@/utils/toolUsage'
import { readJSON, writeJSON, STORAGE_KEYS } from '@/utils/storage'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

interface CapsuleSnapshot {
  timeText: string
  deviceText: string
  networkType: string
  randomNumber: number
}

interface TimeCapsuleRecord {
  id: string
  title: string
  note: string
  createdAt: number
  openAt: number
  snapshot: CapsuleSnapshot
}

const STORAGE_KEY = STORAGE_KEYS.timeCapsules

const capsuleTitle = ref('')
const capsuleNote = ref('')
const openDate = ref('')
const activeCapsuleId = ref('')
const capsules = ref<TimeCapsuleRecord[]>([])
const snapshotPreview = ref<CapsuleSnapshot>({
  timeText: '加载中...',
  deviceText: '加载中...',
  networkType: '加载中...',
  randomNumber: 0
})

const getDefaultOpenDate = () => {
  return dayjs().add(1, 'day').format('YYYY-MM-DD')
}

const minOpenDate = computed(() => getDefaultOpenDate())

const formatDate = (timestamp: number) => {
  return dayjs(timestamp).format('YYYY-MM-DD')
}

const formatDateTime = (timestamp: number) => {
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm')
}

const loadCapsules = () => {
  capsules.value = readJSON<TimeCapsuleRecord[]>(STORAGE_KEY, [])
}

const saveCapsules = () => {
  writeJSON(STORAGE_KEY, capsules.value)
}

const captureSnapshot = async () => {
  const timeText = dayjs().format('YYYY-MM-DD HH:mm')

  try {
    const [systemInfo, networkInfo] = await Promise.all([uni.getSystemInfo(), uni.getNetworkType()])

    return {
      timeText,
      deviceText: `${systemInfo.platform || '未知平台'} · ${systemInfo.model || '未知设备'}`,
      networkType: networkInfo.networkType || 'unknown',
      randomNumber: Math.floor(Math.random() * 90) + 10
    }
  } catch (error) {
    return {
      timeText,
      deviceText: '未知设备',
      networkType: 'unknown',
      randomNumber: Math.floor(Math.random() * 90) + 10
    }
  }
}

const refreshSnapshotPreview = async () => {
  snapshotPreview.value = await captureSnapshot()
}

const isUnlocked = (capsule: TimeCapsuleRecord) => {
  return dayjs().valueOf() >= capsule.openAt
}

const handleDateChange = (event: { detail?: { value?: string } }) => {
  const nextOpenDate = event.detail?.value || minOpenDate.value
  const selectedOpenDate = dayjs(nextOpenDate)
  const minDate = dayjs(minOpenDate.value)

  openDate.value =
    !selectedOpenDate.isValid() || selectedOpenDate.isBefore(minDate, 'day')
      ? minOpenDate.value
      : selectedOpenDate.format('YYYY-MM-DD')
}

const createCapsule = async () => {
  if (!capsuleTitle.value.trim()) {
    toast.show({
      title: '请先写个标题',
      icon: 'none'
    })
    return
  }

  const selectedOpenDate = dayjs(openDate.value)
  const minDate = dayjs(minOpenDate.value)

  if (!selectedOpenDate.isValid() || selectedOpenDate.isBefore(minDate, 'day')) {
    openDate.value = minOpenDate.value
    toast.show({
      title: '开启日期至少要从明天开始',
      icon: 'none'
    })
    return
  }

  const snapshot = await captureSnapshot()
  const now = dayjs()
  const openAt = selectedOpenDate.hour(9).minute(0).second(0).millisecond(0).valueOf()

  if (openAt <= now.valueOf()) {
    openDate.value = minOpenDate.value
    toast.show({
      title: '请选择未来日期',
      icon: 'none'
    })
    return
  }

  const createdAt = now.valueOf()
  const capsule: TimeCapsuleRecord = {
    id: `${createdAt}`,
    title: capsuleTitle.value.trim(),
    note: capsuleNote.value.trim(),
    createdAt,
    openAt,
    snapshot
  }

  capsules.value.unshift(capsule)

  saveCapsules()
  activeCapsuleId.value = isUnlocked(capsule) ? capsule.id : ''
  capsuleTitle.value = ''
  capsuleNote.value = ''
  openDate.value = getDefaultOpenDate()
  snapshotPreview.value = await captureSnapshot()
  recordPersonaSignal('time-capsule-save')

  toast.show({
    title: '已封存',
    icon: 'success'
  })
}

const openCapsule = (capsule: TimeCapsuleRecord) => {
  if (!isUnlocked(capsule)) {
    toast.show({
      title: `还没到 ${formatDate(capsule.openAt)}`,
      icon: 'none'
    })
    return
  }

  activeCapsuleId.value = activeCapsuleId.value === capsule.id ? '' : capsule.id
}

const removeCapsule = async (capsuleId: string) => {
  const confirmed = await dialog.confirm({
    title: '删除胶囊',
    content: '确认删除这枚时间胶囊吗？'
  })

  if (!confirmed) {
    return
  }

  capsules.value = capsules.value.filter((item) => item.id !== capsuleId)
  if (activeCapsuleId.value === capsuleId) {
    activeCapsuleId.value = ''
  }
  saveCapsules()
}

onMounted(async () => {
  openDate.value = minOpenDate.value
  loadCapsules()
  await refreshSnapshotPreview()
})
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
}

.page-content {
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.card-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
  margin-bottom: 20rpx;
}

.snapshot-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18rpx;
}

.snapshot-item {
  background: $app-surface-muted;
  border-radius: $app-radius-md;
  padding: 20rpx;
}

.snapshot-label {
  display: block;
  font-size: 24rpx;
  color: $app-text-tertiary;
}

.snapshot-value {
  display: block;
  font-size: 26rpx;
  color: $app-text-primary;
  line-height: 1.6;
  margin-top: 12rpx;
}

.picker-field {
  width: 100%;
  box-sizing: border-box;
  min-height: 88rpx;
  height: 88rpx;
  border-radius: $app-radius-md;
  border: 2rpx solid transparent;
  background: $app-surface-muted;
  padding: 0 24rpx;
  font-size: 28rpx;
  line-height: 88rpx;
  color: $app-text-primary;
  margin-bottom: 18rpx;
}

.field-spacing {
  margin-bottom: 18rpx;
}

.empty-text {
  font-size: 25rpx;
  color: $app-text-tertiary;
  line-height: 1.8;
}

.capsule-item {
  border: 2rpx solid $app-border;
  border-radius: $app-radius-md;
  padding: 22rpx;
  margin-bottom: 18rpx;
}

.capsule-item:last-child {
  margin-bottom: 0;
}

.capsule-header {
  display: flex;
  justify-content: space-between;
  gap: 18rpx;
}

.capsule-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: $app-text-primary;
}

.capsule-meta {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: $app-text-tertiary;
}

.capsule-actions {
  display: flex;
  gap: 18rpx;
  align-items: flex-start;
}

.capsule-link {
  font-size: 24rpx;
  color: $app-primary-color;
}

.capsule-link.danger {
  color: $app-danger-color;
}

.capsule-detail {
  margin-top: 18rpx;
  padding-top: 18rpx;
  border-top: 1px solid rgba(60, 60, 67, 0.12);
}

.detail-line {
  display: block;
  font-size: 24rpx;
  line-height: 1.8;
  color: $app-text-secondary;
}
</style>
